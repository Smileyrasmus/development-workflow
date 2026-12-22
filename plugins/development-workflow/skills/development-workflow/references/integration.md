# Delivery worktrees

Use scripts/integration.mjs. Record the accepted base, feature ID, branch, worktree owner, prerequisite IDs and tested commits in shared state. Create an isolated worktree using the host helper or git worktree add -b codex/<slug> <unused-path> <base>. One deliverable can contain multiple plans. Never branch off a disposable candidate. Record explicit dependencies before using an unaccepted feature as a base.

For authorised combined review pass assemble(repo,base,refs,absoluteUnusedFolder) full commit IDs. Each ref has id, sha, after. This writes temporary objects and a detached checkout, without advancing permanent branches. Stop on conflicts. Store the returned tip and revisions. Test the actual candidate and applicable interaction scenarios. For stacked branches with a single descendant of all changes, use that existing checkout directly when a merge is prohibited.

Reproduce reported symptoms in the reviewed revision. Trace the relevant code and spec, correct the underlying behavior on the owner branch, then rebuild and retest affected features. Only explicit withdrawal triggers affected(features,id). Park or adapt dependents and preserve unrelated branches. Never reset shared history. Use historyPolicy for private fixups before dependencies form. Verify identical trees after consolidation and preserve meaningful changes and rationale.

Before permanent integration show the exact destination, its current tip and ordered change revisions. Require explicit human approval matching all three, passing integrated tests and prerequisite readiness. Call integrationGate with those fields and the separately recorded approval. Recheck refs immediately. An approval of a candidate is not release or publication permission. Respect release-managed destinations.

Only after human acceptance and verified authorised integration inspectTree(worktree,pinnedDestinationCommit). Require clean and retained, or separately prove equivalent preservation. Check ignored evidence, ownership, other worktrees and dependent refs. Preserve uncertain state. Remove only eligible owned worktrees with git worktree remove and merged branches with git branch -d. Never force.
