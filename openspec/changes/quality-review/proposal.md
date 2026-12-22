# Risk-based quality and review

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/quality-review/spec.md) and [design overview](../../../DESIGN.md).

## Why

Independent review needs explicit scope and a way to resolve disagreement without repeated speculative work.

## What Changes

Use a repository definition of done (DoD) listing affected areas, applicable checks, roles, evidence and escalation rules. Use proportional defaults when absent. A technical verdict applies only to the reviewed revision and scope.

## Capabilities

### New Capabilities

- `quality-review` — Risk-based quality and review.

## Impact

- Review coverage
- Proportionate gates
- Evidence and verdicts
- Internal specification review before handoff
- Bounded escalation
- Bounded disagreement
- Independent means separate
- Standalone scenario coverage

No implementation, migration, publication or approval is implied by validation.
