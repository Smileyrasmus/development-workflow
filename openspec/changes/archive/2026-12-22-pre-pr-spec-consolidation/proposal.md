# Consolidate specifications before opening a pull request

**Local proposal for human review.** [Requirements and scenarios](specs/pre-pr-spec-consolidation/spec.md) · [Design decisions](design.md) · [Verification checklist](tasks.md)

## Why

A reviewer should be able to see both the behavior a change introduces and the resulting description of the system. Today a PR can pass validation with every requirement still in a change folder. After a merge, readers have to reconstruct current behavior from proposals of uncertain status.

## What Changes

- Prepare the updated capability specifications and the selected change archive on the feature branch before final testing, independent review and PR publication.
- Show which requirements changed, which decisions explain them and which checks cover them. Keep unrelated work untouched.
- Verify the actual combination with the target branch. A merge carries code, specifications and history together. A promotion carries them forward once.
- Use tested scripts for repeatable operations. Reserve interpretation of ambiguous requirements and review of behavioral consistency for people and agents.

## Capabilities

### New Capabilities

- `pre-pr-spec-consolidation` — Prepare, verify and deliver branch-specific OpenSpec requirements and their change history.

## Impact

Applies to OpenSpec projects using PR delivery. Existing Markdown-only projects retain their current workflow. Existing approval, publication, integration and human acceptance rules remain in force.

**Separate PR:** reconcile the ten existing change folders on the current main branch against implementation and approval evidence. This proposal authorises no bulk migration. Its implementation PR must contain no historical backfill. No GitHub Issues, direct destination writes or post-merge commits are required.
