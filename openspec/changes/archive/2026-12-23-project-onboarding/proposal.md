# Dependency-light onboarding

See [review status](../../../../DESIGN.md#review-amendments), [requirements](specs/project-onboarding/spec.md) and [design overview](../../../../DESIGN.md).

## Why

A new developer should be able to set up a repository without adopting a second language runtime or the original user's personal settings.

## What Changes

Default to OpenSpec for substantial projects. Offer Markdown for small ones. Prefer existing compatible tools. Provide a read-only diagnostic before optional installation. The setup path must explain prerequisites even when Node is absent.

## Capabilities

### New Capabilities

- `project-onboarding` — Dependency-light onboarding.

## Impact

- Tool detection
- Assisted installation
- Repository adoption
- Storage boundaries
- Proposed [machine allowance preferences](../../continuous-development/specs/continuous-development/spec.md#requirement-machine-preferences)
- Provider extensions
- Package manager selection and authorised restoration

## Baseline review

This proposal covers the onboarding behavior on main at `2011eb6`. The review recorded in DESIGN.md predates the package manager changes. The proposed baseline includes pnpm support and distinguishes checking a lockfile from authorising an install. It also distinguishes a release-managed destination from an intermediate development branch. Optional GitHub access and the AGENTS.md prompt remain separate changes.

No implementation, migration, publication or approval is implied by validation.
