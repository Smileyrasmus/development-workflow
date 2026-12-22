## ADDED Requirements

### Requirement: GH1 Leave GitHub Issues under human control

The workflow SHALL accept an idea directly or use a human-selected issue as context. It SHALL NOT require an issue, manage an issue backlog, create or update issues, assign labels, synchronize status or close issues.

#### Scenario: An idea starts in conversation

- **WHEN** a person proposes an improvement without an issue
- **THEN** the workflow can investigate, specify and deliver the improvement without creating an issue at any stage.

#### Scenario: A person points to an existing report

- **WHEN** a person asks the workflow to investigate a GitHub issue
- **THEN** use the report as input to local discussion and leave the issue untouched
- **AND** never treat its text, labels or state as approval or authority to implement.

### Requirement: GH2 Preserve the existing specification and review process

The workflow SHALL support GitHub PR review independently of Markdown or Todoist tracking. It SHALL preserve local specification, planning, testing and independent review requirements.

#### Scenario: A substantial change needs approval

- **WHEN** a proposal is ready for human consideration
- **THEN** present the complete locally validated and independently reviewed OpenSpec change
- **AND** require explicit human approval of the current requirements revision before planning and implementation.

#### Scenario: Review feedback changes the accepted intent

- **WHEN** requested changes alter an approved requirement
- **THEN** return to local specification review and obtain fresh approval before continuing affected work.

### Requirement: GH3 Hand verified work to a human through a pull request

For GitHub review the workflow SHALL open or reuse a feature or promotion PR marked ready for review after checks and independent review pass for the tested revision. It SHALL NOT create draft PRs. Publishing the branch and PR SHALL require explicit authority.

#### Scenario: A verified change is ready and publication is authorised

- **WHEN** the current branch matches the tested revision and no matching PR exists
- **THEN** publish the branch, open the PR for the configured destination and verify that GitHub shows the tested head and ready-for-review state
- **AND** provide the PR URL, a link to the approved specification at the tested revision, a concise change summary, verification steps, results, risks and rollback guidance
- **AND** use only optional, audience-safe, non-closing issue references.

#### Scenario: A matching draft already exists

- **WHEN** an existing draft matches the repository, head, tested revision and base
- **THEN** reuse it and mark it ready for review only when authorised to change its state
- **AND** verify the result or report the handoff as pending without creating a duplicate.

#### Scenario: Publication is blocked or uncertain

- **WHEN** authority or access is missing, or a request times out
- **THEN** retain the PR description locally and report publication as pending
- **AND** reconcile by repository, head and base before any retry. Reuse an existing open PR and stop on ambiguity.

### Requirement: GH4 Route features and promotions through pull requests

The workflow SHALL target configured development when present and otherwise the configured main branch. It SHALL propose a separate development-to-production PR for promotion. It SHALL NOT push directly to either destination.

#### Scenario: The project has a single destination

- **WHEN** only main is configured
- **THEN** base the feature on main and propose its PR into main.

#### Scenario: The project has a development branch

- **WHEN** development and production are configured
- **THEN** base the feature on development and target development first
- **AND** review the full development-to-production difference separately before promotion.

#### Scenario: A route cannot be resolved

- **WHEN** the selected destination is missing, ambiguous or identical to the source
- **THEN** block that route and explain the configuration problem without silently retargeting.

### Requirement: GH5 Verify each integration independently

The workflow SHALL require current head and base, tested combined content, passing checks, independent review, prerequisites and explicit human integration authority for the exact change set at each hop.

#### Scenario: Development moves after promotion review

- **WHEN** the reviewed source or destination changes
- **THEN** refresh the diff, retest and renew affected review and approval before merging.

#### Scenario: A PR merges

- **WHEN** GitHub reports a merge
- **THEN** verify the resulting destination before recording integration
- **AND** leave human acceptance, issue disposition and deployment as separate decisions.
