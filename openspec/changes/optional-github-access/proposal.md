# Optional GitHub access

## Why

Retrospective draft for 105074d against 2011eb6. The implementation predates approval. No decision or test-first history is implied.

## What Changes

### Requirement: Optional GitHub connection

The plugin SHALL declare GitHub as optional, defer authentication until use and register its setup skill for onboarding. Interactive setup SHALL offer the choice once per setup unless already answered, independently of the task provider. Keep the choice in the session and keep personal preferences and credentials out of repository files.

Access is opt-in. Prefer the connector, allow authenticated CLI by choice or authorised fallback, and continue locally on skip. Verify only confirmed repositories. Configure PR review separately, preserving existing publication and merge boundaries. Document isolated local testing and GitHub-backed installs.

## Impact

Draft for project-onboarding. Human approval pending. No implementation authority recorded.
