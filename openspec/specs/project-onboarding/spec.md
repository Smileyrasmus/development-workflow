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
