# Authorised queues and recovery

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/autonomous-execution/spec.md) and [design overview](../../../DESIGN.md).

## Why

An unattended session should make progress across interruptions without repeatedly polling healthy work or consuming unused allowance for its own sake.

## What Changes

The [continuous development proposal](../continuous-development/proposal.md) would replace the optional personal skill integration with bundled checks before managed work. Scope, deadlines, reset consent and shutdown permissions belong to a run. One compact recovery record per active deliverable avoids duplicate ledgers.

## Capabilities

### New Capabilities

- `autonomous-execution` — Authorised queues and recovery.

## Impact

- Explicit scope
- Complete an authorised specification queue
- Selection
- Proportionate recovery
- Waiting and limits

No implementation, migration, publication or approval is implied by validation.
