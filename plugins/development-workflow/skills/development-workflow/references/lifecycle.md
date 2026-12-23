# From idea to executable plans

## Verify the human decision

“Let's do it” or “go ahead” in an idea discussion permits investigation and drafting only. Present the complete reviewed specification. Ask for clarification if the human response could refer to several outcomes or revisions. Require an unambiguous human decision on the presented revision. No particular phrase or human-entered hash is necessary.

Before selecting work, verify the decision against the original human response and the review evidence. Under the shared workflow lock persist a separate decision in the Git common workflow directory. Retain the outcome ID, revision of the full reviewed text, actor "human", decision "approved", reviewed true and a source that identifies the human response. Keep historical records. Never commit private messages. Re-read the current decision and check its source, scope, revision and any later withdrawal before supplying item.decision with those fields, item.spec, item.revision and item.approval (the approved digest). Helpers check consistency only. A digest or self-asserted object cannot authenticate a decision.

Reconcile legacy evidence with the actual decision or hold the item. On changed intent or revoked approval retire the active decision, retaining history. Reuse an unchanged verified decision without asking again, then check grant, dependencies, reviewed plans and current inputs. Every implementation delegate must receive and verify the same approved scope before acting.

Preserve work started without approval as an unapproved draft. Reconstruct the requirements, disclose the sequence and obtain review and approval. Never backdate a decision. A later approval applies prospectively. Continue from the earliest unmet step and label retrospective tests.

Use scripts/lifecycle.mjs as an ESM module. Start with investigation({depth,question,evidence,stop,expensive,authorised}). Quick means repository inspection, standard adds comparisons, deep calls for experiments. Scope expensive operations separately. Return current behavior, alternatives, recommendation, confidence and decisions. A duplicate idea may end here.

For a new outcome record user goal, non-goals, constraints, assumptions, proposed solution, observable criteria with IDs and unresolved decisions. Challenge fixed limits by considering input-derived, configurable, adaptive, bounded or unnecessary alternatives. Explain meaningful trade-offs. Run the internal spec review loop before presenting. Save the human decision separately with revision(specText) using the full requirements in stable path order. A card move alone is insufficient.

For each approved deliverable maintain one OpenSpec proposal, behavior deltas, design and coarse tasks index. Use plans/ for one or more test-first execution plans. Markdown mode may keep sections in a single document. Split technical steps by safe recovery and validation, provider cards only by independent human acceptance. Related deliverables can share a design.

Run readiness({spec,approval,criteria,plans},inputs) before readiness and again before execution. Use exact spec text, recorded digest, criterion ID list and a digest of relevant inputs. Each plan has id, after (plan IDs), criteria, steps, checks, rollback, inputs and reviewed. Set reviewed only after applicable gates pass on that plan revision. Invalidate this flag on edits. Adapt minor differences, replan broken assumptions and reopen changed intent. Test the integrated outcome. Reconcile overlapping accepted requirements only at authorised integration.

Small local simplifications may travel with a change within existing tests. Save deferred items via noteMaintenance(sharedRoot,{area,text}) in the Git common workflow directory, serially. Group by area, surface serious risks immediately, deduplicate before suggesting and never promote ideas automatically.

## Corrections and decision history

Before changing behavior, identify the affected requirements and inspect related accepted specifications and active changes. Include the criterion IDs and compatibility conclusion in review evidence. For an implementation fix within existing intent, keep the requirements stable and add a regression test. For a clarification, record the previous interpretation, human decision, rationale and affected scenarios in the active design. Keep enough history to understand a squashed commit.

When observable requirements change, amend the active OpenSpec change or create a focused delta against an already integrated capability. Preserve earlier decisions, review the revised requirements, record fresh approval for their digest and refresh affected plans and tests. Never transfer an approval to edited requirements. Reconcile overlapping changes at integration.

## Red, green, refactor

Use the compatible Superpowers TDD procedure when available. Plan small cycles per behavior and per review fix. Write the test first and run it against the unchanged behavior. Observe the expected assertion failure. Investigate an unexpected pass or infrastructure error before writing the fix. Make the smallest correct change, rerun the same test, then refactor while green. Repeat and run all applicable regression checks. Save concise evidence with the existing checkpoint. No extra card, commit or reviewer per cycle.

Default each criterion to behavior. Record any justified exception in the reviewed plan and set validationKinds on each applicable plan, keyed by criterion ID. Split mixed criteria. Preserve passing baselines for refactors. For visual work inspect representative renders and automate meaningful checks. For experiments define a metric and success condition in advance and compare a representative baseline. Validate documentation using the applicable checks. Never exempt a bug fix or new executable behavior. Respect stricter project requirements.
