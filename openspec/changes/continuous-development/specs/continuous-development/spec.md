## ADDED Requirements

### Requirement: Machine preferences

On first interactive setup per user and machine, onboarding SHALL offer 80% consumed for warning and 90% consumed for stopping work. Explain the remaining reserve. Accept both defaults together, custom values or skip. A skipped or unattended setup keeps existing values or uses defaults. Store explicit choices outside the repository. Show effective values and allow inspection, editing and reset at any time without reinstalling. Never re-prompt for each repository.

#### Scenario: Two machines share a repository

- **WHEN** a user chooses 70 and 85 on one machine and skips setup on a fresh second machine
- **THEN** all projects on the first use 70 and 85 and the second uses 80 and 90 without changing tracked files.

#### Scenario: Invalid settings

- **WHEN** either percentage is nonnumeric, nonfinite or violates 0 < warning < cutoff <= 100
- **THEN** reject the pair together, explain the constraint and retain the last valid pair or defaults.

### Requirement: Changes during a run

The coordinator SHALL reload preferences at each decision. Apply explicit run-only preferences before machine preferences and then defaults, subject to stricter binding constraints. Report conflicts. A direct change takes effect at the next safe decision, including during a pause. A temporary change expires with its run. A settings change grants no new work authority.

#### Scenario: A lower cutoff takes effect immediately

- **WHEN** a user sets a run-only cutoff of 85 with warning 80 while usage is 86%
- **THEN** enter closeout before starting more work and leave the machine settings unchanged.

#### Scenario: Settings change while a wake is pending

- **GIVEN** a run is waiting on a weekly cutoff with one owned wake
- **WHEN** a user edits the machine thresholds or resets them to defaults
- **THEN** at the next active decision recompute the blocking windows, cancel an obsolete wake or replace it for a changed reset, and apply safe resumption checks. Preserve any explicit human pause. Editing a file alone does not wake an inactive agent.

### Requirement: Live allowance checks

The bundled skill SHALL check fresh host allowance for every applicable shared window at managed entry, resume, after interruption and before starting each substantial unit, including a planning or implementation batch, costly job, delegation or independent review. Apply the same pair independently to five-hour and weekly windows. Compare unrounded percentages consumed. The most restrictive result wins. A host denial always blocks work.

#### Scenario: Weekly usage is higher

- **WHEN** a single feature is ready for independent review and live usage is 35% for five hours and 90% for the week under defaults
- **THEN** defer the review and enter closeout for the weekly window.

### Requirement: Missing evidence

The coordinator SHALL distinguish unavailable allowance from exhaustion. Never infer allowance from tokens, collect historical snapshots without permission or poll on a timer. Keep ordinary conversation available.

#### Scenario: Live evidence is incomplete

- **WHEN** a required reading is absent, stale or invalid and no known window has already blocked work
- **THEN** explain the uncertainty, preserve progress and defer unattended work until a fresh check succeeds. Allow status, recovery and settings requests. Never assume a reset time.

### Requirement: Early warning

At or above the warning and below cutoff, the coordinator SHALL notify the user once per affected window and reset cycle, combining simultaneous warnings. State the window, consumption, cutoff, shared impact of further messages and local reset time with timezone when known. Advise deferring nonessential messages while accepting new instructions. Refresh the checkpoint and prefer small interruptible steps. Recheck before each further step. Defer a step likely to exhaust the reserve.

#### Scenario: A session starts inside the warning range

- **WHEN** a run first observes 80% five-hour usage and subsequently 84% in the same window under defaults
- **THEN** warn at the first reading, preserve the warning across a restart and suppress repeated reminders until a different window, cutoff or new cycle requires notice.

### Requirement: Deferred work before cutoff

If the next step threatens the reserve, the coordinator SHALL park it with the reason and affected window, then consider smaller authorised work in queue order. Use evidence from comparable work or known interruption constraints. When no eligible step fits, apply closeout and continuation rules treating the affected windows as blocking. Reassess feasibility after a fresh reading or a policy change.

