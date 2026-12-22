# Plan preparation and small improvements Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Reject missing or stale approvals, dependency cycles, uncovered criteria and stale plans. Allow a validated chain for one outcome. Bound investigation, separate product questions and deduplicate local notes without a provider.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [development-lifecycle](../../../openspec/changes/development-lifecycle/specs/development-lifecycle/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Revision drift, repeated plan IDs, external dependencies, missing checks, multiple notes for the same issue.

## Task 1 — Plan preparation and small improvements

Files under plugins/development-workflow are scripts/lifecycle.mjs and skills/development-workflow/references/lifecycle.md. Route through scripts/policy.mjs. Export revision(text), readiness(item), noteMaintenance(root, entry).

- [ ] Add tests/lifecycle.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/lifecycle.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
