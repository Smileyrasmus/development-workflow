# Task providers and Todoist

See [review status](../../../DESIGN.md#review-amendments), [requirements](specs/task-providers/spec.md) and [design overview](../../../DESIGN.md).

## Why

A phone-friendly backlog should not duplicate engineering state or require hidden subtask metadata.

## What Changes

The provider owns task identity, order and stage. Repository docs own engineering detail. Support conversation, ordered Markdown and optional Todoist. A provider adapter defines discovery, order, capabilities, stage updates, blockers, links, suggestions and observation of acceptance. Never implement an automated completion operation.

## Capabilities

### New Capabilities

- `task-providers` — Task providers and Todoist.

## Impact

- Project setup
- Five sections
- Labels and rejection
- Human completion
- Publish an authorised suggestion

No implementation, migration, publication or approval is implied by validation.
