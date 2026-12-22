## ADDED Requirements

### Requirement: One workflow owner

The plugin SHALL coordinate lifecycle transitions and use compatible Superpowers practices for brainstorming, planning, debugging, test-driven development, review and verification. It SHALL avoid invoking procedures that impose duplicate documents, redundant approvals or unauthorized cleanup.

#### Scenario: A planning skill would require a second design document

- **WHEN** A planning skill would require a second design document
- **THEN** the workflow keeps one canonical document and uses a compatible procedure or explains which step is unavailable.

### Requirement: Progressive loading

Each entry point SHALL load only relevant policy and repository context. Ordinary local tasks SHALL run with the selected local toolchain even when external task providers and scheduling integrations are unavailable.

#### Scenario: A developer investigates one Markdown task offline

- **WHEN** A developer investigates one Markdown task offline
- **THEN** the investigation can run without loading release, scheduling or Todoist instructions.

### Requirement: Portable configuration

The plugin SHALL separate defaults, repository policy and local machine settings. It SHALL preserve explicit restrictions, expose conflicts and keep credentials, real account IDs, raw usage and personal paths out of published artifacts.

#### Scenario: A second developer installs the same release

- **WHEN** A second developer installs the same release
- **THEN** their provider, permissions and storage are discovered independently and no original account is selected.

### Requirement: Upgrade compatibility

The plugin SHALL report tested versions and provide a smoke check for changed upstream behavior before relying on it for automated transitions.

#### Scenario: An upstream skill changes its finishing procedure

- **WHEN** An upstream skill changes its finishing procedure
- **THEN** a compatibility failure disables that procedure without granting merge or cleanup authority.

### Requirement: Delegate model selection

For authorised subagents the coordinator SHALL consult current compatible Superpowers guidance and live host capabilities at dispatch. Set model and reasoning effort explicitly wherever supported. Honour binding repository requirements within host permissions. Keep model names, rankings, prices and escalation tables out of shared policy. Never switch the coordinator or widen authority.

#### Scenario: An available model changes

- **WHEN** the current guidance leads to a selection the host no longer offers
- **THEN** refresh the available options and reselect within constraints before dispatch. Do not silently inherit defaults or substitute an unverified model.

#### Scenario: A companion or control is unavailable

- **WHEN** guidance is missing or incompatible, or the host lacks a selection control
- **THEN** disclose the limitation and use supported controls within the grant when all binding requirements can still be met. Otherwise park the affected assignment.

### Requirement: Measure actual delegated work

The existing usage accounting SHALL associate model and effort with observed child responses where supported. Report missing values as unallocated. Never substitute planned settings or parent usage for missing child evidence.

#### Scenario: A child runs with different settings

- **WHEN** a host reports a different model and omits the child's effort
- **THEN** report that observed model and unallocated effort, and preserve the measured totals.
