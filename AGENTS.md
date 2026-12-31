# AGENTS.md — working in this repository

> This file is for AI agents working **on** euthyna. DSH loads it automatically from the
> project root (`AGENTS.md` or `CLAUDE.md`, walking up the ancestor chain).
>
> It exists so that the next agent does not redo research that is already settled, and does
> not inherit conclusions that have since been disproved.

---

## What this project is

`euthyna` (εὔθυνα — the audit Athenian officials submitted on leaving office) is a code
security audit framework for AI coding agents.

It is **not a scanner**. It does two things:

1. **Produces deterministic facts** an agent cannot compute — git provenance of deleted code,
   and whether a symbol was ever invoked.
2. **Adjudicates security claims** — every claim passes six gates, and one that cannot produce
   evidence is downgraded to an observation rather than reported as a finding.

The core mechanism, from the name: **the agent saying "I'm done" does not count. The accounts
have to be handed over and the gates have to pass.**

---

## House rules

- **No AI attribution in commits.** No `Co-Authored-By`, no "Generated with", no tool
  signatures. This is a hard rule, not a preference.
- **Do not claim something works until you have run it.** If you say a test passes, paste the
  output. "Should be fine" is not a result.
- **Distinguish measured from inferred from assumed.** When you cannot verify something, say
  so. The documents in `docs/` and `bench/` all carry an explicit limitations section; keep
  that up when you edit them.
- **Record disproved conclusions rather than deleting them.** `bench/RESULTS.md` and the
  pitfalls table below both record things that turned out to be wrong. That is deliberate —
  it is how the next agent avoids repeating them.
- **One change, one commit.** Add a third-party dependency only after auditing its source.

### Writing conventions

- Every document in `docs/` exists twice: the `-zh` file is the original, the unsuffixed
  file is its English translation. `README.md` is English only. **`test/docs-pair.test.js`
  enforces the pairing now**, and compares each pair on structure and identifiers — what it
  cannot check is whether the translation is faithful, and it does not pretend to.
- Public text states facts and decisions only. No internal questions, no "let me know what
  you think" — those belong in a conversation, not in a repository.
- When a claim is hedged, keep the hedging. It is usually load-bearing.

---

## Verified host facts

Established by reading the local DSH source and, where marked 🧪, by **executing** something.
Not inferred. Do not re-research these.

### npm publication

