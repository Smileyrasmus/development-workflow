---
name: continuous-development
description: Protect shared Codex allowance during managed development, change machine warning and cutoff preferences, and reconcile authorised continuation. Skip ordinary chat.
---

Use this bundled coordinator alone for managed work, including one feature. Keep the existing workflow owner, grant and checkpoint. A separate personal skill may impose stricter restrictions. Never start a second scheduler or infer spending, publication, shutdown or merge authority.

## Preferences

Use the installed plugin root for scripts. Run node scripts/continuity.mjs show, reset or skip. For set, pipe a JSON object such as {"warning":80,"cutoff":90} to node scripts/continuity.mjs set. These are percentages used. Changes affect all projects on this machine for this user. Read back the result. Respect a trusted absolute WORKFLOW_DATA outside repositories. For one run only keep the entire override pair in the grant context. Apply stricter binding limits with binding. Explain conflicts or invalid preferences. A user edit takes effect at the next active decision and cannot wake an inactive agent.

## Live checks

Read new human instructions first. At entry, resume, after interruptions, before each substantial step, delegation, costly command or review, and before every step while warned, use the read-only get_usage_limits host tool. Read UTC time with it. Never poll on a timer. Use applicable rateLimitsByLimitId buckets, falling back to rateLimits when unavailable. Include both 300 and 10080 minute windows. For overlapping buckets use the most restrictive applicable reading and latest blocking reset. If scope, coverage, or timing is uncertain, report missing evidence and pause unattended work. Do not write account snapshots.

Pipe the following shape as JSON to node scripts/continuity.mjs check. Replace all example values with live evidence. Use Unix seconds for at and reset. Map ordinaryUsageAllowed to allowed, windowDurationMins to minutes, usedPercent to used and resetsAt to reset. Omit an unknown reset. Never estimate from tokens. Refresh readings older than 60 seconds or after another operation.

```json
{"live":{"at":1800000000,"allowed":true,"windows":[{"minutes":300,"used":32,"reset":1800001000},{"minutes":10080,"used":61,"reset":1800100000}]},"state":{},"authorized":false}
```

Include the saved continuity state and current override, binding, paused, cancelled or completed flags where applicable. When using workflow.mjs next, review or transition, put this same fresh input in continuity. Read the returned continuity first. For review and transition the proposal is in result. For next the task and action remain at the top level. Do not pass decisions back as live evidence.

- proceed permits the next authorised step only. Check ownership and grant separately.
- warn permits short interruptible work. For a nonempty notify list send one combined warning with affected windows, usage, cutoff and local reset times with timezone where known. Explain that ordinary chats share capacity and suggest deferring optional messages. Accept all human instructions. Save returned state in checkpoint.continuity after notification, suppressing repeats within each cycle.
- If the step risks consuming the reserve, supply defer with affected window lengths, for example [300]. For next instead pass top-level deferrals keyed by task ID with minutes and reason for each unsafe candidate. Use comparable effort or interruption constraints. Park costly work and recheck before starting a smaller eligible assignment.
- stop means no more development, tests, retries, reviews or new assignments. Send one brief cutoff or pause notice with reason, affected windows, saved progress, next step and verified continuation status. For a direct jump to cutoff skip the early warning. Accept status and preference requests without restarting work.

## Closeout and recovery

Use the existing shared checkpoint under the workflow lock. Save scope, owner, revisions, evidence, remaining work, next action, continuity state and exact job identities, stop paths and receipt paths. Avoid timestamp-only writes. For long work use a terminal-event wait. Settle only owned work with a verified safe stop or durable handoff. Preserve uncertain work. On return reconcile files, approvals and receipts, even if a previous operation ended before checkpointing. Use queue.mjs recover with live.continuity and the saved checkpoint. Verify job identity, actual output and success before passing terminal and receipt {identity,success}. Reuse verified results. Never retry an uncertain job.

## Same-chat wake

The CLI proposes host actions. Only set authorized true when unfinished work and explicit continuation authority exist, the host supports a verifiable one-shot and its same-chat target is known. Supply chat and inspect the actual scheduler before acting. Supply wake with id, chat, owned, verified, active, once and at from the scheduler. Require exact run ownership, target, notification policy and restrictions. If ownership, status or uniqueness is uncertain, report manual recovery. Never adopt another run's wake.

- Save pending intent before a create or replace. Use the native scheduler to create one same-chat wake or update the same owned ID, replacing any recurrence. Use the returned absolute at, rounding up to the next supported instant. The wake prompt must recheck messages, grant, live allowances and checkpoint before work. Never pass credit or power authority.
- Read the saved schedule back. Verify the one-shot time, target and identity. Save its actual ID and receipt. Only then report scheduled continuation. On failure or ambiguity retain the pending state and report manual continuation. Never issue a duplicate. keep means a matching wake exists.
- For suspend or cancel, disable only the verified owned follow-up and verify inactivity. Clear its saved identity on confirmation. Pause, cancellation and completion supersede scheduling. For a confirmed fired one-shot supply active false, fired true and the original scheduled time. Replace the same ID when still blocked. Treat an inactive schedule without a receipt as uncertain. Reassess on a new live reading. For manual, suspend or unknown timing, tell the user to resume in this chat when allowance is available. A checkpoint cannot power on a machine.
