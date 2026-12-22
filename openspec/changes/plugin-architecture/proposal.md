# Plugin architecture

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/plugin-architecture/spec.md) and [design overview](../../../DESIGN.md).

## Why

Developers need a reusable Codex workflow that can be shared without distributing the author's local settings.

## What Changes

Package independently discoverable skills for coordination, investigation, planning, review, worktrees, onboarding, providers and usage. Keep rarely used details in references. Test with Superpowers 7.1.0 and OpenSpec 2.4.1 initially. Ship a local marketplace example and versioned install, upgrade and rollback instructions before distribution.

## Capabilities

### New Capabilities

- `plugin-architecture` — Plugin architecture.

## Impact

- One workflow owner
- Progressive loading
- Portable configuration
- Upgrade compatibility

No implementation, migration, publication or approval is implied by validation.
