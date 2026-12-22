## ADDED Requirements

### Requirement: Automatic recording for managed work

The workflow SHALL start local accounting by default when a workflow operation begins and close that interval when it ends or pauses. Include work attributed to the run and its delegated agents. Scope by run and turn boundaries, never by entire conversation, time alone or repository membership.

#### Scenario: Conversation mixes questions and development

- **GIVEN** a user asks an ordinary question, invokes a managed investigation and later asks an unrelated question in the same chat
- **WHEN** the collector processes usage for that investigation
- **THEN** include the investigation and its delegated review once each and exclude both ordinary questions.

#### Scenario: A session never invokes the workflow

- **WHEN** a user asks ordinary questions in a project with the plugin installed
- **THEN** the plugin creates no run, collects no responses and writes no usage records for that conversation.

#### Scenario: A managed run resumes

- **WHEN** a paused implementation resumes in a new session
- **THEN** associate the new work with the same run and exclude unrelated activity during the pause.

### Requirement: Private collection

The collector SHALL store only allowlisted usage and routing metadata and deliberately authored usage annotations locally. Exclude source, prompts, tool content, credentials and transcripts. Support disabling recording, inspecting location and user-controlled deletion. Avoid raw local paths in shared reports. Historical imports and account-wide allowance snapshots require separate explicit selection.

#### Scenario: An account snapshot has not been enabled

- **WHEN** a managed run has model usage and an account-wide allowance reading
- **THEN** record the scoped response counts and estimate credits when rates are known without retaining the account reading.

#### Scenario: Recording is disabled

- **WHEN** the user disables collection before a managed operation
- **THEN** continue the operation without recording it or backfilling it on reactivation.

### Requirement: Collection failure

Unavailable storage or unsupported usage data SHALL produce a visible coverage warning without stopping authorised development or reporting missing measurements as zero.

#### Scenario: Local database cannot be opened

- **WHEN** the usage database is unavailable at run start
- **THEN** identify the gap and proceed with the requested work without silently switching storage locations.

### Requirement: Response granularity

Persist timestamps, provider, response identity, thread and parent relationships, turn, observed model, effort and speed where available, raw input, cache reads and writes, output, reasoning and totals. The collector SHALL connect turn context to each response and keep unknown fields explicit.

#### Scenario: One model runs at low and high effort in the same session

- **WHEN** One model runs at low and high effort in the same session
- **THEN** the two effort groups remain separately queryable.

### Requirement: Idempotent ingestion

Use primary token_usage_record events, deduplicate response identities across files, and commit offsets and rows atomically. The collector SHALL handle partial lines, rotation, missing agents and unknown formats. Keep cumulative fallback estimates separate. Never add reasoning or cached tokens twice.

#### Scenario: The same response is replayed with a cumulative token_count event

- **WHEN** The same response is replayed with a cumulative token_count event
- **THEN** the primary total is unchanged and coverage remains visible.

### Requirement: Attribution

The collector SHALL join run, project, task, spec, plan, stage, role and review round through explicit workflow events and agent IDs. Report uncertain or missing matches as unallocated. Include elapsed time, retries, findings, recovery and orchestration where identifiable.

#### Scenario: Two agents overlap using different models

- **WHEN** Two agents overlap using different models
- **THEN** each response counts once under its actual agent without splitting usage solely by elapsed time.

### Requirement: Cost and allowance

Reports SHALL distinguish measured tokens, estimated credits from versioned applicable model, plan and speed rates, and observed account snapshots. Separate reset windows and overlapping account activity. Never infer exact per-agent charges from aggregate changes or assume missing rates are zero.

#### Scenario: A reset occurs during a run with unrelated account activity

- **WHEN** A reset occurs during a run with unrelated account activity
- **THEN** report separate windows and label the comparison inconclusive.

#### Scenario: No rate is published for a model

- **WHEN** a response has measured tokens but no applicable rate
- **THEN** retain the measured counts and report the credit estimate as unavailable.

### Requirement: Verification

The collector SHALL ship synthetic fixtures for mixed efforts, nested sessions, duplicates, malformed data, resets, privacy and interruption. Aggregates SHALL reconcile to distinct responses including the unallocated bucket.

#### Scenario: A fixture has 1000 input including 400 cached and 200 output including 50 reasoning

- **WHEN** A fixture has 1000 input including 400 cached and 200 output including 50 reasoning
- **THEN** the report shows 600 uncached, 400 cached, 200 output and 1200 total.

### Requirement: Optional usage annotations

For meaningful deviations, the workflow SHALL support human and agent observations and hypotheses about complexity, review, infrastructure, changed assumptions, recovery and efficiency. Reuse existing work boundaries without extra agents, obligatory notes or polling. Attach the entry time and available project, run, task, specification, plan, stage, agent, model and effort context. Preserve uncertainty.

#### Scenario: An agent encounters repeated setup failures

- **WHEN** a managed turn has one active activity and the agent records an infrastructure observation
- **THEN** derive the activity from verified scope, record the observation once across identical retries and leave all measured and estimated totals unchanged.

#### Scenario: A person comments after a run

- **WHEN** a person selects a specific activity and supplies a hypothesis about unexpected savings
- **THEN** retain the human attribution, distinguish note time from activity time and leave ambiguous model attribution unallocated.

#### Scenario: The target is uncertain

- **WHEN** active scopes overlap or the selected activity belongs to another run
- **THEN** decline the note without interrupting authorised work.

### Requirement: Annotation privacy

The ledger SHALL accept optional single-line summaries up to 240 characters. Never copy conversation content, logs, source, personal data or secrets. Respect disabled collection and run deletion. Reports SHALL keep annotations apart from measurements and omit text unless expressly requested for one run.

#### Scenario: A report spans projects

- **WHEN** an aggregate report requests note text without one exact run
- **THEN** return only matching annotation metadata and never allocate credits to an explanation.

#### Scenario: Recording is disabled or the run is deleted

- **WHEN** a note targets a deleted run or recording is disabled
- **THEN** reject new notes and ensure deletion of the run removes all associated notes.
