## ADDED Requirements

### Requirement: Review coverage

Every meaningful executable behavior change SHALL receive independent review. An independent specialist MAY cover general correctness, maintainability, regressions and tests. Add general or integration review only for remaining coverage or repository requirements. Use serial review by default.

#### Scenario: A domain reviewer covers algorithm accuracy alone

- **WHEN** A domain reviewer covers algorithm accuracy alone
- **THEN** assign the uncovered general checks independently before advancing to Human review.

### Requirement: Proportionate gates

The workflow SHALL challenge assumptions for all specs, independently review complex, unfamiliar, experimental or consequential specs before approval, and check plans before readiness. Require independent plan scrutiny for high risk. Prefer deterministic tests when sufficient for a check.

#### Scenario: An isolated documentation typo is corrected

- **WHEN** An isolated documentation typo is corrected
- **THEN** run relevant checks without manufacturing a formal spec or unnecessary reviewer.

### Requirement: Evidence and verdicts

Reviews SHALL identify scope, revision, affected criteria, evidence and material consequences. Use APPROVE, APPROVE_WITH_ADVISORY, REOPEN_IMPLEMENTATION, REOPEN_PLAN, REOPEN_SPEC or BLOCKED. Route product decisions to the human. Preserve unaffected evidence and revalidate impacted dependencies.

#### Scenario: Tests pass but an assumption about data loss is false

- **WHEN** Tests pass but an assumption about data loss is false
- **THEN** stop the affected change and resolve the product risk before relying on those tests.

### Requirement: Internal specification review before handoff

The workflow SHALL review every draft internally. Use independent review where risk requires it, including verification. Otherwise self-check. Track blockers by criterion and revision. Fix routine findings and repeat targeted review until all blockers are verified closed and required checks pass on the current text. Recheck any affected assumptions before presenting the finished spec for approval.

#### Scenario: Verification uncovers another gap

- **GIVEN** a reviewer requested cancellation coverage and the revision omits how dependent features are protected
- **WHEN** targeted verification identifies that omission
- **THEN** correct it and recheck the affected scenarios internally before presenting the reconciled spec once for human approval.

#### Scenario: A late edit invalidates reviewed evidence

- **WHEN** a draft changes the default collection scope after privacy review
- **THEN** reopen the affected privacy checks and keep unrelated evidence valid until the new scope has passed review.

### Requirement: Bounded escalation

After two failed corrections of the same blocker, the agent SHALL reassess assumptions, evidence and criteria. Retry only with a different approach or new evidence. If stuck or out of budget, park the item with evidence and continue eligible work. Exhaustion never implies approval. Ask only for necessary human decisions, authority or intervention, separately from final approval.

#### Scenario: A reviewer repeats an unresolved objection

- **WHEN** two attempts fail on the same blocker and there is no new evidence or viable alternative
- **THEN** record the unresolved blocker, stop identical retries and withhold the draft from approval.

#### Scenario: A product decision is indispensable

- **WHEN** a retention requirement conflicts with a deletion guarantee and investigation cannot determine which should take precedence
- **THEN** ask only for that trade-off with consequences and a recommendation, then revise and verify before seeking final approval.

### Requirement: Bounded disagreement

After two failed implementation corrections to the same finding, reassess evidence, design and stopping criteria. The reviewer SHALL distinguish preferences from blockers and never waive a mandatory failure by timeout.

#### Scenario: A reviewer prefers another equally acceptable default

- **WHEN** A reviewer prefers another equally acceptable default
- **THEN** record an advisory and progress unless evidence shows a violated requirement.

### Requirement: Independent means separate

The implementer SHALL NOT certify its own work as independent. If a necessary reviewer or environment is unavailable, retain evidence, mark the unmet check and park the task.

#### Scenario: An independent reviewer cannot run

- **WHEN** An independent reviewer cannot run
- **THEN** the task remains short of technical approval and another eligible task may proceed.

### Requirement: Standalone scenario coverage

During specification review the reviewer SHALL check that each independently variable decision has a concrete expected result. State necessary facts locally or link stable definitions. Split unrelated decisions and cover consequential alternatives. Do not rely on chat history or file validation as proof of coverage.

#### Scenario: One example cannot exercise both decisions

- **WHEN** a requirement combines feature cancellation and commit consolidation but only demonstrates cancellation
- **THEN** separate the decisions and add a concrete consolidation example before marking coverage complete.

### Requirement: Verify test evidence before human review

Code review SHALL require current validation evidence for every criterion. Where independent review applies, the reviewer SHALL check the observed failure, unchanged test intent, green result and regression coverage or validate the justified alternative. Use existing reviewers.

#### Scenario: Evidence is incomplete or stale

- **WHEN** an implementation passes its suite but lacks evidence of the intended failure for a changed behavior
- **THEN** hold it for verification and never invent a red result.

#### Scenario: A test was weakened

- **WHEN** the implementation passes only because an assertion was relaxed
- **THEN** reopen implementation and require a regression test demonstrating the original intent.

### Requirement: Review responsibilities survive model selection

The workflow SHALL determine independence, required specialist coverage and verification evidence before selecting a reviewer. Apply current compatible Superpowers guidance within those responsibilities. A repository requirement takes precedence over a general recommendation. A model selection alone confers no review credit.

#### Scenario: A specialist cannot be dispatched

- **WHEN** a required specialist's binding constraints cannot be met with available host capabilities
- **THEN** preserve that obligation, park the affected review and continue eligible work. A self-check or general-only receipt cannot replace it.

#### Scenario: A single reviewer covers both responsibilities

- **WHEN** one independent specialist meets the repository requirements and provides current evidence for both specialist and general coverage
- **THEN** accept that coverage without an extra reviewer regardless of whether optional usage metadata was available.
