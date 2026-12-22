# Review routing and verification Implementation Plan

> For agentic workers use superpowers:executing-plans for sequential development. Keep the integrated candidate unmerged.

**Goal** — Require applicable checks and revision-bound independent coverage. Verify advisory versus blocking, specialist substitution, partial review, stale receipts and the second failed correction.

**Architecture** — Pair the development-workflow skill reference with a Node module. Leave external actions with the authorised agent. Inputs are explicit snapshots. Never infer permission from task data.

**Tech stack** — Codex, Git, Node ESM and node:test.

**Spec** — [quality-review](../../../openspec/changes/quality-review/specs/quality-review/spec.md)

## Global constraints

Read the shared design. Stack branches in the review order lifecycle, review, integration, providers, queue, migration. Keep the plugin portable with Node >=22.20.0. No new runtime dependencies or live board writes.

## Review focus

Self approval, wrong surface, invalidated evidence, identical retries, unreviewed consequential requirements.

## Task 1 — Review routing and verification

Files under plugins/development-workflow are scripts/review.mjs and skills/development-workflow/references/review.md. Route through scripts/policy.mjs. Export reviewGate(request), reopen(verdict).

- [ ] Add tests/review.test.mjs covering the outcomes above using synthetic data.
- [ ] Run node --test tests/review.test.mjs and verify the missing capability fails.
- [ ] Implement the interfaces, teach the skill when to call them and document authority boundaries.
- [ ] Require passing targeted tests, full node --test, strict OpenSpec validation and whitespace checks.
- [ ] Commit this deliverable locally. Independently review the combined candidate, verify corrections and hand off without merging.
