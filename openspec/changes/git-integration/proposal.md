# Worktrees, integrated review and acceptance

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/git-integration/spec.md) and [design overview](../../../DESIGN.md).

## Why

Humans should test a combined application and report symptoms without diagnosing Git dependencies.

## What Changes

Default to one isolated worktree per deliverable and one active worker. Record base, owned refs, dependency edges and tested revisions in shared state. Support direct integration, disposable combined review and release-managed develop destinations. Keep deployment and remote publication separate.

## Capabilities

### New Capabilities

- `git-integration` — Worktrees, integrated review and acceptance.

## Impact

- Isolation
- Integrated review candidate
- Correct reported behavior
- Feature withdrawal
- Selective commit consolidation
- Integration authority
- Safe cleanup

No implementation, migration, publication or approval is implied by validation.
