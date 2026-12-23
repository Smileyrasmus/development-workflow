---
name: setup-development-workflow
description: Diagnose a repository and preview or apply authorised development workflow onboarding.
---

Offer optional GitHub access once per interactive setup, even before a checkout or Node is available. Skip the question if already answered in this setup. Preview-only and unattended modes take precedence and describe the options without connecting or probing accounts.

> Would you like GitHub access for PRs and CI checks? Choose **Connect GitHub**, **Use GitHub CLI**, or **Skip for now**. You can change this later by running setup again.

If GitHub is already connected, offer **Use connected GitHub** instead of reconnecting. Follow [GitHub access and repository adoption](references/repository.md) before acting. A skip leaves remote work pending without any GitHub calls, including CLI fallback. Continue local setup.

Independently of GitHub or the task provider, follow the repository instructions procedure in that reference. During interactive adoption, show the exact proposed root AGENTS.md edit and ask separately whether to require this workflow for all development. A general setup approval never grants this edit.

Start in the target checkout. Check git --version, node --version and the repository package manager version (prefer pnpm for new projects, retain existing npm projects) with the shell. If absent, use [Windows setup](references/windows.md) or advise installing Git and a supported Node LTS through the platform package manager. Always offer plain Markdown without collection when Node is unavailable.

For first interactive machine setup use [continuous development](../continuous-development/SKILL.md). Run node scripts/continuity.mjs show. When prompt is true offer the default warning at 80% used and cutoff at 90% used, custom percentages or skip. Explain that this leaves 20% and 10% respectively in either shared window. Validate both together. Save explicitly accepted values with set. For an explicit skip use skip to remember defaults on a new machine. Keep existing preferences on subsequent projects. Unattended or preview-only setup never writes preferences. Explain show, set, reset and temporary run overrides.

On a trusted checkout run node with the installed plugin's scripts/doctor.mjs absolute path, adding --markdown for lightweight mode. Confirm installed companion and selected provider availability separately. Report missing capabilities and [installation steps](references/windows.md). Read [repository adoption](references/repository.md) before writes and [provider guidance](references/providers.md) for connected work. Explain automatic managed-run measurement, ordinary-chat exclusion, user-local storage and disable control. Do not schedule work, publish or migrate existing tasks during setup.
