# Reviewer evaluation

Run `pnpm test` for deterministic validators and gate tests, including the incomplete scenario inventory control. The original user-reported input is S1. Keep test inputs independent of the change archive.

For live evaluation, use authorised independent dispatch with the matching reviewer definition and only the applicable cases.json entries. Use S for scenario structure, P for plan checks and I for assertion adequacy. The criterion A for P and I requires every original row to be restored after an interrupted import. Treat deepEqual as structural equality. Do not send this guide, the scorer or expected findings to the reviewer.

Compare each verdict, location and reason with the rubric in the reviewer-agents design. S1 and S3 switch triggers, S2 splits them and S4 has two compatible consequences. P1 lacks recovery verification, P2 tests it, I1 weakens equality and I2 preserves it. Save an array of {id, verdict, definitionVersion, location, evidence, reasonVerified} locally. Only the evaluator sets reasonVerified after examining the actual explanation. Run `node scripts/evaluate-reviewers.mjs .development/live-evaluation.json`. Without a report path the result is unrun. Report each failed case separately.
