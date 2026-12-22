# Delegation amendments Implementation Plan

> For agentic workers use Superpowers executing-plans in the isolated review worktree.

**Goal** — Follow compatible upstream selection guidance without maintaining model preferences.

**Architecture** — The coordinator consults guidance. A stateless preflight validates a proposed invocation against live options, authority and repository constraints. Keep review and measurement independent.

**Tech stack** — Existing Node ESM helpers, node:test and Codex skills.

## Global constraints

Base 1fce516. Amend only [architecture](../../../openspec/changes/plugin-architecture/specs/plugin-architecture/spec.md) and [quality review](../../../openspec/changes/quality-review/specs/quality-review/spec.md). Keep the previous checkout available for rollback. No publication or merge.

## Review focus

Unsupported controls, stale selections, required specialist coverage, inherited settings and measured child attribution.

## Task 1 — Dispatch validation

- [ ] Add failing tests in tests/delegation.test.mjs for current choices, changed availability, fallback, host restrictions and project constraints.
- [ ] Run node --test tests/delegation.test.mjs and verify the missing operation.
- [ ] Add prepareDispatch in plugins/development-workflow/scripts/compatibility.mjs and expose dispatch via workflow.mjs behind the allowance check. Never choose a model in code.
- [ ] Rerun targeted tests and commit locally.

## Task 2 — Review and accounting

- [ ] Verify scripts/usage/reader.mjs prefers observed response effort to matching turn context and isolates child sessions even with identical turn IDs. Exercise explicit overrides and absent evidence.
- [ ] Test independent specialist coverage and actual child telemetry with missing dimensions. Check that the packaged skills require preflight.
- [ ] Wire development-workflow, compatibility, review and accounting instructions. Surface missing observed settings alongside existing report coverage.
- [ ] Run npm test, npm run validate and a disposable install. Independently review and recheck fixes. Commit without merging.
