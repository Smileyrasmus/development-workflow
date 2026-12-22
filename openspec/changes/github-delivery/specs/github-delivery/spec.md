## ADDED Requirements

### Requirement: GH1 Select tracking and review independently

The workflow SHALL offer Markdown, Todoist or GitHub Issues as sole tracker and separately recommend PR review for confirmed GitHub remotes.

#### Scenario: Select tracking and review independently

- **WHEN** a Todoist project adopts PR review
- **THEN** retain its board and ordering without creating duplicate issues or migrating tasks.

### Requirement: GH2 Read and update GitHub Issues safely

The workflow SHALL read all pages, exclude PRs, resolve stages and manual order, and apply existing transition evidence and write permissions.

#### Scenario: Read and update GitHub Issues safely

- **WHEN** an issue changed since selection or an update timed out
- **THEN** reread by repository and issue number, preserve human edits and stop on conflicts before retrying. Never close or reopen automatically.

### Requirement: GH3 Link without synchronizing

The workflow SHALL allow optional one-way references without copying ordering, status or acceptance.

#### Scenario: Link without synchronizing

- **WHEN** a linked issue reopens or a PR merges
- **THEN** surface the event once by stable identity and leave completion and acceptance to the human.

### Requirement: GH4 Route feature and promotion PRs

The workflow SHALL base features on configured development and target it by PR, then propose a separate development to production PR. Without development use the configured main target.

#### Scenario: Route feature and promotion PRs

- **WHEN** a configured destination is missing, ambiguous or identical to its source
- **THEN** block that route and show the configuration problem. Never silently retarget or push directly.

### Requirement: GH5 Prepare a draft and reconcile retries

The workflow SHALL prepare a local PR description, check for existing PRs by repository, head and base, and require explicit publication authority for pushing and opening a draft.

#### Scenario: Prepare a draft and reconcile retries

- **WHEN** a create request has an uncertain outcome or access is unavailable
- **THEN** reconcile before retrying and retain the local draft if unresolved. Never duplicate a PR or bypass review.

### Requirement: GH6 Verify each integration independently

The workflow SHALL require current head and base, tested combined content, passing checks, independent review, prerequisites and explicit human integration authority for the exact change set at each hop.

#### Scenario: Verify each integration independently

- **WHEN** development moves after a promotion was reviewed
- **THEN** refresh the entire diff, retest and renew affected review and approval before merging. Verify the resulting destination before recording integration. Never infer deployment authority.
