## ADDED Requirements

### Requirement: Consent to repository workflow instructions

In interactive adoption of a confirmed repo, setup SHALL separately ask permission for a needed, safe root AGENTS.md edit, showing the path and exact change. Require the installed development-workflow skill for all repo development and a drafted, reviewed spec explicitly approved by a human for its current revision before implementation. Consent SHALL be independent of GitHub, provider and general setup permission. Skip the question in previews.

#### Scenario: A1 New instructions

- **WHEN** the user explicitly accepts the preview for a missing AGENTS.md during authorised setup
- **THEN** create the file with the displayed instructions and verify the result.

#### Scenario: A2 Existing instructions

- **WHEN** the user explicitly accepts an addition to compatible existing guidance
- **THEN** add only the previewed text and preserve all existing content.

#### Scenario: A3 Declined or unanswered

- **WHEN** explicit consent is absent
- **THEN** leave the file absent or unchanged and continue other authorised setup.

#### Scenario: A4 Existing equivalent rule

- **WHEN** setup finds equivalent guidance
- **THEN** report that it already applies without requesting a duplicate addition or rewriting the file.

#### Scenario: A5 Conflicting instructions

- **WHEN** existing guidance conflicts with the proposed rule
- **THEN** explain the conflict and withhold the write until the user resolves it and approves a new preview.

#### Scenario: A7 Unsafe destination

- **WHEN** the root AGENTS.md is redirected to a different file inside or outside the repository
- **THEN** explain the unsafe target and do not write to it.

#### Scenario: A8 Stale preview

- **WHEN** the mandatory recheck of the root path and file contents immediately before writing finds a change to the previewed snapshot at a safe destination
- **THEN** withhold the write, show the revised proposal and require fresh consent before editing.

#### Scenario: A6 Non-writing setup

- **WHEN** setup is unattended, preview-only or lacks a confirmed repository
- **THEN** describe the option without changing instructions or treating silence as consent.
