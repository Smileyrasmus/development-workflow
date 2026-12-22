# Continuous development Implementation Plan

> For agentic workers use superpowers:executing-plans sequentially. Stop before merging.

**Goal** — Protect shared allowance during managed work and safely resume only the approved scope.

**Architecture** — The bundled skill gathers live evidence and performs authorised host actions. Node validates settings, makes deterministic decisions and reconciles actual wake receipts. Reuse queue checkpoints. No scheduler daemon or second ledger.

**Tech stack** — Codex skills, Git, Node ESM, node:test and existing OpenSpec.

**Inputs** — [Approved spec](../../../openspec/changes/continuous-development/specs/continuous-development/spec.md) at 607d3e9. All script and skill paths below are relative to plugins/development-workflow.

## Global constraints

Use one isolated branch. Never persist full allowance payloads. Test with synthetic readings, temporary profiles and simulated schedules. No live scheduling, spending, shutdown, user settings edits or permanent integration. Roll back by retaining the previous plugin revision and preserving checkpoints.

## Review focus

Guard against stale readings, missing weekly data, off-by-one thresholds, authority changes, invalid settings, repeated warnings, duplicate wakes and repeated jobs. Independent review must inspect red and green evidence for each task.

## Task 1 — Machine settings and live decisions

- [ ] Add tests/continuity.test.mjs for atomic set, inspect and reset, invalid pairs, run and binding preferences, shared windows, threshold equality, jumps, stale data and warning suppression.
- [ ] Run node --test tests/continuity.test.mjs and verify failures before implementing.
- [ ] Add scripts/continuity.mjs with machine-local configuration and an allowance decision function. Convert host window metadata to compact warning and pause decisions without rounding.
- [ ] Verify those tests pass and commit locally.

## Task 2 — Continuation, queue and recovery

- [ ] Extend the tests and tests/queue.test.mjs for early deferral, smaller independent work, incomplete resets, human pause, ownership, reconfiguration, one-shot verification and terminal receipts.
- [ ] Confirm failures with node --test tests/continuity.test.mjs tests/queue.test.mjs.
- [ ] Implement wake decisions in scripts/continuity.mjs and integrate scripts/workflow.mjs and scripts/queue.mjs. Require fresh evidence before managed decisions. Preserve exact grant checks. Use checkpointed warning and owned wake state.
- [ ] Verify targeted tests and commit locally.

## Task 3 — Agent and setup integration

- [ ] Test packaged skills and CLI in tests/continuity.test.mjs. Verify missing guidance fails before editing.
- [ ] Add skills/continuous-development/SKILL.md. Wire workflow, queue, setup and policy routing. Update the manifest, README, DESIGN and REVIEW with a reproducible walkthrough and host boundaries.
- [ ] Run npm test, npm run validate and git diff --check. Install in a disposable profile and exercise the installed CLI.
- [ ] Obtain independent review. Reproduce, correct and recheck blockers, rerun validation, commit and report the combined checkout.
