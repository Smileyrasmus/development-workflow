# Local measurement

Use node with the absolute path to scripts/usage/cli.mjs inside this plugin. A managed run automatically uses start with one JSON argument such as {"projectId":"example","runId":"run-123","stage":"investigation"}. Choose new opaque IDs, no secrets. Preserve these IDs for all later actions. Use optional taskId, specId, planId, role and numeric round. The host resolves exactly one open turn for the current thread. Never substitute a recent file. Use probe to check support.

Call resume in the next managed turn. At a stage transition close the current interval with pause before resuming the next. Delegate from a verified child session with parentId and distinct agentId, then collect there before handoff. Run collect at meaningful boundaries and stop at completion. Use pause before a wait. Reconcile late events with collect at the next managed boundary. Report warnings without blocking development. Respect disabled recording. Never start, resume or import ordinary conversation turns.

Give each child its own agentId. Set parentId to the active parent's agentId. In the child use delegate with the shared runId, projectId, parentId, agentId, stage and role. Use collect before handoff. Never pass requested model or effort as measured data. Prefer observed response settings, then only the same session and turn context. Inspect coverage.missingModel and coverage.missingEffort for response counts in the filtered report. Report unavailable child evidence separately when no records were collected. Do not infer child settings from the parent.

Only on separate explicit selection enable snapshots with snapshots true, or use import for historical data with an exact file, sessionId, turnId, projectId, runId, confirm equal to runId and ISO at (inclusive) and until (exclusive). Use a distinct run ID per bounded import. Never guess identity or grant blanket collection. Keep the user-local database outside the project. Set WORKFLOW_DATA only for a trusted private directory.

## Explain unusual work

During managed work, record a short annotation when an event materially changes expected effort, including time saved. Reuse an existing checkpoint, finding or handoff. Skip uneventful work. Never start a model call, poll or add a checkpoint just for this. Before pausing or changing stage, pipe JSON to node scripts/usage/cli.mjs annotate - on standard input. Example payload

```json
{"runId":"run-123","author":"agent","category":"review","kind":"observation","text":"Two correction rounds reproduced the same defect."}
```

Choose complexity, review, infrastructure, assumption, recovery or efficiency. Use observation for verified events and hypothesis for suspected explanations. Do not assign a token or credit amount to the event. Use author human only for a human-supplied note. The CLI derives context from the current verified activity. Identical notes within an activity collapse. Respect disabled recording. On ambiguity or failure continue development without guessing or backfilling another activity.

Text is optional, one line up to 240 characters. Prefer category alone for sensitive work. Never copy prompts, source, paths, IDs from private services, logs, personal details or credentials. Common patterns are rejected but the author remains responsible for privacy. Keep note text out of command arguments, version control and shared reports.
