# Local usage accounting

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/usage-accounting/spec.md) and [design overview](../../../DESIGN.md).

## Why

Model, reasoning effort and rework affect cost. Aggregate session totals cannot identify where repeated reviews consume resources.

## What Changes

Use Node's built-in SQLite with versioned local migrations. Keep the database outside worktrees and the repository. Use a deterministic incremental reader and reports on demand. Automatically measure managed runs through a reusable local module. Exclude ordinary chat and avoid model calls, session-content exports and recurring agent polls.

## Capabilities

### New Capabilities

- `usage-accounting` — Local usage accounting.

## Impact

- Automatic recording for managed work
- Private collection
- Optional annotations explaining unusual effort and savings, linked to a managed activity
- Collection failure
- Response granularity
- Idempotent ingestion
- Attribution
- Cost and allowance
- Verification

No implementation, migration, publication or approval is implied by validation.
