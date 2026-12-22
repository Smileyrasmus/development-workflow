# Task adapters Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Exercise a fake Todoist board and Markdown backlog. Verify creation and reconciliation, order, scoped label updates, rejection routing and human completion.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [task-providers](../../../openspec/changes/task-providers/specs/task-providers/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Duplicate project names, partial setup, interrupted writes, detached children, premature completion.

## Task 1 — Task adapters

Files under plugins/development-workflow are scripts/providers.mjs and skills/development-workflow/references/providers.md. Route through scripts/policy.mjs. Export boardPlan(snapshot), taskUpdate(task, transition), suggest(tasks, idea), parseMarkdown(text).

- [ ] Add tests/providers.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/providers.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
