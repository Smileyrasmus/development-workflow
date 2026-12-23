# development-lifecycle Specification

## Purpose

Guide work from investigation and human specification approval through planning, implementation and verification.

## Requirements

### Requirement: Bounded investigation

The agent SHALL investigate selected work at quick, standard or deep depth based on uncertainty. It SHALL identify the question, evidence needed and stopping condition, and obtain authority before expensive experiments. A report SHALL cover current behavior, alternatives, recommendation, confidence and remaining human decisions.

#### Scenario: An idea duplicates existing functionality

- **WHEN** An idea duplicates existing functionality
- **THEN** the report explains how to use it and recommends stopping without starting implementation.

### Requirement: Collaborative approval

The workflow SHALL distinguish goals, constraints, assumptions, proposed solutions, non-goals and observable criteria. It SHALL explain consequential trade-offs in user terms, challenge mistaken premises and record explicit human approval against a revision in a durable decision, never from a board move alone, before treating a new spec as approved.

#### Scenario: A fixed training limit lacks justification

- **WHEN** a proposal uses 30,000 training iterations to avoid wasted computation without explaining why the same count suits every input
- **THEN** the agent compares fixed, derived, adaptive and unnecessary limits and proposes a bounded feasibility test if evidence is missing.

#### Scenario: A card was moved without approval

- **WHEN** a task is marked Spec approved but no explicit approval matches its current requirements
- **THEN** flag the mismatch and withhold autonomous planning until the missing decision is resolved.

### Requirement: Outcome-based decomposition

A spec SHALL support one or more ordered plans. Split by independently verifiable outcome, dependencies, risk and recovery boundaries. Separate human deliverables MAY reference shared design. Only split provider tasks when separate acceptance is useful and authorised.

#### Scenario: Three technical steps deliver one import capability

- **WHEN** three independently verifiable steps with separate recovery boundaries deliver one import capability accepted as a whole
- **THEN** one task references three plans with dependencies and a final end-to-end check.

### Requirement: Ready means executable

Planning SHALL map criteria to work, dependencies, validation, affected specialist rules and rollback where relevant. Before entering Ready to implement verify all required plans for that deliverable. Recheck relevant inputs before execution, adapt minor drift, replan substantive technical changes and reopen invalidated intent.

#### Scenario: An earlier feature changes a function signature

- **WHEN** an earlier feature changes a function signature and a minor adaptation preserves the approved intent and plan
- **THEN** adapt and retest within the approved intent without another product approval.

### Requirement: Durable knowledge

The workflow SHALL preserve accepted decisions and reusable evidence in versioned docs. For OpenSpec PRs, reconcile approved deltas on the isolated candidate before final PR verification. Only authorised integration updates the destination. The workflow SHALL NOT infer acceptance from artifact status or archive unapproved drafts.

#### Scenario: Two changes alter the same requirement

- **WHEN** Two changes alter the same requirement
- **THEN** resolve semantic conflicts on the candidate and verify the combined result before updating the destination through authorised integration.

### Requirement: Opportunistic cleanup

In every task source, including conversation alone, the agent SHALL limit opportunistic changes to directly related, low-risk work covered by the current validation. Defer work needing separate investigation, planning or tests unless required for the outcome.

#### Scenario: A nearby improvement fits the current fix

- **WHEN** a developer requests a validation fix and a confusing local variable can be renamed within the same tested code
- **THEN** the agent may rename it without creating a separate task or broadening the work.

### Requirement: Deferred maintenance

The workflow SHALL group small deferred observations by technical area in shared repository-local notes, deduplicate coherent suggestions before authorised backlog writes and never autonomously promote them to active work. Surface serious defects promptly.

#### Scenario: No task provider is connected

- **WHEN** no task provider is connected and an import fix reveals three unrelated opportunities to consolidate export formatting
- **THEN** keep one local export-maintenance note, continue the import fix and leave the export code unchanged.

#### Scenario: A serious defect appears

- **WHEN** a formatting change exposes a reproducible loss of saved records
- **THEN** promptly report the risk and affected operation instead of burying it in a maintenance note.

### Requirement: Test behavior before implementing it

For each new executable behavior or defect correction, including findings from human or agent review, the implementer SHALL run a focused test before the change, observe failure for the intended reason and run the same test to green. Refactor while green and run applicable regression checks. Keep concise evidence per cycle in the existing checkpoint.

#### Scenario: An unrelated failure

- **WHEN** the test stops because setup is broken
- **THEN** repair the fixture and reproduce the intended failure before implementing.

#### Scenario: An unexpected pass

- **WHEN** a proposed regression test passes before the change
- **THEN** reassess the test and the need for the change. Do not implement a fix without reproducing the intended failure.

#### Scenario: A reviewer discovers a defect

- **WHEN** review uncovers a case missed by the original tests
- **THEN** add a regression test that reproduces the defect and record its failure and subsequent pass.

### Requirement: Proportionate alternatives

A plan SHALL justify alternatives by criterion. Separate executable behavior from any visual, experimental, documentation or behavior-preserving work. Preserve stricter project gates.

#### Scenario: Refactoring preserves behavior

- **WHEN** a refactor changes no observable behavior
- **THEN** establish a passing baseline and repeat the checks after refactoring.

#### Scenario: A visual change

- **WHEN** layout changes without new behavior
- **THEN** inspect representative rendered output and automate checks where meaningful.

#### Scenario: An exploratory algorithm

- **WHEN** an experiment evaluates an algorithm
- **THEN** define the metric and success condition before measuring against a baseline without inventing thresholds.

#### Scenario: A documentation edit

- **WHEN** only documentation changes
- **THEN** run applicable validation and record its result.

### Requirement: Check the human decision before proceeding

Before implementation planning, readiness, start or resume, the workflow SHALL verify a reviewed draft and durable explicit human approval identifying the outcome, exact revision and decision source. This includes direct requests, delegation, queues and plugin development. A digest, task status, grant or existing code alone SHALL NOT establish approval.

#### Scenario: S1 Agreement on an idea

- **WHEN** a human says “go ahead” after discussing an idea without a specification
- **THEN** investigate as needed, draft and review the full specification and present it for approval. Stop before implementation planning, implementation tests or product edits.

#### Scenario: S2 Ambiguous response

- **WHEN** a response leaves unclear which presented specification or revision the human approves
- **THEN** request clarification and leave uncertain items unapproved.

#### Scenario: S3 Specific approval

- **WHEN** the human explicitly approves an unambiguously identified, reviewed specification presented in full
- **THEN** record the decision against that revision and proceed only to steps permitted by the active grant and remaining gates. Approval alone does not establish readiness, acceptance or merge authority.

#### Scenario: S4 Stale or unsupported approval

- **WHEN** the current specification lacks a verifiable matching human decision, even on resume
- **THEN** hold planning and implementation until the current reviewed revision has explicit approval. Preserve earlier decisions as history.

#### Scenario: S5 Existing unapproved work

- **WHEN** existing implementation is discovered without verifiable approval of the current specification
- **THEN** preserve it as an unapproved draft, reconstruct the intended behavior for review and disclose the sequence. Never backdate approval or claim skipped verification.

#### Scenario: S6 Existing valid approval

- **WHEN** the recorded human decision covers the unchanged current specification and requested scope
- **THEN** reuse that approval prospectively without asking again, preserve the chronology of any earlier work and continue from the earliest unmet readiness or authority check.
