# How branch specifications follow code

## Decision record

On 2026-12-22 the project owner chose to consolidate before PR creation and keep each branch's specifications aligned with its code. The existing backlog of specifications will be reconciled in a separate PR. The detailed safeguards below are proposed for review.

A post-merge job would change the destination after the reviewer approved it. Waiting for the next session leaves a period when the specification is stale. Preparing the result on the feature branch makes both the behavior and its documentation part of the same review.

## Example

A feature adds a second export format. Its PR into development includes the implementation, an updated export requirement and the archived change explaining the choice. While that PR is open, development still describes one format. After merge, development describes two and production still describes one. A later promotion PR shows the complete difference and carries the same archive into production.

## Meaning of each directory

| Path | Meaning on a given branch |
| --- | --- |
| `openspec/specs/<capability>/spec.md` | Behavior implemented on this branch |
| `openspec/changes/<change>/` | Work still being proposed or implemented |
| `openspec/changes/archive/<archive>/` | Preserved change record, including the approved delta, design decisions and plans |

An archive in a PR is a proposed change to the target tree. It proves neither merge nor human acceptance. The human's approval stays bound to the original requirements text even when the file moves. The archived delta explains the decision. The canonical spec explains current behavior.

## Proposed sequence

1. **Inspect.** Use the project's locked tooling. Read the selected outcome, approved revisions, explicit dependencies and current Git refs. Compare the original baseline, the latest destination and the feature changes. Identify related active work and any affected legacy capability.
2. **Preview.** A versioned script produces a read-only report of affected paths, operations, before/after requirements, archive locations, unresolved overlaps and the exact inputs used. Use structured files or stdin. Keep private receipts and machine paths out of Git.
3. **Prepare.** In an isolated checkout apply only the approved deltas in dependency order. Use supported OpenSpec operations where appropriate. Verify the actual output against the preview. For ambiguous intent, return a focused conflict report. A person decides any product trade-off.
4. **Verify.** Commit the candidate on the feature branch. Validate the entire OpenSpec tree, exercise the implementation and independently compare affected requirements, decisions, tests and the combined result against the destination. Record the final head, destination tip, combined tree and evidence outside the reviewed tree.
5. **Deliver.** Use the existing PR workflow with that evidence. Link to the canonical specifications and archived requirements at the tested commit. Recheck both refs before publication and integration. Verify the destination after merge without editing it.

## Corrections, conflicts and recovery

A fix that restores existing behavior needs a regression test and an explanation of why the requirement still holds. A change to observable behavior needs a reviewed delta. Amend an active change when appropriate. For a previously integrated outcome create a new focused change and preserve the original archive. Record decisions and rationale in the design so a squash merge retains them.

If two features change the same rule, compare their intended outcomes against the new target. For example, “retain exports for 30 days” conflicts with “delete exports immediately”. A clean Git merge cannot settle this. Keep unaffected approvals, reopen changed intent and recheck the combined result.

For a rejected or superseded candidate, preserve evidence and recover the selected working change from its original revision when needed. Never overwrite unrelated edits. Reuse an identical archive on retry. A name collision with different content requires reconciliation.

## Dependencies and rollout

The GitHub delivery work defines when a verified outcome is ready for human review. Connect the check before that handoff and before refreshing an existing PR. Keep the approved source digest separate from the digest of the consolidated result. Recheck the delivery contract against the actual merged version before implementation.

This repository currently has ten historical change folders and no canonical capability files on main. A new independent capability can proceed without adopting that history. If a change depends on an unresolved historical baseline, report the exact capability and defer only the affected work. The separate reconciliation PR must inventory approval evidence, compare each candidate with the code and leave unresolved drafts active. Do not treat successful validation as proof of approval.
