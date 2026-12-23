## ADDED Requirements

### Requirement: Optional GitHub connection

The plugin SHALL declare GitHub as optional, defer authentication until use and register its setup skill for onboarding. Interactive setup SHALL offer the choice once per setup unless already answered, independently of the task provider. Keep the choice in the session and keep personal preferences and credentials out of repository files.

#### Scenario: G1 Install without an account

- **WHEN** a user installs the plugin without GitHub access
- **THEN** installation succeeds without GitHub authentication and setup remains available.

#### Scenario: G2 Interactive setup

- **WHEN** a user runs interactive setup without a prior answer, even without Node or a checkout
- **THEN** offer the GitHub connector, authenticated GitHub CLI or skip for now, indicating that rerunning setup can change the choice.

#### Scenario: G3 Skip

- **WHEN** the user skips GitHub
- **THEN** continue local setup without GitHub requests or CLI fallback, leaving remote steps pending and existing policy intact.

#### Scenario: G4 Preview or unattended setup

- **WHEN** setup is preview-only or unattended
- **THEN** describe the choices without starting login or probing accounts.

#### Scenario: G17 Already answered

- **WHEN** the current setup already has the user's choice
- **THEN** reuse it without another prompt and keep credentials and personal preferences out of project files.

### Requirement: Access and review policy

Setup SHALL use the host connection flow only on opt-in, offer reuse of an existing connection, and explain the Codex Plugins route if the flow is unavailable. For CLI selection check authentication status without exposing credentials or starting login. Verify repository access only by read-only lookup against a confirmed GitHub target. Cancellation or unavailable access SHALL allow another choice or local setup.

#### Scenario: G5 Offer repository review separately

- **WHEN** access is selected for a confirmed GitHub repository
- **THEN** offer GitHub review separately from access and Markdown or Todoist, retaining local review by default for new projects and preserving existing settings.
- **AND** explain that opting in to access alone does not enable PR publication.

#### Scenario: G8 Configure PR review

- **WHEN** the user separately chooses to configure GitHub review
- **THEN** before enabling it, ask for the destination and optional development branch and explain that future implementation grants cover verified feature pushes and ready PRs unless restricted, while promotion and merge require separate authority.

#### Scenario: G9 Connector selected

- **WHEN** the user opts into the connector with no existing connection and the host flow is available
- **THEN** offer the host connection flow without initiating CLI login.

#### Scenario: G10 Existing connection

- **WHEN** the host already reports GitHub connected at the interactive choice
- **THEN** offer to use the connection without requiring reconnection.

#### Scenario: G11 CLI selected

- **WHEN** the user selects GitHub CLI
- **THEN** check authentication status without displaying secrets or initiating login.

#### Scenario: G12 Connection cancelled

- **WHEN** the user cancels the connection
- **THEN** allow local setup to continue without attempting another tool automatically.

#### Scenario: G13 Host flow unavailable

- **WHEN** a selected connector cannot be connected through the host flow
- **THEN** explain how to connect through Codex Plugins and offer CLI or local setup.

#### Scenario: G14 Repository lookup

- **WHEN** setup verifies opted-in access for a confirmed GitHub target
- **THEN** use a read-only lookup against only that repository.

#### Scenario: G18 Declined PR review

- **WHEN** the user declines configuring PR review after choosing access
- **THEN** preserve existing policy without enabling GitHub review.

#### Scenario: G19 No confirmed target

- **WHEN** interactive setup has no confirmed GitHub repository
- **THEN** omit repository lookups and repository review configuration.

#### Scenario: G20 Selected access unavailable

- **WHEN** the selected account cannot be used
- **THEN** offer another access choice or local setup without automatic login.

### Requirement: GitHub tools and distribution

The workflow SHALL respect the selected tool, prefer the connector for PRs, reviews and CI when no preference overrides it, and use local Git for worktrees, commits and authorised pushes. Connection alone SHALL NOT authorise publication or issue management.

#### Scenario: G6 Missing connector capability

- **WHEN** the connector lacks an operation such as watching checks and authorised CLI access matches the account and repository
- **THEN** use the authenticated CLI for that operation within the existing grant.

#### Scenario: G21 Unverified fallback

- **WHEN** a fallback lacks verified authority, availability or matching account and repository
- **THEN** hold the operation and report what is missing.

#### Scenario: G15 Denied access

- **WHEN** the selected tool reports access denied
- **THEN** hold the remote operation without bypassing the denial through another tool.

#### Scenario: G16 Uncertain write

- **WHEN** the result of a GitHub write is unknown
- **THEN** reconcile the remote state before retrying and never repeat the uncertain write through a second tool.

#### Scenario: G7 Installation guidance

- **WHEN** a user follows the installation guide
- **THEN** it distinguishes GitHub installation and refresh outside the checkout from isolated testing with a disposable CODEX_HOME, and explains version verification and restarting the session.
