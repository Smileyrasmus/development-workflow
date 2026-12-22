# Adoption

Use Node ESM to import inspect, preview, apply, resolveRoots and probeRoots from scripts/adopt.mjs. Review inspect() files, scripts, existing docs, architecture, tests, AGENTS.md, release policy and specialist instructions locally. Propose checks, specialist roles, provider order, docs mode and destination. Pass these choices to preview(inspect(), choices). Show changes and conflicts. Keep local IDs, absolute paths and secrets out of choices. Existing configuration is preserved. Resolve conflicts with the owner. Pass the original plan and explicitly authorised changes to apply. Re-read to verify.

Use the absolute Git common directory, worktree root, user local data directory and OS temporary root with resolveRoots. Require ignored .development before writing evidence. Keep persistent analytics outside the repository. Preview roots and probe authorised locations only. Never commit personal settings or alter the release process.
