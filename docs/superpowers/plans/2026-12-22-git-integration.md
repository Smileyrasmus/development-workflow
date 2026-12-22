# Isolated delivery and review Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Exercise a real temporary Git repository and linked checkout. Pin input commits, protect unrelated branches, check cleanup eligibility and reject stale human approval.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [git-integration](../../../openspec/changes/git-integration/specs/git-integration/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Dirty or ignored evidence, unresolved dependencies, cycles, mistaken completion and unsafe history edits.

## Task 1 — Isolated delivery and review

Files under plugins/development-workflow are scripts/integration.mjs and skills/development-workflow/references/integration.md. Route through scripts/policy.mjs. Export candidate(refs), affected(features, withdrawn), inspectTree(root, target), integrationGate(input).

- [ ] Add tests/integration.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/integration.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
