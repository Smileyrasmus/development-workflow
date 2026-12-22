# Gaussian Splat migration pilot Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Dry-run representative legacy state, inspect the current project read-only and preserve evidence. Require explicit migration authority separately.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [gaussian-migration](../../../openspec/changes/gaussian-migration/specs/gaussian-migration/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Unknown owner, nested children, ambiguous Done, missing technical gates, unverifiable restart evidence.

## Task 1 — Gaussian Splat migration pilot

Files under plugins/development-workflow are scripts/migration.mjs and skills/development-workflow/references/migration.md. Route through scripts/policy.mjs. Export inventory(root), migrate(snapshot), compareRuns(before, after).

- [ ] Add tests/migration.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/migration.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
