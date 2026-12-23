# Optional GitHub access

## Why

The initial draft at `105074d` predates approval. It was held separately. After approval, the implementation was verified against the published baseline. Tests reproducing the earlier work are retrospective.

## What Changes

### Requirement: Optional GitHub connection

The plugin SHALL declare GitHub as optional, defer authentication until use and register its setup skill for onboarding. Interactive setup SHALL offer the choice once per setup unless already answered, independently of the task provider. Keep the choice in the session and keep personal preferences and credentials out of repository files.

Access is opt-in. Prefer the connector, allow authenticated CLI by choice or authorised fallback, and continue locally on skip. Verify only confirmed repositories. Configure PR review separately, preserving existing publication and merge boundaries. Document isolated local testing and GitHub-backed installs.

## Impact

The human approved the project-onboarding specification at `aa74c4a` and authorised planning and implementation. The approved LF-normalized SHA-256 is `cce19a0ef493f575fd74e0b6e6573b0d12c6cd90436bf64b9bc6586757485acb`.
