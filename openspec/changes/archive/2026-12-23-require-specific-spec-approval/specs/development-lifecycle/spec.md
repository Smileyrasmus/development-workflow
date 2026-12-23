## ADDED Requirements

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
