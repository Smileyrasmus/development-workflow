## ADDED Requirements

### Requirement: Explicit scope

The agent SHALL limit ordinary assignments to selected work. For a general autonomous grant default to interrupted work, actionable review findings, ready implementation, approved spec preparation, then selected investigations. Honour narrower policies and stop when exhausted. Never pull unsectioned ideas or approve specs.

#### Scenario: A run authorises only implementation

- **WHEN** A run authorises only implementation
- **THEN** stop after eligible ready work even when investigation candidates remain.

### Requirement: Selection

Respect provider order and hard dependencies. Prefer independent work among similarly ranked choices when an unaccepted dependency is risky. The workflow SHALL permit stable dependent work when eligible, park genuine blockers with reasons, and continue unrelated authorised work. Default to one active agent, with independent review performed sequentially.

#### Scenario: The first task requires human input

- **WHEN** The first task requires human input
- **THEN** report the missing decision and advance to the next eligible assignment.

### Requirement: Proportionate recovery

Short work MAY rely on Git and conversation. Normal autonomous work SHALL checkpoint meaningful milestones, blockers, handoffs and imminent limits with scope, refs, evidence, decisions and next action. Extended jobs require exact identities, ownership, safe stop instructions and receipts.

#### Scenario: A checkpoint refers to a disappeared process

- **WHEN** A checkpoint refers to a disappeared process
- **THEN** verify outputs and current ownership before resuming or retrying any expensive operation.

### Requirement: Waiting and limits

Wait on a terminal event where possible. The workflow SHALL avoid timestamp-only refreshes and repeated model-driven polling, respect live limits and human pauses, and distinguish saving a checkpoint from scheduling a wake. Never infer reset spending or shutdown permission.

#### Scenario: A natural reset is pending

- **WHEN** A natural reset is pending
- **THEN** preserve context and arrange only an authorised, verifiable follow-up without busy polling.

### Requirement: Complete an authorised specification queue

A grant covering all approved specifications SHALL include creating and reviewing missing implementation plans, executing them and verifying results. The agent SHALL bind the selected outcomes and approval revisions, state the scope at the start, and reselect work after every transition. Only an explicit narrower grant limits work to existing plans. Do not silently include new ideas.

#### Scenario: An approved specification has no plan

- **GIVEN** two approved outcomes in scope and only the first has a ready plan
- **WHEN** the first reaches human review
- **THEN** prepare and validate the second plan, implement it and advance it through technical review without requesting a new routine approval.

#### Scenario: The user limits work to named existing plans

- **WHEN** the grant names only the existing plan and a different approved outcome has no plan
- **THEN** leave the unselected outcome untouched and report the scope boundary.

#### Scenario: A prerequisite is blocked

- **WHEN** an in-scope specification has an unresolved product question and another independent outcome is approved
- **THEN** park the question, progress the independent outcome and report unfinished scope separately from finished work.