- `euthyna@0.1.0` published 2026-09-21, unscoped name (`npm install -g euthyna`).
  Publish-prep commit `783a494`; CI `35568417444` green — that run is the `CI`
  workflow for the publish-prep commit, **not** a publish run; registry shasum
  `95d2573a08…` byte-identical to the locally smoke-tested tarball. Tag `v0.1.0`
  and its [release](https://github.com/slow-stack/euthyna/releases/tag/v0.1.0)
  followed the same day. The upload itself was manual, approved with an
  interactive 2FA challenge — see the `EOTP` entry below.
- `euthyna@0.1.1` published 2026-09-21 the same way: manual upload (tarball
  shasum `5f568d0321f37df10e938beea04ef7c99531b270`), tag run `35621228533`
  green (suite + `npm whoami` passed; the upload was skipped as
  already-published), GitHub release cut by hand.
- `euthyna@0.2.0` published 2026-09-21 **by the release workflow itself**
  through trusted publishing (OIDC): the run signed provenance and cut the
  GitHub release (`euthyna 0.2.0`, author `github-actions[bot]`) from the
  template — no manual 2FA, no `gh release create`. Run `35631154728`. The
  published tarball carries the dsh bundle (verified inside the tarball:
  `plugin/index.js`, `cordis.patch.yml`, `.agents/skills/euthyna/` plus its
  seven references), so `dsh plugin --profile web add euthyna` now installs the
  skill. `npm view euthyna dist-tags` → `latest: 0.2.0`.
- 🧪 **`0.3.0` through `0.5.0` (2026-09-22 → 2026-09-24) were all published with
  no manual step**: every release page is authored by `github-actions[bot]`
  (verified with `gh release view` for each of `v0.3.0`, `v0.4.0`, `v0.5.0`).
  The OIDC path above is no longer a migration plan — it is the stable
  channel. The manual `EOTP` path below is history unless trusted publishing
  breaks.
- 🧪 Releases run through `.github/workflows/publish.yml`: pushing a `v*` tag
  (the tag must match `package.json`) runs the suite and publishes with
  `--provenance` through trusted publishing (OIDC); a version already on the
  registry is skipped by the gate instead of failing the run. There is no npm
  token anymore: the repository's `NPM_TOKEN` secret was deleted 2026-09-21.
- ⚠️ **`EOTP` — the token cannot publish. A conclusion this project got wrong.**
  An earlier claim here was that the token exists so a release does not need the
  account owner's browser for the 2FA approval. Measured 2026-09-21 on `v0.1.1`:
  the workflow reaches the registry and then fails with `EOTP` —
  *"npm tokens that bypass 2FA are being restricted for account changes and
  direct publishing"*. npm's
  [2026-07-31 changelog](https://github.blog/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens/)
  restricts bypass-2FA tokens for account/org/package management and targets
  January 2027 for removing token-based direct publishing; the follow-up
  [2026-09-18 stage-only tokens](https://github.blog/changelog/2026-09-18-stage-only-npm-tokens-for-safer-automation)
  are opt-in and do not change existing tokens. Two consequences to know before
  touching a release: a manual upload carries **no provenance attestation**
  (`https://registry.npmjs.org/-/npm/v1/attestations/euthyna@0.1.1` → 404), and
  because the release step is gated on `already-published != true`, **the
  workflow skips the GitHub release too** — after a manual publish, cut it with
  `gh release create`. Migration path: trusted publishing (OIDC), which this
  workflow is already shaped for (`id-token: write`, GitHub-hosted runner);
  npmjs.com → the package → Settings → Publishing access → add a GitHub Actions
  publisher for `publish.yml`. A configuration created after 2026-09-03 allows
  only `npm stage publish` unless direct `npm publish` is selected explicitly.
- 🧪 **OIDC diagnosis, measured 2026-09-21.** `actions/setup-node@v4` with
  `registry-url` set reads the repository's `NPM_TOKEN` secret, writes it into a
  temp `.npmrc` and exports it as `NODE_AUTH_TOKEN`: the token reappeared in
  every step's environment even after the workflow stopped referencing it, and
  disappeared only after the secret was deleted. npm's OIDC exchange
  (`POST /-/npm/v1/oidc/token/exchange/package/<name>`, `lib/utils/oidc.js:120`)
  fails with `OIDC token exchange error - package not found` when no trusted
  publisher is configured, and only reports the reason at `--loglevel=verbose`
  (`oidc.js:126`) — the visible failure is then a misleading `E404` on the PUT
  (token present), `ENEEDAUTH` (no token, no `registry-url`), or `E404` again
  (no token, `registry-url` set). The fix is entirely on npmjs.com: the
  package's Settings → Publishing access must list this workflow (`publish.yml`)
  as a GitHub Actions publisher, with direct `npm publish` allowed.
- 🧪 The workflow cuts the GitHub release from a versioned template
  (`.github/release-notes-template.md`, a `{{version}}` placeholder is
  substituted at publish time): every release carries one fixed format, and
  format changes are reviewed like any other file. The manual `workflow_dispatch`
  rehearsal renders the notes for inspection without uploading or releasing —
  run `35577551209` (commit `1e65d0a`) rendered the template with `0.1.0`
  substituted; the release itself is created only on a `v*` tag push, titled
  `euthyna <version>`. `v0.1.0`'s release predates the template and keeps its
  hand-written notes; `v0.1.1`'s was created with `gh release create` from a
  template render whose publish bullet was corrected by hand, because the
  workflow skipped the release (see the `EOTP` entry above).
- 🧪 Set a secret through the GitHub web UI, not `gh secret set`: `gh secret set`
  with its hidden paste prompt stored an **empty** value twice on this machine's
  embedded terminal (the browser field works). Historical note: the `NPM_TOKEN`
  secret this documented is gone (deleted 2026-09-21, see the `EOTP` entry), as
  is the workflow's `npm whoami` gate — publishing is OIDC-only now.
- 🧪 Local npm still needs the proxy env, **with the scheme**: `HTTPS_PROXY` /
  `HTTP_PROXY` = `http://127.0.0.1:7897`. The bare `127.0.0.1:7897` form makes
  `npm publish` die with `ERR_INVALID_URL` inside `@npmcli/agent`'s
  `new URL(proxy)` (`lib/proxy.js:81`) — measured 2026-09-21; `npm view`
  tolerates the bare form, `npm publish` does not.
- 🧪 The working manual publish path on this machine: run `npm publish` in the
  sidebar's embedded terminal with the proxy env above. It packs, prints
  `Authenticate your account at: https://www.npmjs.com/auth/cli/<id>`, and
  completes once the owner approves in the browser. The masked-URL `EOTP`
  variant appears when stdout is not a TTY: npm's `otplease` checks
  `process.stdin.isTTY && process.stdout.isTTY` (`lib/utils/auth.js:10`) and
  otherwise throws with the URL redacted — so pipe the output only after the
  interactive step has finished. This is how `0.1.0` and `0.1.1` were
  published; the release is then cut with `gh release create`.
- 🧪 `euthyna@0.6.0` published 2026-10-08 by the same workflow (run
  `37775126062`, 18 seconds end to end: suite → OIDC publish → provenance →
  GitHub release, all `github-actions[bot]`). Verified from the outside, not from
  the run colour: `npm view euthyna dist-tags` → `latest: 0.6.0`, the attestations
  endpoint returns 200, and a tarball installed from the registry into a temp
  prefix runs `euthyna --lang en`. **The ClawHub step in the same run skipped** —
  see `### ClawHub registry` below.
- 🧪 `euthyna@0.7.0` published 2026-10-10 by the same workflow: the tag points at
  `26db136` and run `37998801395` took `preflight` and `publish` green and cut the
  GitHub release (`publishedAt 2026-10-09T22:22:13Z`). Checked from outside, not from
  the run colour: `npm view euthyna dist-tags` → `latest: 0.7.0`; the attestations
  endpoint returns 200 for `euthyna@0.7.0`; registry metadata gives shasum
  `553872addc83db7101f9c366919ed9e93ab1e85e` and 784,814 unpacked bytes; a
  temp-prefix install runs `euthyna --lang en` with exit 0, its `src/cli.js` carries the
  `manifest-not-head` declaration from PR #28, and the tarball holds **both**
  `.agents/skills/euthyna` and `.agents/skills/euthyna-en`. Its ClawHub job did not
  publish — see `### ClawHub registry` below, where the listing was later brought to 0.7.0
  from this machine.
- 🧪 `euthyna@0.8.0` published 2026-10-17 by the same workflow: the tag points at `7f6aaa4`,
  and run `39069623839` took `preflight`, `publish` **and `clawhub`** green — the first
  release whose ClawHub listing was moved by CI rather than rescued from this machine. GitHub
  release `euthyna 0.8.0`, `publishedAt 2026-10-17T21:08:08Z`, author `github-actions[bot]`;
  the attestations endpoint returns 200 for `euthyna@0.8.0` (15,086 bytes). This bullet was
  written 2026-10-21: the release itself went four days without a record here, which is the
  reason the 0.9.0 record is written in the same pass as the tag rather than after it.
- 🧪 `euthyna@0.9.0` published 2026-10-20 by the same workflow: tag `v0.9.0` → `af4aa79`
  (the merge of the bump PR #41), run `39477379456` took `preflight` and `publish` green and
  cut the GitHub release `euthyna 0.9.0` (`publishedAt 2026-10-20T18:44:47Z`, author
  `github-actions[bot]`). Checked from outside: `npm view euthyna dist-tags` → `latest: 0.9.0`;
  shasum `3242f13aaead91f480dae7ad0d5adc695444ed61`, 833,248 unpacked bytes; the attestations
  endpoint returns 200 (15,039 bytes). A temp-prefix install from the registry carries
  `src/graph.js` and both skill editions, its English help renders `--base` as optional and
  `--graph`, and `euthyna audit --base v0.8.0 --head v0.9.0 --graph` draws the provenance
  graph from the published binary — exit 10, which is `FLAGGED` in the published contract, not
  an error. **Its `clawhub` job failed** — see `### ClawHub registry` below.
- 🧪 `euthyna@0.9.1` published 2026-10-21 by the same workflow: tag `v0.9.1` → `d1901e0` (the
  merge of the bump PR #45), run `39544590434` took `preflight`, `publish` **and `clawhub`** green —
  the first run of the looped publish step, and its `Verify the ClawHub listing reached
  decision=pass` step is what says both editions landed rather than the publish command's exit
  code. Checked from outside: `npm view euthyna dist-tags` → `latest: 0.9.1`; shasum
  `bdf5069d5317326f24da5c586c456f0eaaf52e2f`, 834,176 unpacked bytes; attestations endpoint 200
  (14,483 bytes); GitHub release `euthyna 0.9.1` (`publishedAt 2026-10-21T04:32:46Z`, author
  `github-actions[bot]`); both slugs read `pass|clean|0.9.1`. A fresh temp-prefix install shows
  the two fixes in the shipped artifact: the header line is `euthyna-audit —` (producer name
  printed once) and the Hermes `__init__.py` carries `_FORWARDS = ('audit', 'coverage', 'deps',
  'gate', 'help', 'history')`.
- 🧪 `euthyna@0.10.0` published 2026-11-05 by the same workflow (run `41936853416`, ~14 minutes
  end to end — the ClawHub settle loop is ~13 of those; 0.6.0's whole run was 18 s, so a slow
  clawhub job now reads as the loop working, not as a hang). Tag `v0.10.0` → `287c208` (merge of
  bump PR #48; the perf content came in through PR #47 — blame batching 2000 ranges 96.7 s →
  3.7 s, deps `--all` indexing 4000 deps 15.0 s → 0.36 s, the `--out` flag, and the sha256
  porcelain fix; measured baselines in `bench/perf.js` and `bench/perf-deps.js`). Checked from
  outside: `npm view euthyna dist-tags` → `latest: 0.10.0`; shasum
  `047c5beb3895c295c2e3cedce5bf65fb4bb74ffd`; attestations endpoint 200; GitHub release
  `euthyna 0.10.0` (`publishedAt 2026-11-04T23:50:51Z`, author `github-actions[bot]`); a
  temp-prefix install advertises `--out` in `--lang en help` and, pointed at a directory with
  no supported manifest, writes its notEvaluated report through `--out` and exits 2 — the
  contract holds on the shipped artifact. Both ClawHub slugs read `pass|benign|0.10.0`
  (`reasons: []`, card available) with **no duplicate-refusal failure** — the looped publish
  step from 0.9.1 took both editions without a rescue. The non-publishing rehearsal ran first
  (run `41936749751`, green), and PR #47 merged through `--admin` while `mergeStateStatus`
  read `BLOCKED` with no review approval — the earlier-releases pattern, not the #42–#45 one.
- 🧪 `euthyna@0.11.0` published 2026-11-09 (push run `42677206648`: preflight, publish green,
  GitHub release `euthyna 0.11.0` `publishedAt 2026-11-09T18:48:10Z`, author
  `github-actions[bot]`; a dispatch rehearsal `42676969009` ran first). Checked from outside:
  `npm view euthyna dist-tags` → `latest: 0.11.0`; shasum
  `00fa1a1ac6b611d9d6e1e3c3a34d2a881d665ff7`, 845,306 unpacked bytes; attestations endpoint
  200. **The run itself reads `cancelled`** because its `clawhub` job was cancelled at
  `20:18:30Z` after the settle loop ran out — the npm publish and the GitHub release had
  already happened at `18:48Z`. The ClawHub scan read `suspicious` from the first read and
  never flipped: `euthyna` attempts 1–2 `Version not found`, then 25 reads
  `fail|security.status_not_clean|suspicious|0.11.0`; `euthyna-en` attempts 1–10
  `fail|security.status_not_clean|suspicious|0.11.0`, then the cancel.
- 🧪 `euthyna@0.11.1` published 2026-11-11 (push run `43086562869`: preflight, publish green,
  GitHub release `euthyna 0.11.1` `publishedAt 2026-11-11T19:22:35Z`, author
  `github-actions[bot]`; the earlier dispatch run `43085899710` ran on `30958ac`, whose
  `package.json` still says `0.11.0`, so it was a rehearsal of the older version). Checked
  from outside: `npm view euthyna dist-tags` → `latest: 0.11.1`; shasum
  `4498eac0e1d15b8d2b5433cfda6262c8b8f9082d`, 845,801 unpacked bytes; attestations endpoint
  200. **This run is also `cancelled` for the same reason**: `clawhub` read `suspicious` with
  `card.missing` and was cancelled at `20:57:02Z`. The release content was the skills.sh
  work: glossed mode words in the slash picker, the install-event probe, the indexing
  mechanism note, the bundled path-reference fix, and the self-coloured suffix-free badge.
- 🧪 `euthyna@0.11.2` published 2026-12-21 (push run `50751713061`: preflight and publish
  green, GitHub release `euthyna 0.11.2` `publishedAt` `2026-12-21T07:30:22Z`, author
  `github-actions[bot]`; PR #58 merged through the normal merge path, `mergedBy` `modusensus`).
  Checked from outside: `npm view euthyna dist-tags` → `latest: 0.11.2`; shasum
  `090f9a88d09b32342fa95598986950cfa5167f9a`, 845,823 unpacked bytes; attestations endpoint
  200; a temp-prefix install from the registry reports version `0.11.2` and its peer range
  ends in `>=0.3.0-0 <0.3.1-0`. **This is the release that admits the DSH 0.3.x line** —
  the 0.3.0-tuple peer branch, the 0.3.x admission matrix in `test/plugin.test.js`, and the
  compatibility-record corrections in `AGENTS.md` (including the note that a refusal is
  fixed through the profile's `compatibility.json` exact-version exemption, not by editing
  the installed manifest). The `clawhub` job was still `in_progress` when this record was
  written, and the locally read registry state at that moment was
  `fail|security.status_not_clean|suspicious|0.11.2` for both slugs — the same
  `security=suspicious` the two previous releases never got past. Do not write the listing
  as landed until a later read says `decision=pass`.

The same release merged differently: `gh pr merge --merge` succeeded on #42/#43/#44/#45 because
`mergeStateStatus` read `CLEAN`, where earlier releases read `BLOCKED` and needed the web UI or
`--admin`. Read the field rather than assuming either state.

One CI-reading fact from the same release: the bump PR's `node 24 on windows-latest` check
reported `fail` after 15m1s, and `gh run view --json jobs` called the same job `cancelled` with
an empty log — the job sat queued and was cancelled, it never ran. The same commit's push run on
`main` (run `39476543157`) is 8 jobs green including that cell. So read a red Windows check as
suspicious until the job log exists; a cancelled queue slot is not a test failure.

### ClawHub registry

🧪 **A green publish run does not mean the listing updated. Measured 2026-10-08.**

`v0.6.0` published to npm through OIDC and cut the GitHub release automatically
(run `37775126062`, attestations endpoint returns 200 for `euthyna@0.6.0`), while
the ClawHub step printed `CLAWHUB_TOKEN is not set; skipping the ClawHub publish`
and exited 0. Registry reads then showed **both slugs at `latest = 0.4.2`**, and
`0.5.0` returns "Version not found" for either — so the listing was a whole release
behind npm before this run, and two behind after it.

Three facts worth keeping:

- **The secret can be empty.** `gh secret list` shows `CLAWHUB_TOKEN` as present
  (last updated 2026-09-23T20:20Z), yet the job's env arrived blank. Secrets are
  write-only, so "present in the list" is not evidence "the value is set". This is
  the recorded `gh secret set` pitfall resurfacing, not a new failure mode.
- **A push is not a listing.** `clawhub skill publish` returns once the submission
  is queued. The registry then generates a skill card and runs a security scan
  asynchronously, and `skill verify` reads the intermediate states: minutes after
  the manual re-push both slugs read `decision=fail`, `reasons=["card.missing"]`,
  and the English edition additionally `security=suspicious`. Later the same
  evening both were `decision=pass / security=clean/benign/high / card.available`.
  **One read right after publishing is a false negative — re-read before
  concluding**, and the workflow now retries rather than trusts a single read.
- **The `0.5.0` gap has no explanation on record.** Its release run did not print
  the skip line, so the step ran; but the registry carries no such version. CI logs
  for that run are no longer available to inspect the failure point. Do not write
  this off as "it eventually appears" — `latest` was still 0.4.2 three releases later.

The 0.6.0 listing was restored from this machine with the locally logged-in
`clawhub` CLI (v0.23.3, token in `%APPDATA%\clawhub\config.json`), using exactly the
workflow's flag set so the registry entry matches what CI would have produced
(`--source-commit` = the tag's commit).

🧪 **The 0.7.0 push failed on the registry side, then landed. Measured 2026-10-10.**
Run `37998801395` failed its `clawhub` job at `Log in` with
`{"code":"InternalServerError","message":"Your request couldn't be completed. Try again
later."}`. Re-running just that job got past login and died in `Publish` with the same 500;
its fail-closed pre-read printed `euthyna currently lists 0.6.0; candidate 0.7.0 compares:
newer` (and the same for `euthyna-en`), so nothing was pushed blind. Pushing from this
machine with the locally logged-in CLI — v0.23.3, the workflow's own pin, the identical flag
set, `--source-commit 26db136` — timed out twice, once direct and once through
`HTTPS_PROXY=http://127.0.0.1:7897`, with `too many system operations`. Reads kept working
through all of it, which is how the state was checked rather than assumed: both slugs still
reported `pass | clean | 0.6.0`, so **`latest` had not moved and no partial submission had
registered**.

A later retry on the same path went through where the two earlier attempts had timed out.
`bash .scratch/clawhub-repush.sh --publish` printed `Update submitted for euthyna@0.7.0` and
the same for `euthyna-en` at the **first** attempt, with no flag added and nothing forced;
the registry-side failure had simply cleared. `bash .scratch/clawhub-verify.sh 0.7.0 8 180`
then re-read both slugs every three minutes: read 1 still `pass | clean | 0.6.0` (the queue
settles slower than the CLI returns), reads 2–5 `fail | card.missing` with `euthyna-en`
additionally `security=suspicious`, and reads 6 and 7 `pass | clean | 0.7.0`. That is the
"a push is not a listing" fact above measured again with numbers attached — **one read right
after a successful push reports it as a failure** — and it is why both scripts read, compare,
and re-read rather than trusting a single reply. Nothing in the repository, the token, or the
flag set had to change; only the registry had recovered. Both scripts are under `.scratch/`
(gitignored) and re-runnable: `clawhub-repush.sh` without an argument is the fail-closed
pre-read, and `clawhub-verify.sh <version> <rounds> <seconds>` is the settle loop.

One attribution limit, recorded rather than smoothed over: a one-shot local re-push was
scheduled minutes before this retry and has since consumed itself, and listing reads lag a
queued submission by several minutes — so **which** submission moved `latest` is not
determinable from the evidence on hand. It does not matter for the invariant that the
pre-read guard protects: both submitted the same version with the same flags, and the guard
would have refused anything older.

One thing this did settle: `gh secret list` cannot tell a set secret from an empty one (the
2026-09-23 entry is the precedent), but the step log masks a received value as
`CLAWHUB_TOKEN: ***`, and preflight records `present`/`absent`. That is the evidence the
secret is populated — which the earlier `absent`-in-the-job failure could not show either way.

🧪 **A duplicate refusal on the second slug means the second edition was never submitted. Measured 2026-10-21 on 0.9.0.**

`v0.9.0` took `preflight` and `publish` green — npm `latest: 0.9.0`, provenance 200 — and its
`clawhub` job exited 1. The step log gives the order: the pre-read passed both slugs
(`euthyna currently lists 0.8.0; candidate 0.9.0 compares: newer`, same for `euthyna-en`), the
Chinese `publish` was accepted and landed, and the English `publish` was refused with
`Version 0.9.0 already exists. Increment the version number and try again. (reset in 22s)` — for
a slug that held no such version, because reading `euthyna-en --version 0.9.0` immediately
afterwards answered `Version not found`. **The refusal and the readable state are two different
claims; do not reconcile them into one.**

What cost the listing was the ordering, not the answer. The step ran the two publishes as flat
statements under `bash -e`, so the first non-zero exit ended it — the English edition never
reached the registry, and the verify step, the only thing in the job that could see a missing
half, never ran. One red job therefore covered two different facts (one listing landed, one did
not) and reported neither.

Both settled. The Chinese slug, 8 rounds at three-minute spacing after the CI submission:
rounds 1–4 `pass|clean|0.8.0`, rounds 5–6 `fail|card.missing|clean|0.9.0`, rounds 7–8
`pass|clean|0.9.0`. The English slug, pushed from this machine with the workflow's own flag set
(`--source-commit af4aa79`, CLI v0.23.3): rounds 1–2 `0.8.0`, then rounds 3–8
`fail|card.missing|clean|0.9.0` — `latest` moved at round 3 while the decision was still failing
23 minutes later. By 2026-10-21T00:56Z both read `pass|clean|0.9.0`; **when between 19:56Z and
00:56Z it flipped is not on record** — a one-shot re-read ran in that window and its report lives
in its own conversation, so this is the same attribution limit the 0.7.0 entry records. The
`card.missing` intermediate state is the `a push is not a listing` fact measured a third time,
this time on two slugs of one release: the pointer moves before the decision does, so reading
either alone under- or over-reports.

The workflow now walks the two editions in one loop, treats a duplicate refusal as
`already registered` and continues to the next slug, and lets a genuine failure redden the step at
the end — the verify step stays the only thing that decides whether a listing arrived.

npm running ahead of ClawHub is the exact condition PR #23 added this job to detect, so the
lag is visible as a red job plus these notes rather than silent.

### skills.sh

🧪 **This project is not listed on skills.sh. Measured 2026-10-11 — the README had claimed
otherwise since `eafd69d` (2026-09-22).**

The badge block carried an `Agent skills installs` image pointing at
`https://skills.sh/b/slow-stack/euthyna.svg`. The endpoint answers; the resource does not
exist. Four readings, taken through the local proxy because `curl` cannot build a TLS session
here:

- `skills.sh/b/slow-stack/euthyna.svg` → `308` to `www.skills.sh`, then HTTP 200 with
  `aria-label="custom badge: resource not found"` and `fill="#dd4343"` — that red SVG is the
  badge the README published.
- Dropping the `.svg` does **not** fix it: `/b/slow-stack/euthyna` answers the same
  `resource not found`. The suffix is nevertheless wrong on its own terms — measured
  `/b/obra/superpowers.svg` → `resource not found` while `/b/obra/superpowers` → `Skills /
  3.4M`. Two GitHub code searches (for `skills.sh/b/`, and for `skills.sh/b/` together with
  `.svg`) returned no sampled README that puts a `.svg` on that URL — every fragment inspected
  used the suffix-free form, with a `?style=` query where a variant was wanted. So: one defect
  of form, and a second defect of substance underneath it. The forms to use if this repository
  ever does get listed are `https://skills.sh/<owner>/<repo>` for the page and
  `https://skills.sh/b/<owner>/<repo>` for the badge, both suffix-free.
- The badge's link target `https://www.skills.sh/slow-stack/euthyna` → **404**, and the
  repo-scoped skill page `…/slow-stack/euthyna/euthyna` renders *"euthyna isn't available in
  this repository. It may have been renamed or removed."*
- The site's own search API is decisive: `GET /api/search?q=euthyna` →
  `{"skills":[],"count":0}`, while the control `q=superpowers` returns rows carrying
  `installs`. No index entry exists.

**It is not a layout problem.** `.agents/skills/` is one of the skill containers the
`skills` CLI discovers (the Skill Discovery list in the `vercel-labs/skills` README — read
2026-10-11 from the copy fetched to `.scratch/`), so an install from this repository would
find both editions. What was **not** established, and is not claimed here, is how a
repository enters the site's index in the first place. Only that this one is absent, and that
recolouring the badge or correcting its URL would make the claim false in a quieter way.

Two facts worth keeping:

- **A forced `color=` hides the only feedback channel a badge has.** Three tiers sit in this one
  block. The npm version, download and licence badges compute their value but pin
  `color=007EC6`, so a wrong number would still render the project's blue. The
  `npm provenance verified` badge fixes label *and* value, so it asserts something that nothing
  can contradict. Only the workflow badge and the skills.sh one colour themselves from the
  answer — which is why the false listing showed up red on a reader's screen and the other false
  claims never will. A computed badge reports itself to exactly one audience, and this one
  survived 19 days with nothing in CI, no test, and no note disagreeing.
- **One sibling claim is still unverified, and stays that way.** The `npm provenance verified`
  badge links to `search.sigstore.dev/?logIndex=2915999059`. `rekor-server.sigstore.dev` and
  `rekor.tuf.sigstore.dev` both reset at CONNECT through `127.0.0.1:7897` (measured twice), so
  the log entry was never read. That badge is static, so it renders as *passing* on the strength
  of an assertion nobody has checked from outside this machine.

The badge was removed rather than repaired. Seeking a skills.sh listing is an open question,
not a decision this file makes. (Amended 2026-11-12: the mechanism is now established — see
the block below. The listing itself arrived the same day.)

🧪 **The indexing mechanism, measured end to end 2026-11-12.** The open question above — how a
repository enters the site's index — now has both a paper trail and a code trail:

- vercel-labs/skills#2284 (opened 2026-09-23 by this project, closed COMPLETED 2026-10-02)
  records the maintainer's answer: indexing happens automatically when someone installs the
  skills with `npx skills add <owner>/<repo>`. Read against the CLI source (`@ e781cb4`), that
  mechanism is: one fire-and-forget telemetry GET (`tele/t?event=install&source=…`,
  `src/telemetry.ts`), silent on failure (`.catch(() => {})`), exit code unaffected — and the
  only skills.sh-visible fetch path, the blob download, is restricted to four owners
  (`BLOB_ALLOWED_OWNERS` in `src/add.ts`: `vercel`, `vercel-labs`, `heygen-com`,
  `remotion-dev`). Every other repository is served by a plain `git clone` the server cannot
  see, so the telemetry GET is the whole mechanism.
- **Two local walls mean an install from this machine can never register.** The sandbox shell
  sets `DISABLE_TELEMETRY=1` (measured), and the telemetry GET goes through Node's global
  `fetch`, which does not honour `HTTPS_PROXY`, while this machine's DNS blackholes direct
  connections. Two installs on 2026-11-12 (the second with `NODE_USE_ENV_PROXY=1`, voided by
  the first wall, which was measured only afterwards) left the index unchanged over 30 minutes
  of re-reads — installs succeed, exit 0, nothing registers. The failure is invisible by
  construction.
- **Control group, same day:** of four other "request indexing" issues checked, the two whose
  telemetry plausibly landed are indexed (`socialbu/socialbu-agent` #2577,
  `chenqing/know-me` #2452 — installs counted), while the telemetry-403 one
  (`mkayander/resale-ops`, #2525 open) and one closed request (`diegoteuta/hv-scraper` #2619)
  are not.
- **The probe that worked:** `.github/workflows/skills-sh-install.yml` (dispatch-only, no
  secrets, no token) performs one real install from a runner whose network reaches skills.sh
  directly. Run `43075909336` installed both editions, and **the repo page went 404 → 200
  within minutes**, both per-skill pages (`/slow-stack/euthyna/euthyna`,
  `/slow-stack/euthyna/euthyna-en`) rendering with content. The measurement trace went back to
  vercel-labs/skills as [issuecomment-6804458990](https://github.com/vercel-labs/skills/issues/2284#issuecomment-6804458990).
- **Pages precede the index.** ~35 minutes after the run, `/api/search` still returned no
  `slow-stack/euthyna` rows and the badge still rendered `resource not found` — the same
  pointer-before-data shape ClawHub measured three times. The measurement scripts live in
  `.scratch/` (`check-skills-sh.mjs`, `check-indexed.mjs`, `check-pages.mjs`); the search-index
  and badge settle was still being read when this block was written. Once both settle, the
  badge the README once carried would render a real install count — re-adding it is a separate
  decision, not made here.

### Skill contract

Measured against `@deepseek-ai/dsh-skill-filesystem` on this machine — first read at
**0.1.5-rc.2**, re-read at **0.1.6-alpha.1** (2026-10-09) and every one of these facts is
unchanged: `lib/index.js:682-699` parses a file, `:850-861` reads the invocation policy, and
the legacy-key throw is still `frontmatter field "X" is unsupported; use "Y"`. Frontmatter
keys the provider actually reads:

| Key | Required | Meaning |
|---|---|---|
| `name` | yes | must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`, else the file is ignored |
| `description` | yes | a missing name or description logs `frontmatter requires name and description` and skips the file |
| `whenToUse` | no | passed through as a string |
| `metadata` | no | passed through |
| `disable-model-invocation` | no | `true` → `modelInvocable: false`. **Top level, kebab-case** |
| `user-invocable` | no | `false` → `userInvocable: false`; default true |

- **There is no `invocation:` mapping reader.** A nested block parses, logs nothing, and is
  ignored. Rejected legacy top-level spellings: `disableModelInvocation`, `modelInvocable`,
  `userInvocable` — each throws (`frontmatter field "X" is unsupported; use "Y"`), which
  aborts the parse and logs `skill file <path> ignored: invalid invocation frontmatter`.
- Defaults when the two policy keys are absent: `{ modelInvocable: true, userInvocable: true }`.
- **Claude Code's `allowed-tools` is not recognised** — strip it when porting a skill from
  elsewhere.

#### ⚠️ A conclusion this project got wrong

This section used to say the frontmatter recognises `invocation` as one of five fields and
that it controls `modelInvocable` / `userInvocable`. Both halves were wrong, and the way they
were wrong is the useful part: the skill declared

```yaml
invocation:
  modelInvocable: false
  userInvocable: true
```

which **is not read by anything**. No error, no warning — the keys sit inside `data.invocation`
while the reader looks at `data['disable-model-invocation']` at the top level, so the policy
silently defaulted to model-invocable: the opposite of what the file said, for as long as the
file said it.

What caught it was driving the real provider instead of reading the file — `apply()` +
`provider.get()` reported `{"modelInvocable":true,"userInvocable":true}`, and
`test/skill.test.js` now pins the canonical keys. A declaration that nothing parses is worse
than a missing one, because it reads as a decision.

### Skill discovery paths (lower number wins; project can override global)

Source: `@deepseek-ai/dsh-skill-filesystem` — the ranks are the constants at
`lib/index.js:21-25` (verified identical at 0.1.5-rc.2 and 0.1.6-alpha.1), consumed by the
provider's `roots()`.

```
<project>/.dsh/skills       100   PROJECT_DSH_RANK
<project>/.agents/skills    200   PROJECT_AGENTS_RANK
customSkillDirs             300   CUSTOM_RANK
<dshHome>/skills            400   USER_DSH_RANK
<agentsHome>/skills         500   USER_AGENTS_RANK
bundledSkillDir             built-in
```

🧪 **`agentsHome` resolves to `~/.agents`, not `~/.claude` — measured by driving the real
provider, not by counting directories.** The resolution is `config.agentsHome ??
process.env.DSH_AGENTS_HOME ?? join(homedir(), ".agents")` (`lib/index.js:78`).

Re-run 2026-10-09 against the installed 0.1.6-alpha.1 — the reproduction command is
`node tools/probe-skill-roots.mjs "<harness>/node_modules/@deepseek-ai/dsh-skill-filesystem/lib/index.js"`
(read-only; it creates and writes nothing) — and `provider.roots(cwd)` returns exactly four
entries on this machine:

```
rank 100  D:\euthyna\.dsh\skills          (project .dsh, empty)
rank 200  D:\euthyna\.agents\skills       ← this repository's skill root
rank 400  D:\DSH\.dsh\skills              (dshHome; the ~/.dsh junction target)
rank 500  C:\Users\<user>\.agents\skills  (agentsHome)
```

— and rank 300 appears only when `customSkillDirs` is configured. **No `.claude` path is in
the list at any rank**, and the string `claude` does not occur once in the provider's 888 lines,
so the conclusion is now structural rather than inferential.

The same run also re-does the old observational test on live data, and attributes each hit to the
root the provider actually read it from: of the **3** skills that exist only under
`~/.claude/skills` and could be indexed at all, **0** were discovered from any root; of the **78**
that exist only under the resolved agents home, **all 78** were discovered — attributed
`user-agents` 78, plus 4 of them also reachable as `user-dsh` and 2 as `project-agents`, because
some names live in more than one root and the sets are not exclusive. `list()` returned 178
candidates.

Getting the `.claude` side honest took two more corrections, and the first changed what the earlier
number meant. Entries whose declared name the provider would refuse — no `name:` at all, or one
outside `^[a-z0-9]+(?:-[a-z0-9]+)*$` — had been counted as `.claude`-only skills that went
undiscovered, when the reason they never appear is that **the names are invalid**, not that the
root went unread: `de-AI-writing` carries an uppercase letter and `editorial-style-design-v1` has
no frontmatter at all. Measured, `~/.claude/skills` holds 97 entries with a `SKILL.md` of which
**3 the provider cannot index**, so the honest set is 94 and the `.claude`-only remainder is 3, not
5. Refusals are excluded from the comparison and printed on their own line now, so a refusal can
never masquerade as a missed root again.

Three counting choices before that also came from review. Comparing by **directory basename**
instead of the name a `SKILL.md` declares reported 62 of 79 discovered: measured, **16** folders
declare a name different from their directory (e.g. `superpowers-brainstorming` declares
`brainstorming`, `fretboard-skills` declares `guitar-fretboard`), and those are exactly the entries
the provider's own output could not be matched back to. Skipping symlinked skill directories (this
machine links them between homes) read `.claude` as 96 rather than 97. Comparing the two stability
passes by **length** missed a rename that keeps the count — the check diffs the name sets now and
exits non-zero, verified by racing a rename against it (6 attempts, 1 hit between the passes, both
outcomes recorded). And an empty `DSH_AGENTS_HOME=` is a value the `??` chain honours — it resolves
agentsHome to the current directory — not an unset one, so the probe reports it as set and quotes
it. A probe that counts the wrong thing still prints a number, which is the reason it is a
measurement and not an `ls`: an unreadable path or a provider `error` is reported under `INCOMPLETE`
with a non-zero exit instead of folding into a clean count.

The earlier basis for this claim was weaker and is kept for the record: *"65 skills present only
under `~/.agents/skills` appeared in a session's skill catalog, while all 5 present only under
`~/.claude/skills` were absent."* Those counts no longer reproduce — measured 2026-10-09 with the
probe, which also follows symlinked skill directories. **Two counts, deliberately kept apart**: at
the directory level, 170 entries in the resolved agents home and 97 in `~/.claude/skills`, sharing
92 directory names; at the level the provider can index, 169 and 94 sharing 91 names, which is what
the sets above are built from (1 agents entry and 3 `.claude` entries carry a name the provider
refuses — `editorial-style-design-v1` has no frontmatter at all, `de-ai-writer` declares the
uppercase `de-AI-writing`, and `efecto-fx` declares nothing indexable). The disjoint remainder that
made the old test decisive is therefore 78 and 3, not 65 and 5. Counts drift; the root list does
not. (An earlier hand count of `~/.claude/skills` said 96 — it missed the one entry
that is a symlink, which is exactly the error the probe now guards against.) Also measured that day,
by a plain `SKILL.md` file search rather than by the probe: `~/.codex/skills` holds 75, and
`~/.dsh/skills` (6 entries) is a mix of real directories and **symlinks into `~/.agents/skills`**,
so it is not an independent catalogue.

🧪 **The invocation policy reads correctly on 0.1.6-alpha.1, verified through the real provider
again** — the way the bug in the section above was originally caught. Both editions are
discovered twice (rank 200 project and rank 500 user) and every one reports
`{"modelInvocable":false,"userInvocable":true}`, which is what the frontmatter says.

> `brainstorming` and others are in neither directory, so a plugin-provided skill root also
> exists. The table above only covers the filesystem provider.

`watch` is on by default: Markdown changes take effect immediately. Plugin changes need a
`dsh web` restart.

### Hook protocol

DSH natively implements the Claude Code hook protocol
(`@deepseek-ai/dsh-hooks-claude-code`), supporting **seven** events:

```
SessionStart · UserPromptSubmit · PreToolUse · PostToolUse · Stop · SubagentStart · SubagentStop
```

- `Stop` **can** block: folded to `deny`, it reaches `agent.steer()` and forces another turn
- `SubagentStop` is **observe-only** — that branch does no decision folding
- `SubagentStart` can inject context into a still-running in-process child

#### ⚠️ A conclusion this project got wrong

An early conclusion here was that Trail of Bits' `fp-check` could be ported by copying its
`hooks.json`, because DSH implements the same protocol. **Running it disproved that: a copied
`hooks.json` registers nothing.** Two independent blockers:

1. **`prompt`-type hooks are skipped.** Both of fp-check's hooks are `"type": "prompt"`, and
   DSH only executes shell command handlers (`lib/index.js:73`, `:147`). The observed warning
   is `skipping unsupported "prompt" hook on Stop (only command hooks run)`.
2. **The Stop hook cannot see the conversation.** 🧪 The entire stdin payload is:

   ```json
   {"session_id":"…","transcript_path":"","cwd":"…","hook_event_name":"Stop","stop_hook_active":false}
   ```

   `transcript_path` is **always empty**, there is no `last_assistant_message`, and there is no
   message array. So fp-check's actual procedure — scanning the transcript for completed
   phases — **cannot be expressed on DSH at all**.

**What does work.** 🧪 Three paths, tested:

| Form | Result |
|---|---|
| Script **exit code 2**, reason on **stderr** | ✅ Blocks; the reason reaches the agent verbatim |
| stdout `{"hookSpecificOutput":{"hookEventName":"Stop","permissionDecision":"deny","permissionDecisionReason":"…"}}` | ✅ Blocks |
| stdout `{"ok":false,"reason":"…"}` with exit code 0 (fp-check's shape) | ❌ **Does not block** |

Fold order is `deny > ask > allow`; exit code 2 decodes to `block` (rank 3, same as `deny`).
`configPath` is required and accepts either a settings file with a `hooks` key or a bare
`hooks.json`.

**Three things you must handle yourself:**

- **The gate must rate-limit itself.** DSH has no turn budget, and `stop_hook_active` is always
  `false`. An unconditional blocking hook forces a continuation every step — an infinite loop.
- **Hook config is per-process and read once at startup.** Changing `hooks.json` requires
  restarting `dsh web`, unlike Markdown which hot-reloads.
- **Subagents cannot be gated.** `SubagentStop` cannot block, and `agent_type` is always
  `general-purpose`.

Reproduce: `node tools/check-stop-gate.mjs` — read-only, spawns nothing, writes no config.
Full analysis: `docs/dsh-stop-gate.md`.

### Cross-harness portability

- DSH loads skills from `~/.agents/skills` (see above), not `~/.claude/skills`
- Codex accepts Claude's plugin marketplace format; both
  [`auditor-skill`](https://github.com/solanabr/auditor-skill) and
  [`formalswarm`](https://github.com/fashionmascherine-svg/formalswarm) ship
  `.claude-plugin/marketplace.json`
- So the **`SKILL.md` layer is portable across all three hosts**; only the hook config format,
  the host plugin code, and the distribution entry point differ
- 🧪 Measured 2026-10-09 on the installed harness (0.1.6-alpha.1, `dsh --version`): it bundles
  **both** `@deepseek-ai/dsh-hooks-claude-code` and a `@deepseek-ai/dsh-hooks-codex`, plus
  `dsh-skill-filesystem` — all at 0.1.6-alpha.1, nested under `@deepseek-ai/dsh/node_modules`.
  A Codex hook adapter in the same harness is new since the stop-gate work, so `docs/dsh-stop-gate.md`
  describes the Claude-Code protocol path only; whether the Codex adapter accepts the same
  `Stop` shape has **not** been tested here.

**Two skill editions, kept in sync — and CI now checks it.** `.agents/skills/euthyna/` is the
Chinese original; `.agents/skills/euthyna-en/` is the English mirror (commit `47454ce`). Both
carry seven references. `test/skill-mirror.test.js` pins the file set and, per file, the
heading-level sequence (ATX **and** Setext), the fenced-block count (a fence closes only on a
marker at least as long as its opener), the table shapes in order (every row's
column count, with rows recognised in **both** legal GFM forms — `| a | b |` and the
outer-pipe-less `a | b`; a table is confirmed by its delimiter row so prose containing a
`|` is not counted, and a pipe is cell content exactly when GFM says it is — preceded by an odd
run of backslashes — and a boundary otherwise),
and the sets of `--flag` and `euthyna <subcommand>` identifiers — the command names come from
`src/cli.js`'s dispatch, not a hand-written list, and **three** invocation forms count:
`bin/euthyna.js deps`, `euthyna deps`, and the `npx --yes euthyna@latest deps` shape that
`docs/ci-integration.md` teaches. The last was a blind spot review caught: measured on that
string the old pattern captured nothing while plain `euthyna audit` captured `audit`, so a
command changed only inside a versioned invocation drifted with both guards green.
One limit is recorded rather than worked around: the scan is a flat line loop, so
structure *inside* a blockquote (`> ## Title`) is not read — measured 2026-10-09 across both
skill editions and `docs/**`, zero lines of that form, so the channel carries nothing today;
if that changes, the fix is container tracking, not another regex.
The Markdown scan itself is `test/markdown-structure.js`, shared with `test/docs-pair.test.js`
(the same structure-and-identifier comparison applied to every `docs/` translation pair —
eight as of 2026-10-09),
and `test/cli-commands.js` holds the dispatch list both guards filter against. One scan rather
than two, because two hand-written ones disagree about what structure *is* — and a scan that
cannot see a legal form makes its comparison pass on that form. The mirror guard was
mutation-checked three ways: stripping `--source` from the English
`fact-producers.md` turns CI red with `flags only in zh: --source`, adding a
`deps` mention to the Chinese side only turns it red with `subcommands only in zh: deps`,
and appending a pipe-less table to one `SKILL.md` only turns it red on `tables` — that last
one was the detector's own blind spot before it was fixed. The scan's own rules are pinned by
seven crafted-document cases in `test/markdown-structure.test.js`, and each rule was measured
the other way round: the four from #24 fail when run against the pre-fix rules while **both
parity tests stay green**, and the three from this round (versioned invocation, even-backslash
boundary, and a `bodyLines` that discards the body) each fail when only their own rule is
reverted. Which is what it means for a legal Markdown form to be invisible to a comparison. The command list
`cliSubcommands()` derives from `src/cli.js` is cross-checked against the command section of
the CLI's own help, in both languages, because an empty *or partial* derivation filters
mentions out of *both* editions and would otherwise read as a pass — measured by deleting
`gate` from the Chinese help only: both parity tests stayed green and the cross-check went
red. Identifiers are read over the
whole file, prose included: that is the stricter side, chosen deliberately, and the cost is
that a prose-only difference goes red and the remedy is to mirror the sentence. It
deliberately does **not** count how often a word appears: the English edition legitimately
mentions `INCONCLUSIVE` one extra time because a sentence there talks about the state itself,
and a translation needing that room is not drift. A missing *identifier* is drift — it means
one language documents a capability the other does not.

**`docs/` was the same gap one directory over, and it is guarded the same way.** The
convention above (`-zh` original, unsuffixed translation) had no checker: measured before
`test/docs-pair.test.js` existed, nothing under `test/` looked at `docs/` at all. The guard
pins the pairing in both directions and, per pair, the same structure and identifier
comparison. It starts with no debt and no allow-list — at the time it was written all seven
pairs were already identical on heading sequence, fenced blocks, tables, command mentions and
flags. Mutation-checked four ways: deleting one English twin goes red naming the file; adding
a section and an `euthyna deps` mention to the Chinese original only goes red on `heading
levels` **and** `subcommands only in zh: deps`; adding a `--allow-exec` sentence to the
English side only goes red on `flags only in en: --allow-exec`; creating an English file with
no `-zh` original goes red on the pairing itself. What it does **not** pin is whether a translation
is faithful — that is a reading job, and a mechanical stand-in would only manufacture noise.

**Per-host distribution surfaces actually in the tree** (all shipped between 0.2.0 and 0.5.0):

| Host | Surface |
|---|---|
| DSH | the `dsh` bundle in `package.json` + `cordis.patch.yml`, installed via npm |
| Claude Code | `.claude-plugin/marketplace.json` + `plugin.json` — a self-hosted marketplace (`eafd69d`) |
| Hermes | `plugin.yaml` with the `/euthyna` slash command (`d978605`) |
| OpenCode | `.opencode/commands/euthyna.md` (`6d18fcc`) |
| Cursor | `.cursor/commands/euthyna.md` (`d2ec676`) |
| Copilot | `.github/prompts/euthyna.prompt.md` (`d2ec676`) |
| ClawHub | both skill editions pushed by `publish.yml` on every release (`f5b4bc7`) — `clawhub login --token` with a `CLAWHUB_TOKEN` secret; ClawHub has no pull-through, its registry only carries what a publisher pushed, so version bumps must land before the tag is cut. **A missing token now fails the run, and a verify step re-reads the listing until it settles** — the old `exit 0` skip is what let the listing sit three releases behind (see `### ClawHub registry` above for the measurement) |

### DSH plugin mechanism

- A plugin is an npm package: `dsh plugin --profile web add <name>` (forwards to pnpm)
- Catalog: `https://awesome-dsh-plugin.com/plugins.json` (GitHub Pages)
- Minimal skill-pack plugin: reuse the official `FileSystemSkillProvider`; the core is about
  6 lines. Sample: `node tools/fetch-references.js competitors` →
  `.refs/competitors/provider-index.ts`
- **What makes a package installable** (measured 2026-09-21, against the shop front's own
  rules in `awesome-dsh-plugin/contributing.md` and `dshmarket`'s checker):

  ```jsonc
  "main": "./plugin/index.js",                        // the host resolves the package name here
  "dsh": { "bundle": { "patch": "./cordis.patch.yml" } }
  ```

  and beside it a `cordis.patch.yml` that inserts the package by name:

  ```yaml
  - insert:
      - id: euthyna
        name: 'euthyna'
  ```

  🧪 `dshmarket` reports `bundle declares no dsh.bundle.patch — the profile will fail to boot`
  (`src/check.ts:944`), and a package with only `dsh.client` counts as client-only
  (`src/verify.ts:232`). The front's CI reads `dsh.bundle` straight from `package.json`
  (root, or a `packages/` · `plugins/` · `apps/` subpackage).
- **A skill-pack plugin is ~20 lines**: export `name`, `inject: ['skills']`, and
  `apply(ctx, config)` → `ctx.skills.registerProvider(control => new FileSystemSkillProvider(
  ctx, control, { providerName, includeDefaultRoots: false, customSkillDirs: [root], watch: false }))`.
  `includeDefaultRoots: false` keeps the bundle's provider to its own root, so installing it
  adds a skill instead of replacing the user's catalogue. Working reference:
  `PerryLink/dsh-skill-pack-security`'s provider in `.refs/competitors/provider-index.ts`.
- 🧪 **`npm pack` does include an explicitly listed dot-directory.** With
  `.agents/skills/euthyna/` in `files`, the tarball carries `SKILL.md` plus its seven
  references (23 files in total, measured). That is what lets **one** canonical skill location
  be both this repository's project skill root and the packaged payload — there is no second
  copy to keep in sync.
- 🧪 The provider is imported, not reimplemented: this package declares
  `@deepseek-ai/dsh-skill-filesystem` as an **optional** peer, so `npm install -g euthyna`
  still pulls nothing while the plugin half resolves the harness's own copy at runtime.
- 🧪 Official `@deepseek-ai/*` packages are peerDependencies and their ranges need **one
  prerelease branch per version tuple**: `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 ||
  >=0.1.6-0 <0.2.0` is the convention in `dsh-skill-pack-security`. node-semver admits a
  prerelease only when some comparator shares its tuple *and* itself carries a prerelease tag,
  so a single `^0.1.5-rc.2` silently excludes `0.1.6-rc.*` and the user meets an `ERESOLVE`.
  The 0.2.x through 0.4.x tuples are covered with `-0` floors rather than a named tag
  (`>=0.2.0-0 <0.2.1-0 || >=0.2.1-0 <0.3.0-0 || >=0.3.0-0 <0.3.1-0 || >=0.4.0-0 <0.4.1-0`). A `-0` floor sorts below
  every prerelease **of its own tuple**, so `>=0.2.1-0` admits `0.2.1-alpha.1` without a named
  tag — that is the whole benefit, and it stops at the tuple boundary. It does **not** reach the
  next tuple's prereleases: under the default rule `0.2.2-alpha.1` is still refused, because the
  comparator that would admit it must share the 0.2.2 tuple. A check that passes
  `includePrerelease: true` — the host's `unmetRequirements`, the market's range check — admits it;
  npm's default rule, the one `npm install` actually uses, does not, and a range shipped on that
  basis alone means it installs under the host and throws `ERESOLVE` for the user. Give a new tuple
  its own `-0` branch. `<0.4.1-0` keeps the next patch out until it is
  actually checked. Keep the whole range under 256 characters — the plugin market's
  discovery cache rejects longer ones outright (`MAX_RANGE_LENGTH` in
  `dshmarket/lib/discovery-compatibility.js`); the range is 173 characters since the 0.4.x branch
  was added on 2026-12-31.

- 🧪 **The 0.3.0 line was the same failure a second time, measured 2026-12-17 on `0.3.0-rc.2`.**
  The host had moved to `0.3.0-rc.2` while the peer range still ended at `<0.3.0-0`, so
  `euthyna@0.11.1` installed and was then refused at profile startup — the exact shape the 0.2.0
  entry above records, one minor later. The warning is not an error and not a crash: the profile
  logs `pluginCompatibilityWarning` and denies the mount, so the plugin is present on disk and
  simply never loads. The mechanism, read from `@deepseek-ai/dsh-app-boot/lib/index.js`: `unmetRequirements(fields,
  runtimeVersion)` walks every `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` key in `peerDependencies`
  and calls `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`. There is no
  `engines.dsh` on this package, so that peer key is the whole gate.
  **It is not a single-plugin fault, and counting it as one is a trap.** Measured the same day by
  running the host's own `evaluatePluginCompatibility` over every declared dependency of that
  profile: of the 12 packages present in `dependencies` but absent from `dsh.profile.bundles`,
  **2 were refused by this same gate** — `@deepseek-ai/dsh-deepseek-chat-import` (pins
  `0.2.2-rc.5` exactly) and `@kyoukisu/dsh-rich-ui` (`engines.dsh: ^0.2.0-rc.1 || ^0.2.1-rc.1`) —
  while the remaining 9 were compatible and 3 declare no `dsh.bundle` at all. A user reporting one
  plugin as incompatible is therefore usually reporting a profile-wide version skew; check the
  others before touching this package.
  **Do not fix a refusal by editing the installed manifest.** 🧪 The host has a first-class
  mechanism: a profile-local `compatibility.json` mapping exact `package@version` keys to allowed
  DSH versions, read by `readProfileCompatibility` before any plugin loads, written through
  `setProfileVersionExemption(profileDir, packageVersion, runtimeVersion, enabled, acceptRisk)`
  (`dsh plugin allow-version`, or the plugin manager's `list_version_exemptions` /
  `set_version_exemption`). The grant is **exact-version only** — measured: with
  `{"euthyna@0.11.1":["0.3.0-rc.2"]}` present, the shipped `0.11.1` becomes compatible
  (`exempted: true`) while `0.11.2` is still refused, so it does not paper over the next bump.
  Editing `node_modules/<pkg>/package.json` instead works only until the next install and leaves the
  tree disagreeing with the registry; that edit was made here first and then reverted in favour of
  the exemption.
  🧪 That measurement was taken against the **pre-fix** `0.11.2`; the published `0.11.2` carries the
  0.3.x peer branch, so it does not need the exemption at all. Measured 2026-12-21 on the installed
  `0.11.2` with `compatibility.json` emptied to `{}`: `evaluatePluginCompatibility` reports
  `ISSUE = NONE (compatible)` on runtime `0.3.0-rc.4`, the profile keeps `euthyna` in
  `dsh.profile.bundles` (65 entries, index 64), `list_plugins` shows `fiberPhase: active`, and
  `.scratch/probe-plugin-030.mjs` mounts it — 1 provider and 1 command registered, the packaged
  skill discovered with `{"modelInvocable":false,"userInvocable":true}`, body loaded
  (314 description chars), command handler returning `kind: success`. So the exemption is a
  stop-gap for a version that predates the fix, and it can be revoked once the fixed version is
  installed — both grants here were revoked and the profile stayed compatible.
  **The plugin code itself needed no change.** `.scratch/probe-plugin-030.mjs` mounts it against the
  real 0.3.0-rc.2 provider and reports both the skill and the command registered. Two differences
  from the 0.2.x probe are worth knowing before writing another one: 0.3.0-rc.2's provider
  constructor calls `ctx.inject(['execHosts'], …)`, so the minimal ctx from `probe-plugin.mjs`
  throws and the new probe has to stub `inject`/`on`/`effect`/`logger`; and the asar's
  `node_modules` is not on the module path, so `.scratch/asar-resolve.mjs` (a loader `resolve`
  hook) plus `.scratch/asar-register.mjs` map the bare `@deepseek-ai/*` specifiers into it.
  Run it with `ELECTRON_RUN_AS_NODE=1 "<the harness exe>" --import "file:///…/asar-register.mjs"
  "…/probe-plugin-030.mjs"`. Verified API surface at that version: `inject = ["skills", "commands"]`,
  `constructor(ctx, control, config = {})` with `control.signal` for disposal, and the unchanged
  frontmatter contract (`disable-model-invocation`, `user-invocable`, the legacy-key throw,
  `whenToUse` passthrough).
- 🧪 **The 0.4.0 line was the same failure a third time, measured 2026-12-31 on `0.4.0-rc.2`.**
  The host had moved to `0.4.0-rc.2` while the peer range of the published `0.11.2` still ended at
  `<0.3.1-0`, so `euthyna@0.11.2` installed, stayed listed in `dsh.profile.bundles`, and was
  refused at profile startup again (`evaluatePluginCompatibility` returns the same
  `requirements: {"@deepseek-ai/dsh-skill-filesystem": …}` issue on runtime `0.4.0-rc.2`;
  `loadProfileDirectory` reports 58 layers and the refusal among its `skippedBundles`, so no
  euthyna provider or command is registered). The profile's `compatibility.json` had been
  emptied to `{}` by the upgrade — the previous exact-version grants named `0.3.0-rc.2` /
  `0.3.0-rc.4` and do not apply to a newer runtime or a newer plugin version. The process that
  reported the symptom had already been restarted onto 0.4.0-rc.2 before the refusal could be
  observed live; the host's own compatibility probe on the installed tree is the evidence for it.
  **The plugin code still needs no change.** `.scratch/probe-plugin-030.mjs`, run under
  `ELECTRON_RUN_AS_NODE=1` against the 0.4.0-rc.2 asar, mounts the plugin and reports
  `inject = ["skills","commands"]`, 1 provider and 1 command registered, the packaged skill
  discovered with `{"modelInvocable":false,"userInvocable":true}` (`euthyna` plus the English
  edition), and the `/euthyna` handler returning `kind: success`. The fix is one more `-0`
  branch on the peer range — `|| >=0.4.0-0 <0.4.1-0` — with the 0.4.x admission matrix in
  `test/plugin.test.js`; `<0.4.1-0` keeps 0.4.1 out until it is checked, the same boundary rule
  as before. Exemption remains a stop-gap, not a fix: the 0.3.x gate-clearing grants were
  cleared by the upgrade itself.
- 🧪 Reproduce the mount without installing a profile: `node .scratch/probe-plugin.mjs` (needs
  an installed DSH — reach it by junctioning the app's `node_modules` into the repo, which
  `.gitignore` already covers). It calls `apply()` with a minimal ctx and drives the **real**
  provider against the packaged root. That probe is how the invocation-policy bug above was
  found: reading the file would never have caught it.

---

## Pitfalls hit on this machine

| Pitfall | Workaround |
|---|---|
| `web_search` / `web_fetch` fail with "Every engine failed" or "resolves to a non-public IP" | DNS is fake-ip (198.18.x.x). Use the Node scripts in `tools/`, which go through a local proxy CONNECT tunnel on `127.0.0.1:7897` |
| Direct connections to `registry.npmjs.org` etc. fail | Same proxy tunnel |
| **A bare `host:port` in `HTTPS_PROXY`/`HTTP_PROXY` breaks `npm publish` with `ERR_INVALID_URL`** | 🧪 Measured 2026-09-21: `@npmcli/agent` builds the proxy URL with `new URL(proxy)` (`lib/proxy.js:81`), which rejects `127.0.0.1:7897`. Use `http://127.0.0.1:7897`. `npm view` tolerates the bare form; `npm publish` does not |
| `curl` reports `schannel: SEC_E_NO_CREDENTIALS` | The sandbox cannot acquire certificate credentials; use Node, which has its own TLS stack |
| `node -e "..."` breaks under PowerShell quoting | Write the script to a `.js` file and run that |
| **`gh search code` mangles a phrase containing `-S`** (it treats it as a flag) | Use `gh api "search/code?q=<url-encoded>"` instead |
| **A downloaded third-party repository's own `AGENTS.md` gets auto-loaded as instructions** | Real, hit while reading a competitor's checkout. **Keep third-party sources in `.scratch/`** (gitignored) and do not run commands inside them |
| **`Get-Content` / `Set-Content` without `-Encoding UTF8` reads UTF-8 Chinese as the system codepage and corrupts the file** | Destroyed an uncommitted source file outright. **Always pass `-Encoding UTF8`** for files containing non-ASCII, or use a file-editing tool rather than the shell |
| `node --test <directory>` is treated as a file path on Node 24 | Use plain `node --test` (auto-discovery) in `package.json`, not a directory argument |
| `"type": "module"` at the repo root silently breaks CommonJS scripts in subdirectories | Scope them with their own `package.json` declaring `"type": "commonjs"` — see `tools/package.json` and `bench/package.json` |
| PowerShell's `>` redirect writes UTF-16, producing JSON that will not parse | `\| Set-Content -Encoding UTF8` when capturing command output |
| **`Set-Content -Encoding UTF8` still writes a BOM in Windows PowerShell 5.1** | The file is fine everywhere else, but `gh api --input` rejects it with "Problems parsing JSON" (HTTP 400). Write JSON bodies with `[System.IO.File]::WriteAllText($path, $body, (New-Object System.Text.UTF8Encoding($false)))` — no BOM |
| **A jq filter containing `\|` gets split by this shell tool's pipeline parsing** | Use pipe-free expressions (e.g. `--jq '.names'` instead of `'.names \| join(", ")'`) |
| **`core.autocrlf=true` with no `.gitattributes` gives a CRLF checkout while the repository stores LF** | Committed content is unaffected, but byte-level checks (file size, SHA-256, a diff against an upstream original) then report differences that do not exist. Hit while byte-checking `LICENSE` against the canonical Apache text, which produced a phantom 202-byte difference. Fixed by the `.gitattributes` at the repository root |
| **A "corrupted" test fixture that silently failed to mutate** | The checker correctly reported VERIFIED, because the file was byte-identical to the control. Assert that every negative fixture actually differs from the control before trusting any result that comes out of it |
| **`euthyna audit`'s two halves do not read the same version** | 🧪 Measured 2026-10-09 on the rustls run: `history` reads the commits named by `--base`/`--head`, while `deps` reads the manifest *currently checked out at the repository root* `--repo` points into. A clone parked on `main` yielded 284 dependency facts for a range whose tag holds 366. The CLI now declares it (`code: manifest-not-head`) by comparing **content** with `--head`, not by comparing commit shas — measured wrong in both directions first: a sha comparison fired on a PR merge commit whose lockfile was byte-identical to `--head`'s (silent noise that forces every dependent gate to `not_evaluated`) and stayed silent on a gitignored lockfile that belongs to no commit. A declaration is not a measurement: still check out one end of the range and confirm with `git rev-parse HEAD` |
| **A control byte in a git argv does not survive the Windows command-line round trip** | Measured while writing the issue #2 regressions: a BEL reached git as `?`, and an ESC-bearing argument got different semantics entirely (exit 0, no error). A hostile-argv test against real git therefore cannot assert the escape form cross-platform — assert the portable property (no raw control byte in the output) against git, and the exact escape form against the pure message builder (`gitFailureMessage`) |
| **euthyna 的 CLI 在沙箱 pwsh 里跑必失败** | 沙箱拒绝 Node 起 git 子进程（piped stdio 的 EPERM，见上）后，`repoToplevel` 静默返回空，CLI 报 exit 2「不在任何 git 仓库」——看起来像目标仓库问题，其实是沙箱问题。一律用侧边栏嵌入式终端跑 `node D:\euthyna\bin\euthyna.js ...` |
| **A user-level installed skill silently lags the published version** | 🧪 Measured 2026-10-09: `~/.agents/skills/euthyna/` was still pre-0.6.0 (1 `--source` mention where the shipped tree has 5, no `coverprofile`, missing the rule-5 wording from PR #21), while npm and ClawHub both read 0.6.0. Inside this repository it is invisible — the project root (rank 200) wins — but **outside it the old discipline is what actually runs**. Check with `git diff --no-index --stat ~/.agents/skills/euthyna .agents/skills/euthyna` (empty output = in sync) rather than assuming a release propagated. Use `git`, not `diff`: in PowerShell `diff` is the `Compare-Object` alias and refuses `-rq`. **The global CLI is the same trap one layer down, and the cost there is minutes, not drift**: measured 2026-11-10, the machine's global `euthyna` was 0.9.1 (shim healthy, so nothing looked wrong) while the registry read 0.10.0 — a "audit takes forever" report traced to audits running the pre-batching producer. Same act diff (161,982 deleted lines / 610 files): 0.9.1 still running at 18 min (aborted; no completion time recorded), 0.10.0 2m04s, the per-file-concurrency branch 1m11s. When a user says an audit is slow, check `npm view euthyna dist-tags` against the installed `package.json` version **first** |
| **A workflow that only runs on release day can be broken for days and show nothing but ~0-second red runs** | 🧪 Measured 2026-10-10: `publish.yml` did not parse from `b795569` (PR #23) until the 0.7.0 rehearsal. The cause was `${{ runner.temp }}` in a **job-level `env:`**, where only the `secrets` and `vars` contexts are legal — one illegal reference invalidates the whole file. Every push produced a 0-second failure that no PR check reported, and the reason surfaced only as `HTTP 422 … Unrecognized named-value: 'runner'` from `gh workflow run`. So run the non-publishing rehearsal (`gh workflow run publish.yml --ref <branch> -f publish=false`, or on `main` before the tag) as a standing first step of any release: it costs a minute and is the only exercise that path gets between releases |
| **Deleting `TEMP` from the env handed to a child does not remove it in the child** | 🧪 Measured while writing the issue #7 regressions: after the parent deleted `TEMP`/`TMP`/`TMPDIR` from the env object passed to `execFileSync`, the child still reported `'TEMP' in process.env === true` and `os.tmpdir()` equal to the real user temp (`TMP`/`TMPDIR` did stay absent). Setting them to `''` **does** propagate, and `os.tmpdir()` skips an empty value and falls back to an absolute default — so a test that needs "no temp variable" must set them empty rather than delete them, or assert the property on a pure helper instead (see `bench/results-dir.js` and its unit test in `test/bench.test.js`) |
| **A computed README badge can publish a claim with nothing behind it, and no check will notice** | 🧪 Measured 2026-10-11: the `Agent skills installs` badge pointed at `skills.sh/b/slow-stack/euthyna.svg`, which renders `resource not found` in red (`fill="#dd4343"`) while its own link is a `404` and the site's search API answers `{"skills":[],"count":0}` for `euthyna`. The listing never existed, and the badge sat in the README for 19 days from `eafd69d`. When touching the badge block, read each SVG's `aria-label` and each link's status: a badge with a hard-coded `color=` is decoration, not evidence. Full measurement: `### skills.sh` |
| **The registry refuses a second slug's submission of the version the first slug just took — and names a version the refused slug does not have** | 🧪 Measured 2026-10-21 on 0.9.0: `euthyna` landed, then `euthyna-en` was refused `Version 0.9.0 already exists`, while `verify euthyna-en --version 0.9.0` answered `Version not found` minutes later. Under `bash -e` that refusal ended the publish step, so the second edition was never submitted and the verify step — the only reader of a missing half — never ran. Walk the editions in one loop, treat a duplicate refusal as already-registered and continue, and let the verify step decide whether the listing arrived. Full measurement: `### ClawHub registry` |
| **A global npm command can be a shim with nothing behind it, and then block its own reinstall** | 🧪 Measured 2026-10-21: `euthyna --version` threw `MODULE_NOT_FOUND` because `%APPDATA%\npm\node_modules\euthyna` had been removed while its three shims (dated 2026-09-27) survived; `npm install -g` then fails `EEXIST` rather than overwrite files it holds no record of. Move the shims aside — do not delete — reinstall, and test the command rather than its presence: `euthyna help` must exit 0, and read the version out of the installed `package.json` |
| **A single-file scaling bench cannot see a per-file cost floor, and blame timings have a ~20× cold/warm split** | 🧪 Measured 2026-11-10 while parallelizing the per-file loop: `bench/perf.js`'s fixture was one file, so the ~1.9 ms/行 baseline never saw that `git blame` pays one process per (file, commit) pair — a 161,982-line deletion across 610 files cost ~2 minutes even with perfect per-line batching (`--no-origins` did not help: 2m12s, the origins cap already bounds that half). First blame pass over freshly committed objects ≈ 250 ms/文件; an immediate second pass ≈ 13 ms/文件 (12-core box, warm objects) — the same code, 20× apart. Concurrency-8 measured 20× on the warm pass (8.77s → 431ms for 32 blames) but only 1.2× on the bench's cold pass and 1.75× on the real 610-file diff — so a before/after that doesn't pin the cache state measures the cache, not the change. `bench/perf.js --files` measures this axis now |

---

## Repository map

| Path | What it is |
|---|---|
| `bin/` + `src/` | **Fact producers** (zero-dependency Node CLI). `src/contract.js` is the contract in code; `src/facts/history.js`, `src/facts/coverage.js` and `src/facts/deps.js` are the three measurements (`history` has `--origins` to chase the first introducer and classifies by message + deleted-line + diff, **on by default since `euthyna audit`**; `coverage.js` reads **five** formats — c8/V8 JSON, classic istanbul JSON (jest's default provider, nyc: the same `fnMap`/`f` shape, so the symbol locator shares the c8 code path), coverage.py JSON (format 3), Go's text `-coverprofile` **and lcov tracefiles** (the Go profile needs `--source <module root>`: the profile carries no function names, so the producer parses top-level `func` ranges from the gofmt'd source; a file absent from the profile is notEvaluated, never "never executed"; the lcov path needs no `--source` because `FN:` carries the names — they are mangled, and the producer matches a `module::function` query against the `<byte length><name>` tail segments of Rust v0 mangling (what `-C instrument-coverage` implies), since no demangler exists on this machine — each segment is anchored at a boundary and never inside a longer `<length><name>` pair, so a query for `get` does not answer for `cfg_3get`; see `docs/fact-contract.md` §6.2 for the measured record, including that inlining was measured **not** to flatten a called function to 0); `deps.js` reads package-lock.json / Cargo.lock / go.mod, **located from the repository root only** — a monorepo sub-package lock is measured only by `deps --lockfile <path>`, and `audit` does not notice its absence, which `docs/fact-contract.md` §6.3 records with the numbers from the probe). `audit` compares the manifest it measured with the one at `--head` and records `manifest-not-head` when the content differs or the file is absent there. `history` and `audit` also accept **no `--base` at all**: the range is then inferred as `merge-base(<resolved head>, origin/main)` — against the head that was asked for, not the checked-out commit — and declared three times over — `（推断…）` on the range line, a `range-inferred` entry in `notEvaluated`, and its `code` on the JSON channel — because an inferred range reaches the fork point only and would otherwise read as a smaller, cleaner history; when neither `origin/main` nor `origin/HEAD` resolves the run stops with a usage error rather than guessing `HEAD~1`. `euthyna audit` (0.4.0, `src/cli.js`) runs history + the full dependency surface in one command — the single entry point the CI recipe and the skill both describe. `src/gate.js` is the six-gate report validator behind `euthyna gate <报告> [--verify] [--allow-exec]` — it parses the skill's 裁定格式, downgrades findings that lack evidence/reproduce or contradict their verdict, and executes nothing but `git` unless the caller consents to interpreters. `src/graph.js` is the Mermaid view behind `--graph` on `euthyna history` and `euthyna audit`: it draws the attribution `history` already emits (the range → the commit that last modified each deleted line → the commit that first introduced its content, plus the `notEvaluated` surface as dotted edges), adds no measurement, and carries states only — colouring a node by risk would make §3.3 of the contract false. Every command takes `--out <file>` (added 2026-11-05): the run's artifact goes to a UTF-8-no-BOM file instead of stdout, the exit code stays the measurement's, and a write failure is a usage error rather than a clean run — it exists because a PowerShell `>` redirect writes UTF-16 (pitfall table above). `blameRanges` batches its `-L` flags, one process per ~400 ranges (2026-11-05; was one process per range at ~48 ms/行, now ~1.9 ms/行 sublinear — bench/perf.js), and the porcelain header accepts sha256's 64-hex ids the way `mergeBase` does. Since 2026-11-10 the per-file loop also runs `BLAME_CONCURRENCY = 8` files in flight (`mapWithLimit` in `history.js`, aggregation strictly in file order — output verified byte-identical on the 610-file diff below): **cost scales with file count, not line count** — `git blame` takes one file per invocation, so a diff that deletes 161,982 lines across 610 files (nektos/act HEAD~40..HEAD, a vendored `node_modules` tree) pays ~1220 spawns no matter how well ranges batch inside a file; measured 2m04s → 1m11s on that diff, and `bench/perf.js --files 200` 65.2s → 54.9s. The residual bound is the **first cold pass** over freshly committed objects (~250 ms/文件 measured; an immediate second pass runs ~13 ms/文件, ~20×, on this 12-core box), so any blame before/after must pin the cache state or it measures the cache. The single-file sweep cannot see the per-file floor — its fixture is one file — which is why `--files` exists. `deps` builds its name index and line table once per manifest (2026-11-05; was O(deps × manifest) — bench/perf-deps.js measured 4000 deps at 15.0s → 0.36s) |
| `test/` | 339 tests via `node --test` (measured 2026-11-10: +3 over the 336 that `0.10.0` shipped — three `mapWithLimit` pool cases in `test/history.test.js`: results land in input order regardless of completion order, the cap is the peak concurrency not a suggestion, and a first failure stops new tasks instead of running all of them; 0.10.0's 336 were +10 over the 326 that `0.9.1` shipped — six `--out` cases in `test/cli.test.js`, a sha256-repo attribution case and the `blameRanges`/`mergeRanges` batching cases in `test/history.test.js`; 0.9.1 was +2 over the 324 that `0.9.0` shipped — `test/hermes-plugin.test.js` gained the case that pins the usage text naming every dispatched command, `test/i18n.test.js` the one that pins the producer name printed once in the header; that 324 was +28 over the 0.8.0 count — `test/graph.test.js` is 15, `--graph` adds 5 to `test/cli.test.js` including one that drives a real three-commit repository and one that runs `audit --graph` over a merged report, `--base` inference adds 6 more including a real clone with an `origin` and one that anchors the inference on `--head`, and `git.test.js` gained a `merge-base` case run against a **sha256** repository), no third-party framework. The pass/skip split is keyed on **tar flavour, not the OS**: `test/bench.test.js` skips `every exploit expectation holds` unless `tar --version` reports bsdtar. Measured on `cdece0f`: ubuntu 245 pass + 1 skip (its log line: *the exploit ground truth is defined against bsdtar, not "tar (GNU tar) 1.35"*), windows 246 pass + 0 skip — and this machine's Git Bash PATH puts `D:\Git\usr\bin\tar.exe` (GNU tar 1.35) ahead of System32's `tar.exe`, so a local run **on `cdece0f`** reported 245 + 1 even though it is Windows (measured again at `4d620cd` for 0.8.0: pwsh 296 pass / 0 skip, Git Bash 295 pass / 1 skip, the difference being that one case — the 245/246 pair above is the `cdece0f` record and 296/295 was the count at `4d620cd`, so read that scope with the number). **The history tests build real git repositories rather than mocking**; the coverage tests carry fixtures shaped like c8, coverage.py, Go profile and lcov tracefile output (`coverage.test.js` + `coverage-go.test.js` + `coverage-lcov.test.js`, the lcov fixtures using mangled names copied from a real `llvm-cov export --format=lcov` run); the deps tests carry fixture lockfiles (npm v1/v2/v3, Cargo.lock, go.mod); the contract tests carry the shell-quoting and render-boundary regressions from PR #1; `git.test.js` carries the error-path quoting and stderr-sanitization regressions from issue #2; `gate.test.js` pins the six-gate validator (including that `--verify` does not run an interpreter command without `--allow-exec`); `cli.test.js` pins the `audit` command, its exit codes, and the manifest-version declaration — content against `--head`, so a PR merge commit whose lockfile is byte-identical to `--head`'s declares nothing while a gitignored lockfile declares itself; the decision itself is an exported pure function so the fail-closed branch (`manifest-unverified`) is reachable from a test; `skill.test.js` pins the written discipline (the six gates, the three verdicts, the `euthyna gate` reference) so weakening the skill turns CI red; `plugin.test.js`, `claude-plugin.test.js` and `hermes-plugin.test.js` pin the three manifest surfaces; `manifest-version.test.js` pins `package.json` against the three plugin manifests (0.5.0 shipped them a release behind and nothing compared them); `i18n.test.js` pins language rendering and report parsing (zh/en); `skill-mirror.test.js` compares the two skill editions against each other — file set, heading sequence (ATX and Setext), fenced blocks, table shapes, and the `euthyna <subcommand>` / `--flag` identifier sets — so an unmirrored discipline change goes red instead of relying on memory, `docs-pair.test.js` holds `docs/` to the same rule (every document paired, and each pair equal on structure and identifiers — not on prose fidelity), and `markdown-structure.test.js` pins the shared scanner itself with seven crafted-document cases, because a legal Markdown form it cannot read makes any comparison pass on that form (neither guard compares word counts, which a translation legitimately needs room for). **The suite count is written down once, in this row**: README's quickstart carried its own number (207) and was 39 tests stale, so it now says only what `npm test` does, and `package.json` defines that as `node --test` |
| `.agents/skills/euthyna/` | **The skill.** Doubles as source and as a project skill root (rank 200), so it is live in this workspace without a restart. Both editions' `description` carries the six mode words as a menu since 2026-11-10 (`pr / graph / repo / claim / gate / help`): the slash picker shows name+description only, so a word list that lived only in the body was invisible at the one surface where it is typed — the complaint that read as "只有 /euthyna 一种方式" was really "the modes exist but nothing advertises them, and the default path is the full audit". The menu names the words and points at the table; the word→stage→command mapping stays owned by the body's 模式词 table |
| `bench/` | **The recall benchmark.** `exploits.js` establishes ground truth by execution (18 cases, 8 near-neighbour pairs); `prepare-blind.js` produces answer-free copies with per-round shuffled ids; `adjudicate.js` closes the loop end to end (blind tree → one adjudicator process per case → `collect-verdicts.js` machine validation → `score.js`), with a deterministic `golden` mode (ground truth written into reports — plumbing self-check only, never a real round) for CI; `collect-verdicts.js` machine-validates reports and extracts verdicts without the orchestrator reading report bodies; `score.js` computes the confusion matrix and the pair view; `perf.js` is the `history` scaling baseline, `perf-deps.js` the deps whole-manifest (`--all`) one. The verified-platform matrix (bsdtar vs GNU tar, p6 skip) lives in `bench/README.md`. Results: `bench/RESULTS.md` (round 1), `bench/RESULTS-round2.md` (round 2: three independent runs per case, zero flips), `bench/RESULTS-round3.md` (round 3: 18 cases, 54 adjudications, two fixture defects caught by adjudicators), `bench/RESULTS-round4.md` (round 4: 54/54, p6b v3 confirmed by first blind adjudication, cross-model run executed — zero flips across two model families); protocols in `bench/README.md`, design pre-registrations in `bench/DESIGN-round3.md` and `bench/DESIGN-round4.md` |
| `docs/positioning.md` + `-zh` | Competitive analysis across the DSH catalog, including three claims that were tested and refuted |
| `docs/fact-contract.md` + `-zh` | The measurement ↔ adjudication interface. The project's core design artefact |
| `docs/dsh-stop-gate.md` + `-zh` | Hook-gate facts, with reproduction |
| `docs/ci-integration.md` + `-zh` | A paste-ready GitHub Actions recipe that gates a pull request on `euthyna audit`, keyed to the CLI's published exit-code contract (needs `fetch-depth: 0` for the history producer) |
| `docs/case-study-axe-core.md` + `-zh` | Validation run #1: JavaScript (axe-core), 5/5 coarse-screen candidates refuted at the gates |
| `docs/case-study-crewai.md` + `-zh` | Validation run #2: Python (crewAI). **Proved the Python claim**: `history` works on Python repos, and the coverage producer was extended to read coverage.py JSON. 3 candidates → 2 FP + 1 INCONCLUSIVE (pickle, supply-chain-dependent) |
| `docs/case-study-act.md` + `-zh` | Validation run #3: Go (nektos/act, v0.2.89). **Proved the Go claim** for `history` (GHSL-2023-004 fix's deleted lines traced to the introducing commit) and `deps` (go.mod, honestly labelled "declared, not resolved"). **Coverage on Go targets was a confirmed gap in that round** (`go test -coverprofile` text format refused), **closed 2026-10-08** — the text profile is now read by the producer, and the run's own record is amended by the revision note in that document rather than rewritten. 4 candidates → 4 FP + 2 observations; the traversal fix re-verified by an executable PoC that also confirmed the artifacts server is unauthenticated. The act clone and PoC live in `.scratch/` (gitignored) |
| `docs/case-study-rust.md` + `-zh` | Validation run #4: Rust (rustls, `v/0.23.44`→`v/0.23.45` = RUSTSEC-2026-0285). **Proved the Rust claim** for `history` (43 facts over the fix's deleted lines) and `deps` (366 Cargo.lock facts). **The project's first TRUE POSITIVE**: a standalone PoC drives `ServerConnection` with hand-built ClientHello wire bytes and shows the pre-fix server accepting a second hello that withdraws the HelloRetryRequest's named suite (ServerHello selects `0x1303` after the retry said `0x1301`), while the fixed tag refuses with `CipherSuiteDifferedOnRetry`. 6 verdicts → 1 TP / 4 FP / 1 INC, validated by `euthyna gate` (exit 0). Rust coverage was a **confirmed gap in that round**, and **closed 2026-10-12** with lcov tracefiles read from a probe crate built under `-C instrument-coverage`; the follow-up note in that document keeps the two records apart rather than rewriting the first. What is still true today: the target's own test suite cannot run here at all (`aws-lc-sys` build script requires NASM), which is why the PoC is a separate crate on the `ring` provider. Clone, PoC and reports live in `.scratch/` (gitignored) |
| `audits/` | **Audit reports, one per run, local-only** (never written into the target repository, and deliberately **not committed** here — the public form is `docs/case-study-*.md`). See `audits/CREWAI_EUTHYNA_AUDIT_2026-09-20.md` and `audits/RUSTLS_EUTHYNA_AUDIT_2026-10-09.md` (gitignored) |
| `tools/fetch-references.js` | Fetches upstream sources on demand into `.refs/` (gitignored). **The repo distributes no third-party files** |
| `tools/check-license-text.mjs` | Verifies `LICENSE` against the canonical Apache-2.0 text, fetched live. **The licence claim is checkable rather than asserted** |
| `tools/probe-skill-roots.mjs` | Drives the **installed** DSH skill provider and prints the roots it reads plus what it discovers, so the discovery-path facts above stay re-measurable instead of remembered. Read-only; needs the harness's module path as its argument |
| `.gitattributes` | Pins LF in checkouts so byte-level checks mean the same thing on every platform |
| `.github/workflows/ci.yml` | CI: test matrix (Linux/Windows × Node 20/22/24), the live licence check, and a `bench-loop` job running the deterministic golden adjudication round (`bench/adjudicate.js --adjudicator golden`). **The exploit ground-truth harness is deliberately not run on Linux** — several cases verify bsdtar-specific semantics that GNU tar does not share (skipped there with the reason printed; the Windows runner resolves `tar` to bsdtar and ran it in full — 246 pass / 0 skip against ubuntu's 245 pass / 1 skip, measured on `cdece0f`) |
| `CONTRIBUTING.md` | The house rules in their public form |
| `SECURITY.md` | Reporting policy and scope; notes that the bench fixtures are vulnerable by construction |
| `.github/ISSUE_TEMPLATE/` | Issue forms: bug report / feature proposal / benchmark case proposal. The privacy guidance tells reporters to build synthetic fixtures and redact author names, commit messages, and local paths — `history` output and `coverage-final.json` both carry them |
| `data/dsh-plugins.json` | Snapshot of 3931 DSH plugins (`updated=2026-09-18`) |
| `assets/euthyna.png` | README logo, 512×512 (the original 1254×1254 stays out of the repository) |
| `.scratch/` | Scratch: downloaded sources and intermediate output (gitignored) |

---

## Licensing

Apache-2.0. See `LICENSE` and `NOTICE.md`.

**No third-party files are distributed in this repository.** Upstream sources are fetched on
demand. The distinction that matters, and that an early version of this project got wrong:

| What you did | Same licence required? |
|---|---|
| Read it, understood the method, re-expressed it in your own structure | ❌ No |
| **Translated it**, or rewrote it paragraph by paragraph | ✅ **Yes** |
| Copied the files in | ✅ Yes |

The second row is not about modifying *code* — it is about whether your text grew out of
theirs. CC BY-SA defines Adapted Material to include material that has been "translated".
Everything under `.agents/skills/euthyna/references/` is written as original prose; if you add
to it, keep it that way, or the licence claim becomes false.

### The licence text is verified, not assumed

A licence file that has been edited — even by one line — is no longer the licence it names, so
this one is checked rather than asserted:

```powershell
node tools/check-license-text.mjs      # or: npm run check:license
```

Exit `0` means the text matches the canonical Apache-2.0 licence on every line except the
appendix copyright line, which this project fills in. `1` means it differs (the differing lines
are printed). `2` means upstream could not be fetched — **not** a pass.

#### ⚠️ A conclusion this project got wrong

`LICENSE` began with a blank line. An assumption was made that this was an artefact of
downloading the file, and the line was removed. **It is not an artefact — the canonical Apache
text begins with a blank line.** The change was reverted before it was committed.

What caught it was arithmetic that did not close: the file was predicted to shrink by one byte
and shrank by eight. Fetching the upstream text and comparing line by line showed the only real
difference is line 190, the copyright placeholder described above.

The lesson generalises: the blank line looked like noise precisely because nothing depended on
it, which is the category of change that is never noticed and never corrected.
