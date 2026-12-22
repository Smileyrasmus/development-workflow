# Development workflow design

**Human review recorded against revision `8668dfd`.** The reviewer agreed with the nine specifications except for the points below. Unaffected requirements retain that approval. No implementation, permanent integration or publication authority follows from this record.

## Review amendments

- Describe required capabilities positively and remove unused tooling from operating instructions.
- Give scenarios enough context to stand alone and separate withdrawal from selective squashing.
- Keep small improvements and deferred maintenance independent of the task provider.
- Measure managed runs automatically. Keep ordinary questions out, even in a mixed session.

The user authorised proceeding to planning following revision `878663f`. Review and correct specs internally until blockers are verified closed. Present a ready revision once. If a necessary human decision prevents progress, ask the specific question without submitting an unfinished spec for approval.

## Marketplace skill design

Put repeatable work in versioned, tested scripts. Keep SKILL.md and its references focused on decisions, permissions, short invocations and how to interpret results. Apply this to every skill published in this marketplace.

Provide a command for each repeatable operation. Accept structured input through a file or standard input when a short argument list is insufficient. Let the script validate inputs, report errors, reconcile retries and verify the outcome. Keep credentials outside inputs and logs. A caller should never have to assemble an inline program from module imports or paste a long shell pipeline.

For host-only operations such as reading account limits, let the agent make the host call and pass its result to a script. Keep the mapping and validation in the script. Test commands against fixtures, including failed or uncertain writes. Review new skills against this standard before publication.

## Reading a change

Start with the change proposal for motivation and the capability spec for observable behavior. Read linked definitions, applicable repository rules and existing accepted requirements for the affected area. During execution also use the approved design, relevant plan and current verification evidence. A reviewer should be able to evaluate an individual scenario from its stated preconditions and requirement without this conversation. Strict validation checks formatting and structure. Review checks meaning, missing cases and contradictions.

A developer captures ideas on a phone, approves what a feature should accomplish and tests a combined application. The agent investigates uncertainty, prepares validated plans and delivers changes within the authorised scope. A second developer can adopt the plugin without inheriting the first developer's machine, accounts or preferences.

## Review map

Each row links directly to the behavioral requirements. Its adjacent proposal explains the rationale. The tenth change was approved at revision 607d3e9. All ten implementations are available for combined review.

1. [Plugin architecture](openspec/changes/plugin-architecture/specs/plugin-architecture/spec.md) — Developers need a reusable Codex workflow that can be shared without distributing the author's local settings.
2. [Investigations, specs and plans](openspec/changes/development-lifecycle/specs/development-lifecycle/spec.md) — A phone-sized idea can lead to several engineering plans without becoming a tree of Todoist subtasks.
3. [Risk-based quality and review](openspec/changes/quality-review/specs/quality-review/spec.md) — Independent review needs explicit scope and a way to resolve disagreement without repeated speculative work.
4. [Worktrees, integrated review and acceptance](openspec/changes/git-integration/specs/git-integration/spec.md) — Humans should test a combined application and report symptoms without diagnosing Git dependencies.
5. [Task providers and Todoist](openspec/changes/task-providers/specs/task-providers/spec.md) — A phone-friendly backlog should not duplicate engineering state or require hidden subtask metadata.
6. [Authorised queues and recovery](openspec/changes/autonomous-execution/specs/autonomous-execution/spec.md) — An unattended session should make progress across interruptions without repeatedly polling healthy work or consuming unused allowance for its own sake.
7. [Local usage accounting](openspec/changes/usage-accounting/specs/usage-accounting/spec.md) — Model, reasoning effort and rework affect cost. Aggregate session totals cannot identify where repeated reviews consume resources.
8. [Dependency-light onboarding](openspec/changes/project-onboarding/specs/project-onboarding/spec.md) — A new developer should be able to set up a repository without adopting a second language runtime or the original user's personal settings.
9. [Gaussian Splat migration pilot](openspec/changes/gaussian-migration/specs/gaussian-migration/spec.md) — The existing project combines domain-specific verification with complex subtask and recovery rules. Migration must preserve useful evidence and active work.

10. [Continuous development](openspec/changes/continuous-development/specs/continuous-development/spec.md) — Warn before shared usage becomes scarce and pause managed work at a configurable machine cutoff. See the [proposal](openspec/changes/continuous-development/proposal.md).

## Decisions and alternatives

