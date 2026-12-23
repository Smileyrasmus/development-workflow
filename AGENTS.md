# Developing development-workflow

Use the installed `development-workflow:development-workflow` skill for development in this repository, including changes to the plugin itself, its skills, manifests, scripts, tests and documentation. Start at intake, before editing. Follow the repository's `development-workflow.json` when present. Use the installed plugin to guide the work and the checkout as the code under test.

- Check for an existing approved specification that covers the requested behavior. For new or changed behavior, prepare and review the OpenSpec proposal and present the full specification for explicit human approval. A request to implement an idea does not approve a specification.
- Record approval against the exact specification revision. Prepare and review the implementation plan, then check readiness before implementation. Reopen approval if the intended behavior changes.
- Work in an isolated worktree. Follow the workflow's test-first, independent review and verification requirements. Passing tests alone do not satisfy review. Keep human acceptance and permission to merge separate.
- If the skill is unavailable or a required step was missed, explain the gap and resume at the earliest unmet step. Preserve existing work as an unapproved draft. Never backdate approval or treat an existing implementation as evidence of approval.
