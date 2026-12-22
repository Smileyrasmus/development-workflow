# Plugin foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make an installable local plugin with one workflow owner, narrowly loaded instructions and a compatibility check.

**Architecture:** Keep the installable unit under plugins/development-workflow/ (P below). The repository root owns its marketplace entry and test harness. Defer feature routing to implemented capabilities only.

**Tech Stack:** Codex skills, Git, Node.js ESM, node:test and node:assert/strict. OpenSpec 2.4.1 validates requirements.

**Spec:** [Plugin foundation](../../../openspec/changes/plugin-architecture/specs/plugin-architecture/spec.md) and [shared design](../../../DESIGN.md).

## Global Constraints

- Use the approved specification revision and one isolated worktree per deliverable. Check dependency changes before execution.
- P means `plugins/development-workflow/`. Commands run from the worktree root. Use Node >=22.20.0 with npm and built-in modules. Keep bootstrap instructions readable without Node.
- Use one worker at a time. Independently review meaningful behavior, fix blockers and recheck affected results before handoff. No merge, publishing or destructive cleanup.
- Start from the reviewed spec branch with npm ci --ignore-scripts. Keep unavailable capabilities clearly labelled.

## Review Focus

- Malformed marketplace path
- offline operation
- duplicated handoffs
- machine settings leaking into the repository
- changed upstream instructions

---

Use the assertions below as acceptance examples in named node:test cases. Define fixture helpers in the indicated test file. Stage only task-owned paths for each commit.

### Task 1: Package a local entry point

**Files:** Create .agents/plugins/marketplace.json, P/.codex-plugin/plugin.json and P/skills/development-workflow/SKILL.md. Update README.md and package.json. Test in `tests/plugin-architecture-package.test.mjs`.

**Interfaces:** Read the pinned Codex manifest conventions before implementation. Use development-workflow for the package and skill name, a relative local marketplace source and explicit installer instructions. Declare only existing skills. Add an npm test command using node --test. Provide local install, new-session smoke test, upgrade and rollback steps without publishing.

- [ ] Write the failing package test and fixture cases. Read real packaged files in a temporary relocated checkout. Parse the skill name and verify each relative resource exists. Smoke-test discovery in a disposable profile with no provider credentials. Keep publication separate.

```js
assert.equal(manifest.name, 'development-workflow');
assert.equal(resolveSource(entry), pluginRoot);
assert.throws(() => resolveSource(outsideRoot))
```

- [ ] Run `node --test tests/plugin-architecture-package.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Package a local entry point"`.

### Task 2: Route a request and resolve policy

**Files:** Create P/scripts/policy.mjs, P/skills/development-workflow/references/routing.md and a synthetic offline fixture in tests/fixtures/routing.json. Test in `tests/plugin-architecture-routing.test.mjs`.

**Interfaces:** Export resolvePolicy(defaults, repo, machine) returning {settings, conflicts} and route(operation, capabilities) returning {references, unavailable}. Apply repository constraints before machine paths, preserve restrictions and surface conflicts. Write no machine values back. Map an offline investigation to its local instructions alone. Never claim unsupported actions ran.

- [ ] Write the failing routing test and fixture cases. Test two users with different roots against the same checkout, missing integrations, unknown operations and a conflicting permission. Run an offline request and inspect the resulting handoff for one outcome and no unsolicited scheduling.

```js
assert.deepEqual(route('investigate', offline).references, ['routing.md']);
assert.equal(resolvePolicy(base, restricted, local).settings.publish, false)
```

- [ ] Run `node --test tests/plugin-architecture-routing.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Route a request and resolve policy"`.

### Task 3: Check companion skill compatibility

**Files:** Create P/scripts/compatibility.mjs, P/skills/development-workflow/references/compatibility.md and tests/fixtures/companions.json. Test in `tests/plugin-architecture-compatibility.test.mjs`.

**Interfaces:** Export checkCompanion(observed, expected) returning {version, compatible, reason}. Record tested OpenSpec 2.4.1 and Superpowers 7.1.0 separately from observed versions. Check one canonical spec and plan, single approval flow and retained worktrees in a sandbox rehearsal. Unknown or changed procedures disable only the conflicting action pending a successful check.

- [ ] Write the failing compatibility test and fixture cases. Test missing skills, incompatible cleanup and duplicate approval requests. Verify a passing version cannot override repository authority. Record evidence of the actual rehearsal before marking compatible.

```js
assert.equal(checkCompanion(earlyCleanup, contract).compatible, false);
assert.equal(checkCompanion(duplicatePlan, contract).compatible, false)
```

- [ ] Run `node --test tests/plugin-architecture-compatibility.test.mjs` and confirm failure for the missing behavior.
- [ ] Implement the specified interface and wire it to its consumer. Keep external effects isolated behind the tested boundary.
- [ ] Repeat the targeted command and run `node --test`. Require zero failures and check the stated scenario results.
- [ ] Inspect the staged diff and commit the tested change with `git commit -m "Check companion skill compatibility"`.

## Handoff

Run `npm run validate` and `git diff --check`. Require all changes valid and no whitespace errors. Record the tested revision, coverage gaps and independent review result. Park unresolved blockers before human review. Keep the worktree available for integrated testing.
