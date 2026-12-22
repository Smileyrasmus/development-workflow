# Give each review phase a dedicated reviewer

**Local proposal for human review** · [Full requirements](specs/reviewer-agents/spec.md) · [Design](design.md) · [Regression examples](examples/scenario-branches.md) · [Tasks](tasks.md)

## Why

An independent reviewer approved a scenario that asked a single correction both to preserve existing behavior and to change the intended behavior. The user caught the error. The existing quality-review rules already require standalone coverage, but a general approval listing criterion IDs gave no evidence that the reviewer examined each scenario.

## What Changes

- Give the specification, plan and implementation reviewers separate, versioned instructions and concrete evidence requirements.
- Add tested validation scripts for repeatable checks. Require reviewers to explain the consequences of ambiguous findings.
- Test the original failure, its correction and comparable mistakes in plans and implementations. Include valid examples to catch overzealous reviewers.

## Capabilities

### New Capabilities

- `reviewer-agents` — Select a dedicated reviewer for each phase and verify its evidence against the reviewed revision.

## Impact

Extends the existing quality-review, dispatch and lifecycle procedures. Reuse their review points, verdicts and specialist obligations. No automatic three-agent panel, new human approval stage, mandatory model subscription or change to publication permissions. This proposal is independent of the consolidation change.
