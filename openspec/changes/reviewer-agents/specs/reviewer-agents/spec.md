## ADDED Requirements

### Requirement: RA1 Select the reviewer for the current phase

The workflow SHALL ship distinct, versioned specification, plan and implementation reviewer definitions with the marketplace plugin. Each SHALL define its inputs, responsibilities, limits, checks and output. Dispatch SHALL preserve the existing risk, independence and specialist rules.

#### Scenario: An independent plan review is required

- **WHEN** a plan reaches its review point
- **THEN** dispatch the plan reviewer with the approved specification, plan revision, constraints and evidence
- **AND** avoid repeating reviews whose required coverage remains current.

#### Scenario: A required reviewer is unavailable

- **WHEN** no independent reviewer can perform the required role
- **THEN** report the missing coverage and withhold technical approval without substituting a self-check.

### Requirement: RA2 Review the specification scenario by scenario

The specification reviewer SHALL check each scenario for a coherent trigger, observable results, standalone context and coverage of consequential alternatives. It SHALL compare the proposal with existing requirements and decisions, identify contradictions, omissions and unnecessary complexity, and distinguish blockers from preferences.

#### Scenario: An alternative trigger is hidden in a consequence

- **WHEN** a scenario starts with restoring specified behavior and an AND clause switches to changing intended behavior
- **THEN** withhold approval, cite the conflicting lines and explain why one execution cannot exercise both branches
- **AND** require independent scenarios for the correction and the change in intent.

#### Scenario: Several consequences share a trigger

- **WHEN** an export completes and both its file name and record count must be shown
- **THEN** accept both checks in one scenario without requiring a split.

#### Scenario: A new requirement contradicts an existing guarantee

- **WHEN** the proposed behavior violates a documented guarantee without an agreed replacement
- **THEN** cite both requirements and return the unresolved product decision for clarification.

### Requirement: RA3 Review the plan against approved behavior

The plan reviewer SHALL trace every approved criterion to actionable steps and verification. It SHALL evaluate dependencies, recovery, scope, current inputs and feasibility. It SHALL distinguish a defective plan from a missing product decision.

#### Scenario: A listed criterion has no meaningful check

- **WHEN** a plan lists a recovery criterion but tests only successful execution
- **THEN** identify the missing failure path and return the plan for correction before implementation.

#### Scenario: A plan silently changes an approved decision

- **WHEN** a step replaces a required human decision with automatic approval
- **THEN** block that step and require alignment with the approved specification.

### Requirement: RA4 Review the tested implementation

The implementation reviewer SHALL compare the actual change and its tests against the approved requirements and plan. It SHALL assess correctness, regressions, integration, scope and maintainability and verify the applicable validation evidence for every criterion.

#### Scenario: A passing suite masks a weakened assertion

- **WHEN** a test passes because it no longer verifies the required behavior
- **THEN** reopen implementation and identify the assertion and missing regression evidence.

#### Scenario: Valid evidence supports a documentation change

- **WHEN** a reviewed plan classifies a documentation-only criterion correctly and supplies its required checks
- **THEN** evaluate those results without inventing a failing executable test.

### Requirement: RA5 Automate repeatable validation

Each role SHALL use versioned, tested validation scripts with short documented invocations and structured input and output. Scripts SHALL report the phase, revision, check, location and finding. The reviewer SHALL evaluate meaning and explain the disposition of each warning.

#### Scenario: A structural check flags a possible branch

- **WHEN** a live scenario contains an AND clause beginning with “if” or “otherwise”
- **THEN** flag its location for review without automatically rejecting the wording.

#### Scenario: The scanner misses a semantic conflict

- **WHEN** no keyword matches but an outcome introduces a different trigger
- **THEN** the reviewer must still identify the conflict and withhold approval.

#### Scenario: A mandatory check cannot run

- **WHEN** a required script fails or produces unreadable results
- **THEN** report the failed check and block approval until valid evidence is available.

### Requirement: RA6 Require evidence for each review decision

The review gate SHALL verify the phase, reviewer identity, definition version, exact artifact revision, required coverage and supporting evidence. Specification receipts SHALL account for each scenario. Plan and implementation receipts SHALL account for each criterion. A technical verdict SHALL NOT grant human approval.

#### Scenario: A reviewer lists all criteria but misses a scenario

- **WHEN** a specification receipt omits an inventoried scenario
- **THEN** report the missing scenario and withhold approval even if all criterion IDs appear in the receipt.

#### Scenario: Corrections change the reviewed artifact

- **WHEN** the author submits a revised artifact
- **THEN** recheck affected findings and dependencies against the new revision and preserve the original decision history.

### Requirement: RA7 Exercise the reviewers with regression cases

The workflow SHALL maintain positive and negative fixtures for each role, including the original user-reported case RA-S01 and its correction. It SHALL distinguish deterministic validation tests from actual reviewer evaluations.

#### Scenario: A reviewer approves the original mixed scenario

- **WHEN** the specification reviewer approves the unmodified RA-S01 input without identifying the hidden alternative
- **THEN** fail that reviewer evaluation even if OpenSpec validation and the script tests pass.

#### Scenario: A reviewer overcorrects valid examples

- **WHEN** a reviewer rejects the corrected RA-S01 structure or RA-S03 solely because it contains AND
- **THEN** fail the evaluation and report the false positive.

#### Scenario: A live evaluation is unavailable

- **WHEN** only deterministic checks can be run
- **THEN** report the live evaluation as unrun and make no claim that the reviewer passed it.
