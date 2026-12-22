# Bounded autonomous queue Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Simulate a full queue with missing plans, parked items, other eligible work and fresh grants. Exercise interruption, changed job identity and reset boundaries.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [autonomous-execution](../../../openspec/changes/autonomous-execution/specs/autonomous-execution/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Unapproved additions, scope narrowing, stale plan, duplicate execution, unchanged heartbeat.

## Task 1 — Bounded autonomous queue

Files under plugins/development-workflow are scripts/queue.mjs and skills/development-workflow/references/queue.md. Route through scripts/policy.mjs. Export selectNext(items, grant), saveCheckpoint(root, state), recover(state, live).

- [ ] Add tests/queue.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/queue.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
