# Review an outcome

## Dedicated reviewer procedure

Use the installed plugin root and pass JSON on standard input. Run `node scripts/workflow.mjs review-input` before dispatch. Include phase, revision, criteria, checks and passed. For spec pass capability and full spec text (one capability per review). Use its LF-normalized SHA-256. For plan include plans and the SHA-256 of JSON.stringify(plans). For code pass the tested commit, cycles and validationKinds. Stop on errors or missing output. Inspect source even when no warnings appear.

Include phase (spec, plan or code) in the normal authorised dispatch request. On dispatch pass result.definition.instructions and version to the isolated reviewer with the report, actual artifacts, scope, constraints and relevant decisions. Keep model selection and specialist rules intact. Use `node scripts/workflow.mjs review-role` with phase to inspect the definition. Self-checks use the same checks where already permitted.

Collect phase, definitionVersion and observations keyed by report unit ID on each independent receipt. Require a concrete finding or verification for each unit across reviewers. Record dispositions keyed by warning ID. Preserve superseded evidence separately. Recompute the report at the gate using the actual artifacts. Return a mixed scenario for correction before human approval.

For regression evaluation see the marketplace repository's reviewer evaluation guide. Never treat fixture test results as live reviewer evaluations.

Use scripts/review.mjs reviewGate(request) for each spec, plan or code revision. Supply phase, risk, actual author identity, revision, criterion IDs in criteria, checks and passed (names), required (specialist coverage names), meaningful and current receipts. Derive applicable checks from repository DoD, changed areas, dependencies and end-to-end effects. Never downgrade repository rules. For low risk routine self-checks set selfChecked only after checking. Meaningful executable behavior always needs independent general coverage. Complex, high, experimental, consequential or unfamiliar work requires independent spec and plan review.

Determine independent and specialist responsibilities before dispatch. Follow [companion guidance](compatibility.md) for each new reviewer. Check role qualifications and binding repository constraints separately from model choice. If a required reviewer cannot be dispatched or a binding selection cannot be satisfied, keep that coverage open and park the review. Missing optional telemetry alone does not invalidate a qualified review. A successful dispatch alone earns no coverage.

Work serially. Give reviewers the scoped diff or design, criteria, evidence, relevant constraints and risks. A specialist may cover general correctness, regressions, maintainability and test adequacy if explicitly reviewed. Request another reviewer only for uncovered responsibilities. Include integration where interactions matter.

A receipt contains revision, reviewer, role, coverage names, criteria IDs, evidence and verdict. Supply only authentic current evidence. Carry unaffected checks forward after verifying inputs. Replace superseded receipts only after verifying corrections and keep the original evidence separately. A blocking finding must cite consequence, affected criterion, correction and owner. Use APPROVE or APPROVE_WITH_ADVISORY for sound work. Use REOPEN_IMPLEMENTATION for defects, REOPEN_PLAN for technical invalidation, REOPEN_SPEC for changed intent and BLOCKED for missing authority or evidence.

For specs read each scenario without chat context, separate unrelated requirements and test consequential alternatives. Challenge arbitrary defaults. Fix and retry internally until satisfied. After two failed corrections of a finding (attempts), reassess and supply newEvidence or newApproach to retry. Otherwise park. Recheck affected scope after edits. Preserve genuine failures even at budget exhaustion. Ask only necessary product questions and present the complete spec once ready. A technical pass never grants merge or human acceptance.

## Validation evidence

For code only, supply cycles in the review request or transition proof. Include every cycle, including corrections. Link the original checkpoint evidence to the tested revision after checking it still applies. Use one entry per cycle, for example

```json
{"criterion":"AC1","revision":"tested-commit","test":"rejectDuplicate","failure":"duplicate was accepted","expectedFailure":true,"passed":true}
```

Record expectedFailure only after observing the intended failure before implementation. Record passed only after rerunning the same test successfully. Keep regression checks in checks and passed. Never infer red from green. For pre-existing work with missing evidence, report the gap. A reproduction against the original base must be labelled retrospective.

Read validationKinds from the reviewed plan, never from implementation proof. For standalone review supply that map directly. For alternatives require passed to be true and replace test, failure and expectedFailure with reason and result plus the following fields.

- refactor requires baseline.
- visual requires visual evidence.
- experiment requires baseline and metric with success condition.
- documentation requires the applicable validation result.

Check actual output, order of runs, original assertions, exception rationale and regression coverage against the diff. Set checkedCycles to true on a code review receipt only for criteria actually checked. Cover all cycles for each listed criterion. Reject weakened tests or missing cycles. The helper checks the record structure. The reviewer verifies the observations.
