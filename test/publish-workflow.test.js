/**
 * Locks the ClawHub verify step's wait budget below its job's own ceiling.
 *
 * Why this exists: the verify step retries until the registry's asynchronous
 * security scan settles. That wait was written as an attempt count
 * (`attempts=25` × `settle_seconds=150`) applied per slug, so two slugs implied
 * 7500 s = 125 min — against a `timeout-minutes: 90` job ceiling. Measured on
 * 2026-12-21 (v0.11.2, run 50751713061): the Chinese slug burned all 25
 * attempts reading `fail|security.status_not_clean`, the English one reached
 * attempt 11, and the runner cancelled the job at 09:00:46 with
 * `The operation was canceled` — the second slug got no verdict at all and the
 * first slug's real failure was reported as a timeout.
 *
 * An attempt count silently becomes an unbounded wait as soon as the settle
 * interval, the slug count, or the job ceiling changes, and nothing in CI read
 * this file. So the budget is now a wall-clock deadline (`total_budget`,
 * seconds, across all slugs) and this test does the arithmetic that no reviewer
 * reliably does: deadline + overhead must fit under the ceiling.
 *
 * Do not "fix" a failure by raising `timeout-minutes` without raising the
 * deadline to match, or vice versa — the point is that the two agree.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOW = readFileSync(join(ROOT, '.github', 'workflows', 'publish.yml'), 'utf8');

/** Everything from `  clawhub:` up to the next top-level job key. */
function clawhubJob() {
  const start = WORKFLOW.indexOf('\n  clawhub:\n');
  assert.notEqual(start, -1, 'publish.yml no longer has a top-level `clawhub:` job');
  const rest = WORKFLOW.slice(start + 1);
  const end = rest.search(/\n  [a-z][a-z-]*:\n/);
  return end === -1 ? rest : rest.slice(0, end);
}

const JOB = clawhubJob();

/** The verify step's shell body, so the numbers are read where they are used. */
function verifyStepBody() {
  const start = JOB.indexOf('- name: Verify the ClawHub listing reached decision=pass');
  assert.notEqual(start, -1, 'the verify step is gone from the clawhub job');
  const body = JOB.slice(start);
  const run = body.indexOf('run: |');
  assert.notEqual(run, -1, 'the verify step has no `run: |` block');
  return body.slice(run);
}

function jobTimeoutMinutes() {
  const m = JOB.match(/^\s*timeout-minutes:\s*(\d+)\s*$/m);
  assert.ok(m, 'the clawhub job declares no timeout-minutes');
  return Number(m[1]);
}

function shellNumber(body, name) {
  const m = body.match(new RegExp(`^\\s*${name}=(\\d+)\\s*$`, 'm'));
  assert.ok(m, `the verify step no longer assigns \`${name}=<number>\``);
  return Number(m[1]);
}

describe('publish.yml — ClawHub verify budget', () => {
  test('the wait deadline fits inside the job ceiling with room for the other steps', () => {
    const timeoutMinutes = jobTimeoutMinutes();
    const budgetSeconds = shellNumber(verifyStepBody(), 'total_budget');

    // 10 minutes of slack for checkout, CLI install, login, the two publishes
    // and the per-slug `latest` read. Below that the margin stops meaning
    // anything; the failure this test guards was 35 minutes over, not 1.
    const overheadSeconds = 10 * 60;
    const ceilingSeconds = timeoutMinutes * 60;

    assert.ok(
      budgetSeconds + overheadSeconds <= ceilingSeconds,
      `verify deadline ${budgetSeconds}s + ${overheadSeconds}s overhead exceeds the ` +
        `${timeoutMinutes}min job ceiling (${ceilingSeconds}s) — the runner would cancel ` +
        `the job mid-verify, which is exactly the 2026-12-21 v0.11.2 failure`
    );
  });

  test('the deadline is a clock, not an attempt count', () => {
    const body = verifyStepBody();
    // The old shape: a fixed attempt count multiplied by a settle interval.
    assert.doesNotMatch(
      body,
      /attempts=\d+/,
      'the verify step is back to an attempt count; an attempt count becomes an ' +
        'unbounded wait as soon as the settle interval or the slug count changes'
    );
    assert.match(body, /deadline=\$\(\(/, 'no wall-clock deadline is computed');
    assert.match(body, /-ge "\$deadline"/, 'the loop never compares against the deadline');
  });

  test('the loop covers every slug it is meant to publish', () => {
    const body = verifyStepBody();
    const slugs = body.match(/^\s*slugs="([^"]+)"/m);
    assert.ok(slugs, 'the verify step no longer declares `slugs="..."`');
    const list = slugs[1].trim().split(/\s+/);
    assert.deepEqual(list, ['euthyna', 'euthyna-en'], 'both skill editions must be verified');

    // The budget is split across slugs, so neither may be starved.
    assert.match(body, /per_slug_budget=\$\(\( total_budget \/ n_slugs \)\)/,
      'per-slug budget is no longer derived from the slug count');
  });
});
