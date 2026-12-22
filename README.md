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

Set `"review": "github"` in development-workflow.json for [ready-for-review pull requests](plugins/development-workflow/skills/development-workflow/references/github.md). Use `"destination": "main"` for a single target. Add `"development": "develop"` to send features to develop and promote through a separate PR to main. Omit review for the existing local workflow.

Keep Markdown or Todoist for work ordering. A human can point to an issue for background. The workflow leaves issues alone. Authorising implementation includes the final feature push and ready PR after testing and independent review. A local-only instruction overrides that default. Promotion and merging require separate authority.

## Shared allowance

Managed work uses [continuous development](plugins/development-workflow/skills/continuous-development/SKILL.md). Default warnings start at 80% consumed. Development pauses at 90% on either window. Preferences are per machine. Ask setup to change them or request a temporary pair for one run. Fresh host readings are required for unattended work. A same-chat wake requires separate authority and a verified native scheduler. The agent performs the host actions. The scripts do not monitor usage between checks.

## Local installation

Run from the checkout in a trusted Codex environment.

    codex plugin marketplace add .
    codex plugin add development-workflow@workflow-local
    codex plugin list

Start a fresh session. Ask development-workflow to investigate a local Markdown task.
Expect one brief and no board updates. For a test installation first point CODEX_HOME
to an empty disposable directory. Keep the checkout available while using the marketplace.
To upgrade, record the installed revision, remove the plugin with
`codex plugin remove development-workflow@workflow-local`, select the reviewed release
and repeat the add command. For rollback use the recorded release instead.

## Development

Use Git and a supported Node LTS (minimum 22.20.0) with pnpm 11. Run from the repository root.

    pnpm install --frozen-lockfile --ignore-scripts
    pnpm test
    pnpm run validate

See [design](DESIGN.md). Pending changes live in openspec/changes. Validation does not
grant merge or archive approval. Superpowers is the preferred engineering companion.

## OpenSpec consolidation

[Prepare the specifications and change archive](plugins/development-workflow/skills/development-workflow/references/consolidation.md) in the same feature PR as the code. A project with openspec/config.yaml uses this check unless configured for Markdown. Use the locked OpenSpec 2.4.1 engine. Review changes in meaning independently and keep historical reconciliation in its own PR.
