# Project onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Provide a safe setup preview including a useful fallback on a machine without Node.

**Architecture:** Build on the foundation entry point. Keep initial instructions readable without executing JavaScript. Separate detection, permission checks, writes and verification.

**Tech Stack:** Codex skills, Git, Node.js ESM, node:test and node:assert/strict. OpenSpec 2.4.1 validates requirements.

**Spec:** [Project onboarding](../../../openspec/changes/project-onboarding/specs/project-onboarding/spec.md) and [shared design](../../../DESIGN.md).

## Global Constraints

- Use the approved specification revision and one isolated worktree per deliverable. Check dependency changes before execution.
- P means `plugins/development-workflow/`. Commands run from the worktree root. Use Node >=22.20.0 with npm and built-in modules. Keep bootstrap instructions readable without Node.
- Use one worker at a time. Independently review meaningful behavior, fix blockers and recheck affected results before handoff. No merge, publishing or destructive cleanup.
- Requires the packaged foundation and policy resolver. Onboarding reports only capabilities that are actually available.

## Review Focus

- Missing Node
- older version
- refused installation
- redirected writable roots
- second setup on an existing release-managed project

---

Use the assertions below as acceptance examples in named node:test cases. Define fixture helpers in the indicated test file. Stage only task-owned paths for each commit.

### Task 1: Diagnose the selected toolchain

**Files:** Create P/skills/setup-development-workflow/SKILL.md and P/scripts/doctor.mjs. Test in `tests/project-onboarding-doctor.test.mjs`.

**Interfaces:** Document a shell-first path for missing Git or Node. Export diagnose(run, selected) returning {available, missing, warnings}. Inject the process runner. Inspect git worktree list, node --version, npm --version, project-local OpenSpec and node:sqlite SELECT 1 in memory. Report capabilities and automatic local usage scope, storage and disable control. No global installation.

- [ ] Write the failing doctor test and fixture cases. Test 22.20.0 boundary, missing SQLite and missing providers. Confirm a declined install offers Markdown and leaves the machine unchanged. Check bootstrap instructions on a shell without node on PATH.

```js
assert.equal(diagnose(noNode, full).available.markdown, true);
assert.equal(diagnose(node2219, full).available.openspec, false)
```

- [ ] Run `node --test tests/project-onboarding-doctor.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Diagnose the selected toolchain"`.

### Task 2: Authorise exact installation steps

**Files:** Create P/scripts/install.mjs and P/skills/setup-development-workflow/references/windows.md. Test in `tests/project-onboarding-install.test.mjs`.

**Interfaces:** Export proposeInstall(diagnosis, platform) returning argv arrays with purpose and scope. applyInstall(actions, authorised, run) runs only matching approved steps. On Windows detect a supported manager for Git and Node LTS. Use the existing lockfile when available, otherwise propose the local pinned OpenSpec dependency and init --tools none only for a new project. Preserve existing package versions. Rediagnose after each action.

- [ ] Write the failing install test and fixture cases. Use mocked executable paths containing spaces. Test unsupported platforms, denied network access, missing permissions, changed proposed actions and partially failed setup. Stop and report exact remaining steps without bypassing restrictions.

```js
assert.equal(applyInstall(actions, [], spy).applied.length, 0);
assert.equal(spy.calls.length, 0)
```

- [ ] Run `node --test tests/project-onboarding-install.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Authorise exact installation steps"`.

### Task 3: Adopt a repository safely

**Files:** Create P/scripts/adopt.mjs, P/skills/setup-development-workflow/references/providers.md and P/skills/setup-development-workflow/references/repository.md. Test in `tests/project-onboarding-adopt.test.mjs`.

**Interfaces:** Export preview(repo, choices) returning {destination, changes, conflicts} and resolveRoots(gitCommonDir, worktree, localData, scratch). Inspect existing AGENTS.md, test commands, docs, DoD, specialist roles, provider order and integration policy. Preview the minimal diff. Apply only authorised changes after rechecking source hashes. Keep local overrides outside tracked files.

- [ ] Write the failing adopt test and fixture cases. Test Windows paths, a read-only provider, stable IDs and retries. Validate writable locations with disposable probes. Use two temporary linked worktrees and verify their shared state and persistent analytics survive removal of one.

```js
assert.deepEqual(preview(alreadyConfigured, choices).changes, []);
assert.equal(preview(releaseRepo, choices).destination, 'develop')
```

- [ ] Run `node --test tests/project-onboarding-adopt.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Adopt a repository safely"`.

## Handoff

Run `npm run validate` and `git diff --check`. Require all changes valid and no whitespace errors. Record the tested revision, coverage gaps and independent review result. Park unresolved blockers before human review. Keep the worktree available for integrated testing.
