## ADDED Requirements

### Requirement: Isolation

The workflow SHALL start independent work from the accepted baseline, explicitly record dependent branches and allow multiple plans or branches per deliverable. It SHALL avoid basing new work on disposable review merges.

#### Scenario: Two independent features await review

- **WHEN** Two independent features await review
- **THEN** each remains independently integrable even if one is withdrawn.

### Requirement: Integrated review candidate

The workflow SHALL assemble authorised local review candidates from retained branches, record the included revisions and test their interactions.

#### Scenario: An editor and forecasts both use a scheduling engine

- **WHEN** all three features are selected for combined review
- **THEN** record their revisions and verify that editing a schedule updates the forecast.

### Requirement: Correct reported behavior

The agent SHALL reproduce the symptom against the reviewed candidate, trace the responsible changes, correct the affected code and retest dependents. A defect report alone does not authorise feature removal.

#### Scenario: Editing a recurring payment changes past transactions

- **GIVEN** previously generated payments must keep their original amount and future forecasts must use the new amount
- **WHEN** the user changes a monthly payment from 50 to 60 and reports that last month's recorded payment now shows 60
- **THEN** reproduce the defect and verify after correction that last month's payment remains 50 and next month's forecast uses 60
- **AND** keep the combined review available without asking the user to identify a branch.

### Requirement: Feature withdrawal

Explicit cancellation SHALL trigger dependency analysis before removal. Preserve unrelated work and avoid shared-history rewrites.

#### Scenario: A prerequisite is withdrawn

- **GIVEN** a reminder editor depends on a scheduling engine and dark mode is independent
- **WHEN** the user withdraws the engine from review
- **THEN** park or adapt the editor, preserve both branches and rebuild the candidate with dark mode intact.

### Requirement: Selective commit consolidation

Before integration the workflow SHALL assess whether review corrections belong in an earlier commit. Prefer targeted fixups and autosquash on private branches without dependents. Preserve independent changes, their rationale and the tested result. Skip unnecessary rewriting.

#### Scenario: Several corrections complete a single change

- **GIVEN** a private branch contains a schema change, two fixes for that schema and an independent editor change
- **WHEN** no other work depends on those commits and the fixes consolidate cleanly
- **THEN** fold both fixes into the schema commit, retain the editor commit separately and verify that the final file tree is unchanged.

#### Scenario: Another deliverable depends on the reviewed commits

- **WHEN** a correction affects a commit already shared or used as another branch's base
- **THEN** preserve that history and commit the correction separately.

### Requirement: Integration authority

The agent SHALL request explicit confirmation for the destination and change set before permanent integration. Verify prerequisites, reviewed content and final checks. Never infer merge, publication or deployment authority from a checkbox.

#### Scenario: An accepted change has an unapproved prerequisite

- **WHEN** the user accepts an editor but its required scheduling engine still awaits approval
- **THEN** retain the editor branch and explain the dependency before integration.

#### Scenario: A tested candidate has no merge approval

- **WHEN** a candidate has passed all checks but the user has not authorised permanent integration
- **THEN** identify the destination and included changes and wait for confirmation before merging.

### Requirement: Safe cleanup

After authorised integration and acceptance, verify retained history or verified equivalent changes, clean tracked and untracked state, valuable ignored files, retained evidence, ownership and dependent worktrees before removing only eligible temporary worktrees and refs. The workflow SHALL stop cleanup when uncertain.

#### Scenario: A temporary worktree contains unrecorded evidence

- **WHEN** A temporary worktree contains unrecorded evidence
- **THEN** preserve the worktree and report the exact outstanding item.
