# Local usage accounting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Measure managed work by response and report evidence-backed usage without collecting ordinary chat.

**Architecture:** Bundle a reusable Node module in P/scripts/usage/ (U below). Connect explicit host session identities to run intervals. Use a user-local SQLite database outside repos. Exercise with synthetic data before testing any authorised live run.

**Tech Stack:** Codex skills, Git, Node.js ESM, node:test and node:assert/strict. OpenSpec 2.4.1 validates requirements.

**Spec:** [Local usage accounting](../../../openspec/changes/usage-accounting/specs/usage-accounting/spec.md) and [shared design](../../../DESIGN.md).

## Global Constraints

- Use the approved specification revision and one isolated worktree per deliverable. Check dependency changes before execution.
- P means `plugins/development-workflow/`. Commands run from the worktree root. Use Node >=22.20.0 with npm and built-in modules. Keep bootstrap instructions readable without Node.
- Use one worker at a time. Independently review meaningful behavior, fix blockers and recheck affected results before handoff. No merge, publishing or destructive cleanup.
- Requires the foundation and its routing contract. Accept a resolved persistent user directory from onboarding or an explicit test directory. Never use live session data as test fixtures.

## Review Focus

- Mixed chats
- interleaved children
- duplicated and rotated logs
- interrupted transactions
- missing rates or shared allowance resets

---

Use the assertions below as acceptance examples in named node:test cases. Define fixture helpers in the indicated test file. Stage only task-owned paths for each commit.

### Task 1: Identify managed work

**Files:** Create U/scope.mjs, tests/fixtures/usage/events.jsonl and P/skills/development-workflow/references/accounting.md. Test in `tests/usage-accounting-scope.test.mjs`.

**Interfaces:** Define events {runId, projectId, sessionId, turnId, responseId?, agentId, parentId?, phase, stage, at, taskId?, specId?, planId?, role?, round?}. Export selectScope(events, response) returning included, excluded or ambiguous. Bind start, delegation, pause, resume and stop to explicit identities. Exclude ambiguous membership and report a coverage gap. Use unallocated only for known managed responses missing attribution.

- [ ] Write the failing scope test and fixture cases. Verify a real host can expose enough identity for one bounded run before enabling its adapter. Never guess by latest file, time or working directory. Exercise a paused parent, a late child, a fresh resume session, ordinary questions and disabled recording.

```js
assert.deepEqual(mixed.map(r => selectScope(events,r)), ['excluded','included','included','excluded']);
assert.equal(selectScope(events, sibling), 'excluded')
```

- [ ] Run `node --test tests/usage-accounting-scope.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Identify managed work"`.

### Task 2: Normalise allowlisted metadata

**Files:** Create U/reader.mjs and tests/fixtures/usage/records.jsonl. Test in `tests/usage-accounting-reader.test.mjs`.

**Interfaces:** Export readBatch(source, cursor) returning {rows, next, gaps, snapshots}. Retain only complete records. Join turn_context by session and turn, read token_usage_record identities and counts, preserve unknowns. Keep cache writes, cached input and reasoning as components. Separate cumulative token_count fallback and optional allowance samples. Strip all arbitrary text and real paths.

- [ ] Write the failing reader test and fixture cases. Export splitTokens(usage) for 1000 input, 400 cached, 200 output and 50 reasoning. Test distinct effort settings, unknown model and speed, partial UTF-8 lines, malformed complete rows, rollover and unavailable agent logs. Never count cumulative values alongside primary totals.

```js
assert.deepEqual(splitTokens(sample), {uncached:600,cached:400,output:200,reasoning:50,total:1200});
assert.equal(JSON.stringify(batch).includes(secretMarker), false)
```

- [ ] Run `node --test tests/usage-accounting-reader.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Normalise allowlisted metadata"`.

### Task 3: Persist once and recover

**Files:** Create U/ledger.mjs and U/schema.sql. Test in `tests/usage-accounting-ledger.test.mjs`.

**Interfaces:** Export openLedger(path) and ingest(db, batch). Use DatabaseSync, transactional user_version migrations, unique provider and response identity, separate run associations, source generation and byte offsets. Commit complete rows and cursor together. On rotation replay from the beginning with deduplication. Never use a workspace fallback on write failure.

- [ ] Write the failing ledger test and fixture cases. Use temporary databases. Replay the same response from two files, inject failure between insert and cursor update, reopen and retry. Verify restrictive local storage, absence of content in persisted data and no double counting when a run resumes.

```js
assert.equal(countResponses(db), 1);
assert.equal(cursorAfterInjectedFailure, priorCursor)
```

- [ ] Run `node --test tests/usage-accounting-ledger.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Persist once and recover"`.

### Task 4: Aggregate without inventing costs

**Files:** Create U/report.mjs, U/rates.mjs and tests/fixtures/usage/rates.json. Test in `tests/usage-accounting-report.test.mjs`.

**Interfaces:** Export report(db, filters, rates) returning {measured, estimated, observed, coverage}. Group by run, stage, task, spec, plan, agent, model, speed, effort and review round. Derive elapsed times, retries, finding counts and orchestration from explicit events. Use versioned provider, plan, model, date and speed rates. Split account windows at resets and flag overlapping activity.

- [ ] Write the failing report test and fixture cases. Reconcile all groups plus unallocated to distinct responses. Verify a known rate by hand, incomplete rate coverage, two concurrent agents, missing snapshots and zero versus unavailable. Never total shared account deltas across agents.

```js
assert.equal(result.measured.total, 1200);
assert.equal(unknownRate.estimated.credits, null);
assert.equal(overlap.observed.conclusive, false)
```

- [ ] Run `node --test tests/usage-accounting-report.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Aggregate without inventing costs"`.

### Task 5: Connect automatic collection and controls

**Files:** Create U/cli.mjs, P/skills/development-usage/SKILL.md and update P/skills/development-workflow/SKILL.md. Test in `tests/usage-accounting-integration.test.mjs`.

**Interfaces:** Expose start, delegate, pause, resume, stop, collect, report, location, disable and delete operations. Managed invocation defaults on. Check local opt-out before opening storage. Account observations and history import need separate selections. Use event-driven collection and a final catch-up of eligible late responses on the next managed boundary. Reports never start new runs. Require an explicit scoped deletion request.

- [ ] Write the failing integration test and fixture cases. Exercise the CLI against disposable logs and interrupted runs. Verify coverage warnings, no backfill of disabled windows, deletion limited to selected records without replay, dry report without raw paths and identical totals on repeated collection.

```js
assert.equal(ordinary.createdDatabase, false);
assert.equal(disabled.rows, 0);
assert.equal(unwritable.workflowContinues, true)
```

- [ ] Run `node --test tests/usage-accounting-integration.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Connect automatic collection and controls"`.

## Handoff

Run `npm run validate` and `git diff --check`. Require all changes valid and no whitespace errors. Record the tested revision, coverage gaps and independent review result. Park unresolved blockers before human review. Keep the worktree available for integrated testing.
