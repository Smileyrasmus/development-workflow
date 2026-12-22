# Review changes through GitHub pull requests

## Selected direction

Choose one primary tracker and offer optional one-way issue links. Recommend GitHub PRs for GitHub repositories. Use development then production when configured, otherwise the configured main branch. Keep local review available for offline projects.

## Proposed details

| Model | Order and status | Conflicts and duplicates | Merge or reopen |
| --- | --- | --- | --- |
| Single tracker | Primary only | One stable task ID | Report for human decision |
| Optional links | Primary only | Store a reference to an existing issue, deduplicate by repository and number | Show drift without mirroring |
| Two-way sync (excluded) | Requires precedence rules | Requires paired IDs, conflict resolution and retry history | Could undo human decisions |

Start with read-only snapshots and local drafts. Add explicit authorised writes separately. For Issues use the existing five stages as mutually exclusive workflow labels and a human-maintained ordered list of issue references. Unlisted or ambiguous items stay outside execution. Preserve unrelated labels. Keep mappings and remote identities local.

Each PR description lists the task reference safe for its audience, acceptance criteria, scope, tested revisions, checks, risks and rollback. Use non-closing references. Never expose private tracker links without permission. Separate PR review from the tracker adapter and reuse the integration gate for each destination. A promotion can include multiple features. Show the complete difference and block unexpected changes until explicitly reviewed. Deployment and branch protection changes are outside scope.
