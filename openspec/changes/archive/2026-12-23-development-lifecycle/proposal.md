# Investigations, specs and plans

See [review status](../../../../DESIGN.md#review-amendments), [requirements](specs/development-lifecycle/spec.md) and [design overview](../../../../DESIGN.md).

## Why

A phone-sized idea can lead to several engineering plans without becoming a tree of Todoist subtasks.

## What Changes

Maintain accepted behavior in openspec/specs and proposed deltas under openspec/changes. Use proposal.md for intent, design.md for consequential choices, plans/ for detailed steps and tasks.md only for coarse milestones. Lightweight mode uses one Markdown record with equivalent decisions. Keep experimental evidence separate from product requirements.

## Capabilities

### New Capabilities

- `development-lifecycle` — Investigations, specs and plans.

## Impact

- Bounded investigation
- Collaborative approval
- Outcome-based decomposition
- Ready means executable
- Durable knowledge
- Opportunistic cleanup
- Deferred maintenance
- Test-first development and review corrections
- Proportionate validation alternatives

## Baseline review

This proposal covers the lifecycle on main at `2011eb6`. The review recorded in DESIGN.md predates the test-first and validation requirements. The proposed baseline follows the [accepted consolidation procedure](../../../specs/pre-pr-spec-consolidation/spec.md) for reviewing an isolated candidate before authorised integration. Stronger runtime checks for approval evidence remain a separate change.

No implementation, migration, publication or approval is implied by validation.
