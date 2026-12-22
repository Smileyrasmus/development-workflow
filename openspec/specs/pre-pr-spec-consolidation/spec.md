# pre-pr-spec-consolidation Specification

## Purpose

Keep OpenSpec requirements, decisions and tested behavior together on each branch through feature and promotion pull requests.

## Requirements

### Requirement: SC1 Select approved changes and establish the baseline

Before preparing an OpenSpec PR, the workflow SHALL identify the selected outcome, its approved requirement revisions, included prerequisites, destination and affected capabilities. It SHALL preserve unrelated changes and SHALL NOT infer approval from a folder, a task checkbox or a successful validation.

#### Scenario: An approved change sits beside unfinished work

- **WHEN** a feature is ready for consolidation and the repository contains other proposals
- **THEN** select only its explicitly included, approved changes in dependency order
- **AND** leave all unrelated proposals and specifications unchanged.

#### Scenario: A requirement changed after approval

- **WHEN** the current requirements do not match the recorded approval
- **THEN** stop before applying the delta or publishing the PR and return the revised requirements to local review.

#### Scenario: An existing capability lacks a reliable baseline

- **WHEN** historical proposals describe the affected behavior but the destination has no accepted specification for it
- **THEN** report the missing baseline and defer that capability to the separate reconciliation process
- **AND** allow independent new capabilities to proceed without bulk adoption of historical changes.

### Requirement: SC2 Prepare a reviewable and recoverable result

The workflow SHALL use a tested, versioned script to preview and prepare the selected changes on an isolated candidate before final PR verification. It SHALL preserve unaffected content, support safe retries and prevent partial results from reaching review.

#### Scenario: Preview the selected change

- **WHEN** the workflow previews a selected change
- **THEN** report the source and destination revisions, affected requirements, planned file operations, conflicts and intended archive location without modifying tracked files.

#### Scenario: The workflow applies a preview

- **WHEN** the workflow is ready to apply a preview
- **THEN** compare the current inputs with the preview and apply it only if they match.

#### Scenario: Inputs change after preview

- **WHEN** the pre-application check finds that current inputs differ from the preview
- **THEN** rebuild the preview before applying any changes.

#### Scenario: Preparation is interrupted

- **WHEN** preparation fails partway through
- **THEN** recover or discard only workflow-owned temporary output, preserve user edits and verify the actual state before retrying.

#### Scenario: Consolidation is repeated

- **WHEN** a retry finds that the existing result already matches the approved change
- **THEN** leave the requirements, archive and commit history unchanged.

### Requirement: SC3 Keep current requirements and decision history together

The workflow SHALL apply approved additions, modifications, renames and removals to the appropriate canonical files under `openspec/specs/`. It SHALL preserve the selected change under `openspec/changes/archive/` with its approved requirements, rationale and associated artifacts. It SHALL NOT rewrite previously integrated archives.

#### Scenario: A change affects more than one capability

- **WHEN** an approved feature adds a capability and changes a rule in another
- **THEN** include both resulting specifications, the implementation and one complete archive of each selected change in the same PR
- **AND** preserve unaffected requirements and scenarios, remove the selected active copies and verify the archived requirements still match their approvals.

#### Scenario: A correction restores specified behavior

- **WHEN** a correction restores behavior already required by the specification
- **THEN** record the applicable requirement and regression evidence without creating a new specification delta.

#### Scenario: An adjustment changes intended behavior

- **WHEN** an adjustment changes what the system is expected to do
- **THEN** revise the active change or create a focused delta for an integrated capability
- **AND** obtain fresh human approval of the revised requirements before implementation.

#### Scenario: A delta cannot be applied unambiguously

- **WHEN** a removal has no source, a rename has multiple possible sources or an archive path contains different content
- **THEN** stop with the affected paths and requirements and preserve existing content for reconciliation.

### Requirement: SC4 Verify consistency before publication

The workflow SHALL withhold PR creation or update until the consolidated candidate passes strict OpenSpec validation, applicable project checks and independent review of the affected implementation, specifications and history. Verification SHALL bind the reviewed source head, destination tip and combined tree.

#### Scenario: A clean merge hides contradictory requirements

- **WHEN** two changes merge textually but prescribe incompatible behavior
- **THEN** report the conflicting requirements and their consequences, withhold publication and resolve the conflict before repeating affected checks.

#### Scenario: Resolving a conflict changes approved intent

- **WHEN** the proposed resolution changes an approved requirement
- **THEN** obtain a human decision and fresh approval of the revised requirements before proceeding.

#### Scenario: A verified candidate reaches human review

- **WHEN** verification succeeds and the existing implementation grant covers the handoff
- **THEN** open or update the ready-for-review PR with the code and consolidated files together
- **AND** link to the resulting canonical specifications and preserved change history at the tested commit, including a summary of requirement changes and verification results.

#### Scenario: A branch moves after verification

- **WHEN** the head or destination differs from the verified inputs before publication or integration
- **THEN** invalidate stale evidence, recompute the affected result against the current destination and repeat the necessary checks before proceeding.

#### Scenario: A correction is ready for an existing PR

- **WHEN** a correction passes verification for an open PR
- **THEN** update that PR without duplicating its archive.

### Requirement: SC5 Keep specifications aligned at every integration boundary

Each destination SHALL receive the specification changes through the same merge as the corresponding implementation. The workflow SHALL verify the resulting destination tree without requiring a second write. Existing human acceptance and integration permissions SHALL remain separate.

#### Scenario: A feature PR remains unmerged

- **WHEN** a feature PR is open, rejected or closed without merging
- **THEN** leave the destination code, canonical specifications and archive untouched.

#### Scenario: An authorised feature merge succeeds

- **WHEN** the feature PR merges into development or main
- **THEN** verify the code, canonical specifications and archive on the actual destination and report discrepancies without silently repairing them.

#### Scenario: Development is promoted to production

- **WHEN** a separate promotion PR is prepared
- **THEN** verify the entire proposed production result against the current production tip, including requirements and archive changes already present on development
- **AND** carry those changes forward without reapplying their deltas or rearchiving them. Production retains its previous specifications until that PR merges.
