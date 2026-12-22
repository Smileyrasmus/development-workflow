# Consolidate before PR review

For OpenSpec projects run these checks in the clean isolated feature worktree after committing the implementation and before final testing, independent review or PR updates. Run the installed scripts from the target repository root. Read actual policy, fetch current branches, and refresh against the destination. The target tip must be an ancestor of the source. Stop on conflicts or missing authority. Never apply the historical backlog.

## Preview

Pass a JSON file on stdin to `node scripts/consolidate.mjs` and save stdout as a local preview outside tracked files. Use the actual head and base commit IDs, target branch, baseRef (target or origin/target), date (YYYY-MM-DD) and changes array. The script verifies the locked OpenSpec toolchain.

Each entry has id, after (included prerequisite IDs), approval and optional purposes mapping new capabilities to a brief purpose when absent from the delta. Retrieve the explicit human decision from shared state. Approval is SHA-256 of the LF-normalized requirement files in sorted relative path order joined by one newline. Never generate approval from the current input alone.

Inspect the before and after text, counts, file moves and original deltas. Confirm that only selected changes move, preserved requirements remain intact and behavior agrees with the tests. Compare related active proposals and baseline decisions for semantic conflict even when Git merges cleanly. Record affected requirements and consequences. Stop on contradictions, ambiguous operations, missing historical baselines or unapproved intent. Resolve product decisions with the human, renew affected approvals and repeat.

## Prepare

Run `node scripts/consolidate.mjs --apply PREVIEW.json` with the same stdin. This recomputes inputs, builds a temporary copy, validates it and returns a candidate commit using a private index. The checked-out branch stays unchanged. Inspect the returned commit. Only in the owned, clean feature worktree with unchanged inputs, fast-forward to that exact commit with `git merge --ff-only COMMIT`. Never advance the destination directly. If interrupted, inspect the current state and repeat preview. Existing matching archives are reused. Preserve uncertain work.

For a correction restoring existing behavior, omit changes and pass correction with path, requirement (exact heading text without prefix) and regression evidence. For a promotion, omit changes and pass promotion true on development against the production tip. These modes verify the existing tree without archiving. For a promotion with no specification differences supply unchanged.regression evidence. Keep the whole promotion subject to separate review and permission.

## Verify the handoff

Run strict validation and project checks on the final candidate. Obtain independent review covering code, all affected specifications and preserved history. Record source head, destination tip, combined tree and semantic findings in local evidence. Attach the script result as consolidation to each PR request. Add a concise audience-safe summary and set consistency to verified only on a successful independent comparison. Refer to the archived requirements at the tested commit for the original approval. Use the canonical specification for the description path.

If either ref moves before publication or integration, refresh the combined result, repeat affected checks and review, and reconcile the existing PR. After merge use confirm with the checked destination tree. Report drift for investigation without writing repairs. Human acceptance remains separate.
