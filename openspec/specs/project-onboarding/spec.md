# project-onboarding Specification

## Purpose

Help developers adopt the workflow with compatible tools, explicit permission for setup changes and safe storage across worktrees.

## Requirements

### Requirement: Tool detection

Setup SHALL check the host, Git worktree capability, available engineering skills, repository conventions and selected integrations. For OpenSpec check Node >=22.20.0, the repository package manager and the locked CLI. Probe node:sqlite with an in-memory query for accounting. Use the built-in SQLite module and local CLI without requiring additional runtimes or database services.

#### Scenario: A supported Node LTS provides SQLite

- **WHEN** A supported Node LTS provides SQLite
- **THEN** skip separate database installation and report the successful probe.

#### Scenario: Accounting is available

- **WHEN** onboarding confirms that the SQLite probe succeeds
- **THEN** explain automatic local recording for managed runs, the storage location, how to disable it and the exclusion of ordinary chat.

### Requirement: Assisted installation

Target Windows for first-release assisted installation and provide diagnostics and manual instructions elsewhere. Setup SHALL show missing tools, purpose, scope and exact proposed actions. Apply only authorised installs via a supported package manager, prefer project-local pinned dependencies, verify versions and smoke tests, and preserve existing configuration. Never bypass network controls. Report manual steps if necessary.

#### Scenario: Node is unavailable and installation is declined

- **WHEN** Node is unavailable and installation is declined
- **THEN** offer Markdown without collection, report disabled capabilities and avoid changing the machine.

### Requirement: Repository adoption

Inspect architecture and test commands, propose DoD, specialist roles, provider ordering, integration destination, existing docs mapping and compatibility checks. The workflow SHALL preview writes, respect established projects and avoid duplicate artifacts, configuration and tasks on repeated setup.

#### Scenario: An existing repository uses release-managed develop

- **WHEN** an existing repository designates develop as the workflow destination and reserves promotion to main for its release process
- **THEN** configure that destination and leave promotion to main outside the workflow.

### Requirement: Storage boundaries

Setup SHALL validate writable locations for OS scratch, ignored worktree evidence, shared repository state via the Git common directory and persistent user analytics in local app data or the platform equivalent. Allow machine overrides, preserve useful evidence and exclude local secrets from commits.

#### Scenario: One linked worktree is deleted

- **WHEN** One linked worktree is deleted
- **THEN** surviving worktrees retain shared repository state and the user retains historical usage.

### Requirement: Provider extensions

Setup SHALL explain how to add a provider using the common operations, including ordering, fallback behavior, reliable identity and safe retries. Unsupported writes SHALL be surfaced rather than simulated.

#### Scenario: A provider can list but cannot update tasks

- **WHEN** A provider can list but cannot update tasks
- **THEN** offer read-only operation and clearly identify pending updates.

### Requirement: Package manager selection

Setup SHALL prefer pnpm for new projects, preserve existing npm projects and decline automatic installation for conflicting or unsupported managers.

#### Scenario: Repository uses pnpm

- **WHEN** a pnpm lockfile identifies the project
- **THEN** check the direct locked OpenSpec version.

#### Scenario: Authorised pnpm restoration

- **WHEN** Windows setup has Node and pnpm available, OpenSpec is selected and declared with a matching lockfile, the local CLI is missing and the user authorises the proposed restoration
- **THEN** run `pnpm install --frozen-lockfile --ignore-scripts` in the project without changing the lockfile.

#### Scenario: Multiple lockfiles

- **WHEN** npm and pnpm locks coexist
- **THEN** propose no dependency changes until the conflict is resolved.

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
