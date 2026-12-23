# Development workflow

Local Codex plugin preview for managing development from investigation through human review.
The setup, workflow, continuous development and usage skills share a repository policy and local SQLite accounting.
Use Markdown or an authorised Todoist connection. The agent coordinates the work in a session.
The Node helpers check decisions against supplied evidence. No background scheduler runs.

See the [combined review guide](REVIEW.md) for a walkthrough. To authorise a batch, name
the outcomes and specify the stopping point. For example, “Take every currently approved
specification in this project through planning, implementation, tests and independent
review. Stop before merging.” To limit a run, name only the existing plans you want.
Human acceptance, Todoist completion and permission to merge remain separate.

## GitHub review

Run setup after installation or invoke `$setup-development-workflow` later. Connect GitHub, use an authenticated GitHub CLI, or skip and work locally. Connecting alone leaves the review policy unchanged. Without a confirmed GitHub repository, continue locally without creating a remote or configuring PRs.

Set `"review": "github"` in development-workflow.json for [ready-for-review pull requests](plugins/development-workflow/skills/development-workflow/references/github.md). Use `"destination": "main"` for a single target. Add `"development": "develop"` to send features to develop and promote through a separate PR to main. Omit review for the existing local workflow.

Keep Markdown or Todoist for work ordering. A human can point to an issue for background. The workflow leaves issues alone. Authorising implementation includes the final feature push and ready PR after testing and independent review. A local-only instruction overrides that default. Promotion and merging require separate authority.

## Shared allowance

Managed work uses [continuous development](plugins/development-workflow/skills/continuous-development/SKILL.md). Default warnings start at 80% consumed. Development pauses at 90% on either window. Preferences are per machine. Ask setup to change them or request a temporary pair for one run. Fresh host readings are required for unattended work. A same-chat wake requires separate authority and a verified native scheduler. The agent performs the host actions. The scripts do not monitor usage between checks.

## Install from GitHub

Run outside the development checkout. The GitHub-backed marketplace is named `workflow-local`.

    codex plugin marketplace add https://github.com/Smileyrasmus/development-workflow.git
    codex plugin add development-workflow@workflow-local
    codex plugin list

Start a fresh session. Ask development-workflow to investigate a local Markdown task.
Expect one brief and no board updates.

For a stale GitHub installation, confirm the marketplace with `codex plugin marketplace list`.
Outside the checkout run `codex plugin marketplace upgrade workflow-local` then
`codex plugin add development-workflow@workflow-local`. Check the installed version in
the reported cache path and start a fresh session.

For local testing, use a separate shell with `CODEX_HOME` set to an empty disposable
directory. Run `codex plugin marketplace add .` inside the test checkout and install there.

## Development

Use Git and a supported Node LTS (minimum 22.20.0) with pnpm 11. Run from the repository root.

    pnpm install --frozen-lockfile --ignore-scripts
    pnpm test
    pnpm run validate

See [design](DESIGN.md). Pending changes live in openspec/changes. Validation does not
grant merge or archive approval. Superpowers is the preferred engineering companion.

## OpenSpec consolidation

[Prepare the specifications and change archive](plugins/development-workflow/skills/development-workflow/references/consolidation.md) in the same feature PR as the code. A project with openspec/config.yaml uses this check unless configured for Markdown. Use the locked OpenSpec 2.4.1 engine. Review changes in meaning independently and keep historical reconciliation in its own PR.
