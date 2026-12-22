## ADDED Requirements

### Requirement: Project setup

On authorised setup the Todoist adapter SHALL resolve the configured Code projects parent, match the exact child under its ID, create missing projects using parentId and board view, add missing sections in order and verify by rereading. It SHALL preserve existing views and data unless migration is authorised.

#### Scenario: The same child name exists under another parent

- **WHEN** The same child name exists under another parent
- **THEN** ignore that unrelated child and resolve the intended location before writing.

### Requirement: Five sections

Keep the unsectioned backlog and exactly five standard sections for new boards in order: Next tasks, Spec approved, Ready to implement, Implementing, Human review. The agent SHALL require human spec approval, reviewed plans, active execution and technical verification respectively for forward progress beyond Next tasks.

#### Scenario: A plan fails review

- **WHEN** A plan fails review
- **THEN** the task stays in Spec approved without a new planning column.

### Requirement: Labels and rejection

Use @research, @blocked, @needs-input and @ai-suggestion as applicable. Preserve unrelated labels and clear resolved workflow labels. Reopen defects in Implementing, invalid plans in Spec approved and invalid intent in Next tasks. The agent SHALL update only authorised records and reconcile uncertain writes before retrying.

#### Scenario: A decision is needed midway through a plan

- **WHEN** A decision is needed midway through a plan
- **THEN** preserve stage and add @needs-input with a concise decision request.

### Requirement: Human completion

Only a human SHALL complete tasks through native completion. The plugin SHALL NOT complete or automatically reopen them. Report premature completion when the expected integration is absent. Leave technically finished work open for human review.

#### Scenario: A human checks a task before integration

- **WHEN** A human checks a task before integration
- **THEN** flag the mismatch and request direction without changing Git or completion.

### Requirement: Publish an authorised suggestion

The Todoist adapter SHALL map a workflow suggestion to one unsectioned task with @ai-suggestion when publication is authorised. Preserve manual ordering and avoid duplicate records.

#### Scenario: Publication is retried

- **WHEN** a grouped maintenance suggestion already exists in the project after an interrupted write
- **THEN** reuse that record, leave it in the backlog and do not create a second task.
