---
name: development-workflow
description: Manage selected development work, investigate, plan approved specifications, implement an authorised queue, review changes, reconcile a Todoist development board or rehearse Gaussian Splat migration. Skip ordinary questions.
---

Identify the requested outcome, authority and repository. For all managed work use the [continuous-development skill](../continuous-development/SKILL.md) at entry and before each substantial unit, even without a queue. Include fresh continuity input with next, review and transition. Check continuity before using a result. Stop applies even during review. For managed work follow [accounting](references/accounting.md) automatically from entry to exit. Use the absolute installed plugin root for scripts and the target repo as working directory. Run node scripts/policy.mjs OPERATION. Read development-workflow.json and explicitly selected machine settings. Resolve conflicts conservatively. With no Node use read-only Markdown guidance and report disabled automation.

Before each authorised subagent launch follow [delegation guidance](references/compatibility.md) and run node scripts/workflow.mjs dispatch with fresh continuity input. Only dispatch on an explicit successful result. State missing capabilities. Keep obligations and authority unchanged.

Load only relevant references. Start with queue for an autonomous grant covering multiple outcomes. That grant includes preparing missing plans for approved outcomes unless explicitly narrowed. State what is selected and any exclusions. Do not stop because the last pre-existing plan finished.

- investigate — [offline brief](references/routing.md)
- lifecycle — [collaboration, decomposition and planning](references/lifecycle.md)
- review — [independent verification and correction](references/review.md)
- integration — [worktrees and combined testing](references/integration.md)
- OpenSpec PRs — [consolidation](references/consolidation.md) before final candidate verification, PR creation or update and integration. Keep historical reconciliation separate.
- pull-request — [GitHub review](references/github.md) when review is github. Resolve the route before branching, use the implementation grant to publish or reuse its verified ready feature PR at Human review, then verify every integration separately. Leave GitHub Issues to humans.
- providers — [Todoist or Markdown](references/providers.md)
- queue — [selection, checkpoints and continuation](references/queue.md)
- migration — [read-only adoption pilot](references/migration.md)
- For companion procedures use [compatibility](references/compatibility.md).

## Verify approval before implementation planning

Apply the [human decision check](references/lifecycle.md) at intake for direct, queued and delegated work, including development of this plugin. Without a reviewed draft and verified explicit approval of that revision, stop at specification review. Never start implementation tests, product edits or implementation delegation on a suggestion, status, digest or general grant. Recheck before readiness, start, resume and handoff.

## Execute a grant

Use node scripts/workflow.mjs with one operation and JSON on standard input. It proposes decisions without mutating Git or the provider. Keep local evidence in the shared run directory. Re-read state on each handoff.

1. For next pass {items,grant} using the queue reference. The result names one task and action. Never expand scope from a card. For a selected investigation produce the brief. For a spec, verify the draft via review and record the human's explicit decision separately against the revision.
2. Use transition with {item,event}. The item has id, stage, spec text, revision, approval digest, criteria IDs, risk, optional specialists and checks by phase. Load actual repository DoD checks. Prepare missing plans using compatible Superpowers practices. For prepare, start and verify include the current grant, fresh inputs digest and dependencies (live snapshots of each hard prerequisite) inside event. For prepare also pass plans and proof. The plan proof revision is the SHA-256 digest of JSON.stringify(plans). For start pass the fresh input digest. Handle stale inputs by replanning.
3. For implement or resume use integration guidance. Work test-first in dependency order. Follow the lifecycle reference for each red and green cycle, including fixes. Run the full applicable suite and commit scoped work. Supply cycles and checkedCycles receipts as defined in the review reference. Observe run limits and exclusions. For verify pass the tested commit and independent code proof. Each proof uses review request fields, including matching phase, author, revision, receipts and checks. Never invent passing evidence. On rejection use reject with verdict. Preserve unresolved blockers and reselect other eligible work.
4. Save the verified update and synchronise only authorised provider changes. Re-select until exhausted or paused. Report held items and the exact combined review checkout. Human review is the terminal agent stage. Only a human accepts and completes work. Permanent integration requires separate confirmation.

The board and pilot operations take the snapshots defined in their references. Keep private IDs and evidence local. No operation grants spending, shutdown, publishing or destructive authority.
