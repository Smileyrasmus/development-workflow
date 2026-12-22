# Continuous development

## Why

Other chats and agents can consume the same allowance during a run. In one interrupted implementation the next write could no longer receive automatic approval. A checkpoint alone could neither warn the user nor arrange a return.

## What Changes

Bundle a dedicated continuous-development skill. Make the workflow consult it automatically for managed work, including one feature and its independent review. Default to warning at 80% used and pausing at 90% used, leaving headroom for ordinary conversation and safe closeout. These are decision thresholds. Concurrent consumption or a single long operation can skip either threshold.

[Onboarding](../project-onboarding/specs/project-onboarding/spec.md) owns the per-machine preference. [Queue execution](../autonomous-execution/specs/autonomous-execution/spec.md) retains authority, work selection and the single recovery record. [Accounting](../usage-accounting/specs/usage-accounting/spec.md) can explain a disruption without storing account snapshots. The personal skill can remain available outside the plugin. During managed work only the bundled coordinator owns decisions and wake scheduling. Preserve stricter local constraints.

## Capabilities

### New Capabilities

- `continuous-development` — live allowance checks, warnings, cutoff and safe continuation.

## Impact

Use the host's read-only allowance capability and optional same-chat scheduler. No new runtime or background service. Replace fixed percentage checks across onboarding, queue recovery and agent guidance together during implementation. Keep personal reset-credit and power policies outside shared defaults.

See [requirements](specs/continuous-development/spec.md). This draft does not install a skill, change live settings or authorise scheduling, credit use or shutdown.