- **Packaging.** One local Codex plugin can expose small entry points with shared references. Independent global copies risk inconsistent policy. Avoid a single large prompt loaded for every task. Keep user-specific setup outside the package.
- **Documentation.** Default to OpenSpec with a lightweight Markdown option. Requiring the full schema for every fix adds overhead. Maintaining only historical plans makes current behavior hard to discover. Use compatible Superpowers engineering methods and keep exactly one spec and plan source per outcome.
- **Task authority.** Use provider order and one card per independently acceptable outcome. A repository backlog works without Todoist. Mirrored databases and machine-managed subtask trees would require reconciliation that adds little value on a phone.
- **Verification.** Use repository-specific checks with risk-based defaults and independent review for meaningful executable changes. A specialist can cover general checks. Assign additional reviewers only where coverage requires it. Record material evidence and keep repeat review bounded.
- **Integration.** Prefer a disposable integrated test candidate over stacking all work on an unaccepted branch. Preserve independent commits and consolidate related fixups before dependencies form when useful. Permanent integration requires an explicit destination and approved change set.
- **Accounting.** A local SQLite ledger supports incremental, idempotent collection. Keep the collector in a reusable module bundled with the plugin. The workflow supplies scoped run boundaries and attribution. Reporting reads the ledger without starting a development run. Revisit separate packaging when another consumer needs it. Do not use token counts as a proxy for remaining account allowance.
- **Recovery.** Use lightweight checkpoints by default, extended receipts for costly operations and no recurring model activity to refresh unchanged state.

## End-to-end example

1. A developer selects recurring transactions in Next tasks. Investigation questions how February should behave. The developer approves a last-day rule and a decision to preserve generated history.
2. One spec produces schema, scheduling and editor plans. A reviewer challenges a missing leap-year case. The agent verifies the correction and advances the card to Ready to implement.
3. An authorised run builds the feature in an isolated worktree. Independent checks and integration testing pass. The candidate reaches Human review, still open.
4. Testing reveals that edits alter old transactions. The agent reproduces the defect, corrects the responsible code and rechecks dependent forecasts. The human need not identify a branch.
5. The human authorises integration of the corrected candidate into the configured destination. Reconcile docs, validate, integrate and verify preservation before cleanup. The human checks the task. An early checkbox never authorises a merge.

## Dependencies and review boundaries

Agree on the architecture and onboarding contract first. Exercise accounting early so later development can be measured. Review lifecycle and quality together, then integrate Git, providers and autonomous recovery. Run the migration pilot last under separate authority. Each capability may have several detailed plans after approval.

The plugin does not promise unattended execution without a host, automatic public release, financial accuracy of credit estimates, or enforcement of permissions outside the tools it controls. The builder chooses internal module boundaries, fixture layout, database indexes and adapter APIs within these requirements.

## Workflow defaults

- A manual card move alone does not establish approval. Record explicit approval in a durable project decision with the spec revision or content hash, excluding the approval record itself. On resume, request clarification only for missing or materially changed approval. A stale card cannot start implementation.
- First release targets Windows for assisted installation. Provide diagnostics and manual instructions elsewhere until installers have been tested. Prefer a supported LTS for new installs.
- Local accounting is automatic for managed runs and their delegated activity unless disabled. Ordinary chat is excluded. Historical imports and broader scope require separate selection. Account snapshots are optional and cannot identify unrelated sessions.

## Tooling for this repository

Use [OpenSpec](https://github.com/Fission-AI/OpenSpec) 2.4.1 via the lockfile. Use a supported [Node LTS](https://nodejs.org/en/about/previous-releases) with pnpm and [node:sqlite](https://nodejs.org/api/sqlite.html). Prefer Node 24 or 26 LTS, subject to the feature probe. The OpenSpec npm package requires Node 22.20.0 or later. Do not silently change a working runtime.

OpenSpec was initialized with tools disabled to avoid duplicate workflows. These proposals intentionally stop before implementation tasks. The design is shared here across changes. OpenSpec may still list pending design and task artifacts. Strict validation checks structure, not sign-off.

## Initial implementation plans

- [Plugin foundation](docs/superpowers/plans/2026-12-21-plugin-architecture.md)
- [Project onboarding](docs/superpowers/plans/2026-12-21-project-onboarding.md)
- [Local usage accounting](docs/superpowers/plans/2026-12-21-usage-accounting.md)

Start with the foundation. The onboarding diagnostic establishes the local storage and runtime contract for accounting. Finish accounting early enough to measure the remaining development work. These are execution plans, not an installed plugin.
