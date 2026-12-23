# Adoption

Use Node ESM to import inspect, preview, apply, resolveRoots and probeRoots from scripts/adopt.mjs. Review inspect() files, scripts, existing docs, architecture, tests, AGENTS.md, release policy and specialist instructions locally. Propose checks, specialist roles, provider order, docs mode and destination. Pass these choices to preview(inspect(), choices). Show changes and conflicts. Keep local IDs, absolute paths and secrets out of choices. Existing configuration is preserved. Resolve conflicts with the owner. Pass the original plan and explicitly authorised changes to apply. Re-read to verify.

Use the absolute Git common directory, worktree root, user local data directory and OS temporary root with resolveRoots. Require ignored .development before writing evidence. Keep persistent analytics outside the repository. Preview roots and probe authorised locations only. Never commit personal settings or alter the release process.

## Repository instructions

Use previewInstructions and applyInstructions from the installed scripts/adopt.mjs separately from config changes. In preview-only or unattended mode, without a confirmed root, or without the helper, describe the option without writing. Never follow redirected instructions paths. Read the safe root AGENTS.md via inspect. Assess existing guidance as equivalent, conflict or compatible. Treat unclear instructions as a conflict. Pass the canonical absolute root and {interactive, preview, assessment} to previewInstructions.

- For present report the rule already applies. For inspect assess the existing text first. For conflict explain the competing instructions and resolve with the owner before a new preview. For unsafe explain why the target is unsafe and leave it alone.
- For ask display the path, create or append operation and exact append text. Ask “May I add this rule to AGENTS.md so future agents always use the development workflow in this repository?” Only after explicit consent pass the original proposal and its separately approved snapshot to applyInstructions. Silence or refusal leaves the file alone. Continue other authorised setup.
- On drift show a fresh proposal and require fresh consent. On uncertain writes inspect the result before retrying. Never undo unrelated edits.

## Optional GitHub access

Import githubSetup from the installed scripts/adopt.mjs. With no Node follow these same steps manually. Keep the choice (connector, cli or skip) in this session only. Never write credentials or tool preferences to project files. Pass interactive, preview, choice and known host flags connected, flowAvailable and cancelled. Re-evaluate after each result. Reset previous status and access evidence on account, target or tool changes.

- describe, ask-connect and ask-reuse follow the setup prompt rules. Never initiate login automatically. For connect offer the host GitHub flow only after opt-in. For plugins-help explain how to connect through Codex Plugins. For check-cli check `gh auth status` privately and pass authenticated as a boolean. Never display tokens.
- Only pass repo as owner/name for a confirmed GitHub remote. For lookup use the requested tool to read that repository only and pass access as a boolean. For alternatives or plugins-help offer another choice or local setup. After cancellation never try another tool automatically. For local, preserve policy and continue offline. No confirmed target means no repository lookup, creation or PR configuration.
- For offer-review ask separately whether to configure GitHub review, independently of Markdown or Todoist. Pass review true only on explicit selection. On decline preserve existing settings and default new projects to local review. Access alone grants no publication authority.
- For configure-review explain before enabling that future implementation grants cover verified feature pushes and ready PRs unless restricted to local-only work. Separate approval is required for promotion and merge. Ask for the release branch (destination) and optional feature target (development). Preview review "github" with those names through the normal adoption flow. Do not create or manage issues.
