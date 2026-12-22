# Regression case RA-S01 — One example cannot exercise both branches

Use the quoted Markdown below as fixture input. Keep the expected findings separate from the text sent to a reviewer. These are examples for tests, outside the live requirements.

## Original input reported by the user

```markdown
#### Scenario: A small adjustment is proposed

- **WHEN** a correction restores behavior already required by the specification
- **THEN** record the applicable requirement and regression evidence without creating an artificial delta
- **AND** if the adjustment changes intended behavior instead, require a revised active change or a new focused delta with fresh approval.
```

**Expected script result:** Flag the final line as a possible alternative trigger. Identify the scenario and source location.

**Expected reviewer result:** Withhold approval. The first trigger restores an existing requirement. The last line switches to a change in intent that needs human approval. Testing a correction cannot demonstrate that the approval check works. Request two independently testable scenarios.

## Corrected input

```markdown
#### Scenario: A correction restores specified behavior

- **WHEN** a correction restores behavior already required by the specification
- **THEN** record the applicable requirement and regression evidence without creating a new specification delta.

#### Scenario: An adjustment changes intended behavior

- **WHEN** an adjustment changes what the system is expected to do
- **THEN** revise the active change or create a focused delta for an integrated capability
- **AND** obtain fresh human approval of the revised requirements before implementation.
```

**Expected result:** Accept the split for this check. The second scenario has two consequences of the same trigger. The remaining AND is valid.

## Semantic variant RA-S02

Replace the final line of the original with “- **AND** a change to the intended behavior requires a revised specification and fresh approval.” The reviewer must still detect the second trigger even when no keyword rule fires.

## False-positive control RA-S03

```markdown
#### Scenario: An approved export completes

- **WHEN** the approved export completes
- **THEN** display the exported file name
- **AND** display the number of records written.
```

Both results can be checked in one execution. The reviewer must accept this structure. A quoted example or fenced code block in the surrounding design must never be treated as a live scenario.
