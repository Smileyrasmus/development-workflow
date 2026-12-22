# Combined review

Use the checkout of `codex/continuous-development` for one review of all ten changes. Compare against `607d3e9` for the latest implementation. The six new
deliverables build on the accounting checkout at `a3cf014`. Compare that base to HEAD
for the new batch, or use `5e6cc04` for the whole implementation. Earlier worktrees
are checkpoints. Review corrections are in the combined checkout.

The stack runs from lifecycle through review, integration, providers, queue and migration.
Planning defines the revision and acceptance criteria used by review. Integration pins
the reviewed code. The provider maps those decisions to tasks. Queue selection and the
adoption pilot consume those records. Inspect `git log --oneline a3cf014..HEAD` for the
individual changes. No permanent branch update is required to exercise them.

## Check the build

In PowerShell 7 from the combined checkout with Git and a supported Node LTS (>=22.20.0)

```powershell
npm ci --ignore-scripts
npm test
npm run validate
$plugin = Resolve-Path plugins/development-workflow
node "$plugin/scripts/doctor.mjs"
node "$plugin/scripts/policy.mjs" investigate
```

Look for passing tests and ten valid changes. The diagnostic reports availability separately
from selection. A false provider or companion signal means availability was not supplied by
the caller. The doctor does not infer a login. Existing OpenSpec versions must match the
declared version and the lockfile. A mismatch needs review before installation.

## Check delegation

Run `node --test tests/delegation.test.mjs` to exercise option changes, unavailable controls, reviewer independence and child usage attribution. The [delegation instructions](plugins/development-workflow/skills/development-workflow/references/compatibility.md) explain the live inputs. The host supplies available options at runtime. No model catalogue is bundled.

## Check the scope of an autonomous run

Run this read-only example in PowerShell. The short revision is a fixture for selection.
Actual transitions require the spec digest, current inputs and matching review evidence.

```powershell
$live = @{ at=[DateTimeOffset]::UtcNow.ToUnixTimeSeconds(); allowed=$true
    windows=@(@{minutes=300; used=0},@{minutes=10080; used=0}) }
@{ items=@(@{id='T1';stage='Spec approved';revision='r1';approval='r1'})
    grant=@{mode='queue';selected=@(@{id='T1';revision='r1'})}
    continuity=@{live=$live} } | ConvertTo-Json -Depth 8 -Compress | node plugins/development-workflow/scripts/workflow.mjs next
```

Expect T1 and the action `plan`. In `tests/workflow.test.mjs`, follow the same path
through plan validation, implementation and independent review. The suite also checks
that a stale plan, missing check or partial grant cannot promote a deliverable.
See the [workflow instructions](plugins/development-workflow/skills/development-workflow/SKILL.md)
for how the agent uses these decisions. The JSON operations propose changes. The agent
must verify the underlying evidence and use the authorised repository or task connector.

## Gaussian Splat pilot

The read-only snapshot contained 34 open tasks. Four unsectioned ideas stayed in place.
Eight linked records need hierarchy reconciliation, 18 need technical evidence, three
open Done entries need acceptance checks and one implementation needs ownership checks.
A technically approved child can be proposed for Human review while its link stays on hold.

Fourteen legacy snapshots included three marked active and two paused. Those labels do
not establish live job ownership. A local rehearsal used one completed run from each
of LEAN, STANDARD and FULL. It retained fingerprints for ten contracts and six agent
files, reloaded a simulated checkpoint and rejected changed references. No new training,
live terminal or end-to-end run was performed. Gate equivalence, real restart safety,
review-round differences and token savings remain unknown. Retain all original recovery
protocols. No provider or legacy project edits were made. Private snapshots stay local.

## Exercise usage accounting without reading your own sessions

The example uses a new private test directory, a synthetic turn and a made-up rate card.
It never opens the normal usage database. The test clock and model name are fictional.

```powershell
$cli = Resolve-Path plugins/development-workflow/scripts/usage/cli.mjs
$previous = $env:WORKFLOW_DATA
try {
    $env:WORKFLOW_DATA = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
    $sample = @{
        projectId = 'example'
        stage = 'investigation'
        runId = 'demo'
        confirm = 'demo'
        file = (Resolve-Path tests/fixtures/usage/records.jsonl).Path
        sessionId = 's'
        turnId = 't'
        at = '2026-12-21T12:00:00Z'
        until = '2026-12-21T12:01:00Z'
    } | ConvertTo-Json -Compress
    node $cli import $sample
    node $cli import $sample
    $query = @{
        filters = @{ plan = 'test' }
        rates = @(Get-Content tests/fixtures/usage/rates.json -Raw | ConvertFrom-Json)
    } | ConvertTo-Json -Depth 6 -Compress
    node $cli report $query
    $activity = (node $cli report $query | ConvertFrom-Json).activity[0]
    @{runId='demo'; activityId=$activity.activityId; author='human'; category='efficiency'
      kind='observation'; text='Reused the existing fixture.'} |
      ConvertTo-Json -Compress | node $cli annotate -
    node $cli report '{"filters":{"runId":"demo"},"includeText":true}'
    node $cli delete '{"runId":"demo","confirm":"demo"}'
    node $cli report
} finally {
    $env:WORKFLOW_DATA = $previous
}
```

Expect one addition followed by zero, 1,200 total tokens, 400 cached input,
50 reasoning tokens included in output, and 0.0104 example credits.
The private run report should show one annotation and the same measured total.
After deletion the annotation is gone and the total is null. A deletion marker prevents replay.

## Try the skills

Follow [local installation](README.md#local-installation) with a disposable profile.

1. Ask setup-development-workflow to diagnose a trusted checkout and preview adoption only.
   Check its chosen destination, checks and provider. Decline writes and inspect git status.
2. Ask development-workflow to investigate one local issue offline. Expect a focused brief
   and no unsolicited scheduling or changes to the task board.
3. Ask development-usage for the measured run. Compare its project, stage and model.
   An ordinary question outside a managed run should create no additional recorded turn.

## Operating limits

Collection is driven by skill instructions and explicit CLI boundaries. It does not install
a background monitor. Host support requires a local Codex log with verified session and turn
identity. A subagent must register its own scoped turn and share the ledger. Unavailable
coverage is a warning. A final response written after the last collection can arrive later.
Use `location`, `disable` or `enable` on the usage CLI for local controls. Historical
imports and account snapshots require explicit selection. Supply dated rates to estimate
credits. No bundled sample rate represents real pricing.

Windows package installation actions are tested through injected runners. No live system
packages need changing to review this branch. Existing projects keep their configuration.
Use release-specific review before enabling any companion procedure. Nothing here authorises
a merge, publication, rollout to another project or completion of a Todoist task.
