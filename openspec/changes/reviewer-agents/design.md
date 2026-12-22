# Reviewer responsibilities and evidence

## Decision context

The existing quality-review requirement for standalone scenarios was present when the mixed scenario passed review. A receipt covering the containing criterion could hide an omitted branch. The goal is to make the reasoning behind each finding checkable without adding three reviews to every task.

## Dispatch and authority

Package three review definitions with the plugin. The coordinator selects the applicable definition using the existing phase names spec, plan and code. Pass it to an isolated reviewer using the supported host mechanism. Include the exact input revision and a minimal review package. Do not depend on a personal agents directory, chat history or a hard-coded model.

Reviewers inspect artifacts and return findings. The author makes corrections. Retain the current risk-based self-check exceptions and specialist requirements. A qualified specialist can cover the phase and its specialty in one pass. No reviewer publishes, merges, edits the reviewed artifact or accepts work for a person.

## Script contracts

Use a shared command with phase-specific validators or separate commands behind the same interface. Keep executable logic in plugin scripts. Read structured data from a file or stdin. Produce machine-readable findings and a short summary. Use fixtures with no network dependency for routine tests.

| Role | Script checks | Reviewer judgment |
| --- | --- | --- |
| Specification | Inventory requirements and scenarios, locate missing triggers or results, flag suspicious transitions, ignore fenced examples | Can one execution demonstrate the stated outcomes? Which cases, conflicts or simpler solutions were overlooked? |
| Plan | Compare approved IDs with steps and checks, inspect dependency order, detect stale inputs and missing recovery steps | Would the checks demonstrate the actual behavior? Can the steps be completed and rolled back safely? |
| Implementation | Check tested revision, mandatory results, criterion coverage and validation cycles or permitted alternatives | Inspect the diff and original assertions. Would a real regression fail the test? Does the integrated result fulfill the intent? |

Generate the expected inventory from the source artifact independently of the reviewer. Identify a scenario by capability, requirement and scenario heading within the revision. Report duplicate or ambiguous identities. Extend the existing receipt and review gate. Preserve the existing verdict vocabulary. A mixed scenario returns for specification correction without implying the owner changed intent. Missing evidence blocks the review. An actual change in product intent returns to the human.

## Regression strategy

Run deterministic fixture tests with the normal test suite. Separately exercise the actual reviewer definitions on isolated inputs when changing the affected role. Keep expected findings out of reviewer context. Compare the returned decision, location and substantive reason with a rubric. Allow equivalent wording. Record the role version and case results. A failed evaluation requires correction before treating that reviewer revision as verified.

| Case | Expected finding | Passing control |
| --- | --- | --- |
| [RA-S01 to RA-S03](examples/scenario-branches.md) | Catch the original and paraphrased alternatives | Accept the split and multiple results from one trigger |
| RA-P01 | A recovery criterion lists only a success test | Inject a failure and verify recovery |
| RA-I01 | An assertion was relaxed to accept the defect | Restore the intended assertion and show the defect failing before correction |
| RA-G01 | All criterion IDs listed but one scenario omitted | Supply current evidence for every inventoried scenario |

A script warning alone cannot settle a semantic question. A clean scan cannot establish completeness. The host may lack live evaluation capacity. Report that limitation distinctly and never fabricate a reviewer receipt.
