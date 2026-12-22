# Use pull requests for human review

## Why

People need a place to capture a gap without committing to a solution. Maintaining a second copy of a specification in an issue creates extra work and makes it unclear which version was approved. Reviewers need the proposed change, its rationale and evidence that it works.

## What Changes

- Leave GitHub Issues to people. An idea can also start in conversation.
- Keep requirements and approval in the existing local specification process.
- Open verified feature and promotion PRs as ready for review. Link to the specification at the reviewed revision.
- Preserve the existing choice of Markdown or Todoist and the option of local review.

## Capabilities

### New Capabilities

- `github-delivery` — Present tested changes for human review and route approved integrations through pull requests.

## Impact

Draft for discussion. See the [design](design.md) and [requirements and scenarios](specs/github-delivery/spec.md). This change adds no issue management, tracker migration or deployment automation.