#### Scenario: A large review is the only remaining step

- **WHEN** five-hour usage is 85% and the remaining review cannot safely pause before the 90% cutoff
- **THEN** leave the review pending, explain the early pause and arrange one authorised wake after the five-hour reset or give manual recovery instructions.

#### Scenario: A smaller task fits

- **WHEN** a costly experiment is deferred but an independent short authorised task can safely proceed
- **THEN** check live allowance again, perform the smaller task if still eligible and preserve the deferred experiment in the recovery record.

### Requirement: Cutoff and ownership

At or above cutoff the workflow SHALL immediately stop initiating development, tests, reviews, retries and queue advancement. Permit only minimal safe closeout, user communication and authorised recovery arrangements. Use the existing checkpoint for scope, owner, revisions, evidence, outstanding work, next action, warning state and any wake. Preserve exact identities, stop paths and receipts for owned jobs. Use verified safe stops or durable handoff. Never kill or relaunch uncertain work.

#### Scenario: A concurrent chat pushes consumption past cutoff

- **WHEN** the reading jumps from 78% to 92% with a test running under defaults
- **THEN** send one cutoff notice, settle or preserve the running test safely, record its state and do not start another test or review.

#### Scenario: The user sends another ordinary message at cutoff

- **WHEN** the user asks for status at 90% under defaults
- **THEN** answer briefly with the affected window, saved progress, next step and verified continuation status. Do not start new work or treat the message as a policy change.

#### Scenario: An operation is interrupted before closeout

- **WHEN** the host rejects an operation before the agent can save a new checkpoint
- **THEN** on return reconcile the last durable state against actual files, receipts, pending approvals and user instructions before deciding whether a retry is safe.

### Requirement: Authorised continuation

For unfinished authorised work the coordinator SHALL arrange at most one authorised same-chat wake just after the latest known reset among blocking windows when all blocking reset times are known. Replace an owned recurrence, preserve the target and verify the saved schedule. No automatic credit redemption or shutdown follows from these settings.

#### Scenario: Two windows block the run

- **WHEN** both windows reach cutoff, the weekly reset is later and continuation is authorised
- **THEN** verify one wake after the weekly reset, avoiding calls at the earlier five-hour reset.

### Requirement: Manual fallback

If scheduling is unavailable, unauthorised, unverifiable or reset timing uncertain, the agent SHALL save progress and report that manual continuation is needed. Never promise an unverified wake.

#### Scenario: One reset time is missing

- **WHEN** the weekly and five-hour windows block work and only the five-hour reset is known
- **THEN** suspend owned recurring checks, avoid guessing a wake time and tell the user to resume in this chat when allowance is available.

#### Scenario: A scheduler cannot confirm a wake

- **WHEN** the scheduling tool returns no verifiable saved schedule
- **THEN** record the uncertainty, avoid a duplicate and explain how to resume in the same chat.

### Requirement: Safe resumption

Before resuming, the coordinator SHALL check for human pauses, cancellations, changed settings, current scope, live limits, ownership and existing results. Resume only eligible authorised work below cutoff. Apply the warning rule if still applicable. Cancel obsolete owned follow-ups on pause, cancellation or completion. A human message alone never overrides the cutoff.

#### Scenario: Another session consumes the refreshed allowance

- **WHEN** a scheduled wake finds a window already at cutoff again
- **THEN** do no development and apply the same one-wake rule using fresh reset evidence.

#### Scenario: A user pauses before the wake

- **WHEN** a pause arrives while the run is waiting
- **THEN** suspend the owned follow-up and require a human resume instruction before continuing.

#### Scenario: Work can continue

- **WHEN** both windows are below cutoff, authorisation still applies and an interrupted job has a verified successful receipt
- **THEN** reuse its output and continue with the next outstanding check without launching the job again.
