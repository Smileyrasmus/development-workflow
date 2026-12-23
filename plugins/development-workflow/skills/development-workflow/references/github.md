# GitHub review

Use this procedure when review is `github`. Keep the selected Markdown or Todoist provider. Ideas may come directly from conversation. Read a human-selected issue as context only. Never import, create, label, update, close or synchronise issues. Never infer approval from GitHub. Present the complete validated and independently reviewed local specification and record human approval against its revision. Reopen local specification review when intent changes.

## Resolve the route before creating a worktree

Before PR handoff, recheck item.decision against the human source using the [lifecycle procedure](lifecycle.md). Keep uncertain writes pending without remote calls during a skip or denial. Report the specific missing evidence on hold. For CLI fallback require fresh booleans cli.authenticated, cli.access and cli.available for the selected account, target and operation. An account name alone proves none of these.

Use githubTool from installed scripts/github.mjs for remote operations. Respect the session choice (connector, cli or skip). Prefer the connector for PRs, reviews and CI. Pass denied on access denial and uncertain on an unresolved write. For reconcile, verify remote state before retrying. Never repeat an uncertain write through another tool. For hold, leave the operation pending and offer setup if needed. Only mark missing for a capability gap such as watching checks. To switch tools require explicit fallback permission (authorised) and verified original and cli snapshots with matching account and repo. Do not bypass denied access. Use local Git for worktrees, commits and authorised pushes.

Pass JSON to `node scripts/workflow.mjs pull-request`. The helper proposes one action. The agent obtains fresh evidence and performs each authorised step with the connected GitHub tool or authenticated CLI. Do not copy credentials into inputs. Check continuity, project restrictions and the current grant before each step. An operation never grants permission.

Example route request

    {"phase":"route","repo":"owner/project","feature":"codex/example","config":{"review":"github","destination":"main","development":"develop"},"branches":["main","develop"]}

Confirm the canonical github.com repository and fetch current branches. Use the actual project policy for config. Use a new feature branch from the returned target tip. Omit development for a single destination. Otherwise use development first. After integration propose a separate promotion with promotion true from development to destination. Review the entire promotion diff including extra changes. Do not push to either destination. Stop on ambiguous remotes, invalid routes or policy conflicts.

## Publish after verification

For OpenSpec projects follow [consolidation](consolidation.md) first. Pass the actual project mode and the consolidation result for publication, integration and confirmation. Recheck that the links point to the verified canonical requirements and archive.

Use phase publish with the same routing fields and these inputs. Supply trusted snapshots only.

- item comes from the successful verify transition at Human review. Check the versioned specification at head against the approved text. For a promotion obtain fresh verification for its complete source revision.
- head and base are the current source and target commit IDs. tree is the combined Git tree tested against this base. reviewed is the saved independent receipt projection {repo, source, target, head, base, tree}. Set checksPassed and independentlyReviewed only after verifying all checks and receipts for this exact combination. Refresh review for any change.
- description contains path (repository-relative approved Markdown specification), summary, steps, results, risks and rollback. Ensure the title, commits, existing PR and text are audience-safe and contain no issue-closing commands. Only include safeIssue for a human-supplied, shareable same-repository issue number. Omit private references.
- remote contains sourceTip (null only for a confirmed absent source), complete and pulls. Read all pages of open PRs for this repository. Exclude forks after checking source repository identity. Normalise each to {repo, source, target, head, base, number, draft}. Set complete only after verifying coverage. Set uncertain on an unresolved write. Never guess a missing observation.
- Pass the active implementation grant as grant, scoped to this project, authorised outcome and revision. Leave publish absent for the normal feature handoff. The matching grant covers its verified feature branch and ready PR without a second prompt. Never reconstruct authority from an old receipt. For a local-only instruction or a binding restriction pass publish false. For separately authorised publication, including promotion, pass publish true. The policy default of no standalone publication authority does not cancel an implementation grant. Draft conversion requires convertDraft authority. Supply fastForwardFrom only for an owned feature branch after verifying ancestry.

Execute at most one returned action. For push use a normal non-forced push of the tested commit to the exact feature ref. For create use a concise reviewed title, returned body and exact source and target with draft false. For mark-ready transition only the identified draft. Re-read GitHub after each action and rerun the helper. For ready verify the existing description, pinned specification link and review details before reporting the URL. If stale, obtain authority to update the PR and recheck. For pending retain the proposed description locally. Report the reason and reconcile uncertain writes before retrying. Never create a duplicate.

## Integrate separately

Apply the integration guide to each hop. Use phase integrate with the same verification inputs, fresh remote and dependenciesReady. Supply separate human approval with repo, source, destination, tip (target base), revisions (the ordered list containing the reviewed source head) and combined tree. Show the complete diff before requesting approval. Only act on merge after rechecking the exact PR and both refs. Respect branch protections and stop on drift.

After a merge use phase confirm with the original verified inputs, merged (the exact PR snapshot plus merged true and commit from GitHub) and destination {repo, branch, tip, tree} from a fresh fetch. Only record integration on integrated. Investigate any discrepancy. Never infer human acceptance, issue disposition or deployment.
