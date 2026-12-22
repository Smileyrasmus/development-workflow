# From an idea to a reviewed change

## Proposed workflow

Someone notices that setup asks about saved preferences twice. They can mention it in conversation or write a GitHub issue. If they ask the workflow to investigate, the report supplies context. It creates no obligation to implement.

For substantial work, prepare and review the full local OpenSpec change. The human approves the specific requirements revision. Follow the existing planning, test and independent review process. Keep work ordering wherever the project already manages it.

When the implementation reaches human review, present one PR for the outcome. Include the specification in the branch and point to it at the tested commit. Describe what changed, how to try it, test results, risks and rollback. A short “Refs #42” is useful if the person supplied that issue and it is safe to reference. Omit it otherwise.

## Trade-offs

People can keep informal reports open, combine several observations into a single outcome or discard ideas. They retain responsibility for issue housekeeping. A PR can appear in the referenced issue timeline, so omit the reference when that connection would be inappropriate.

By the time a feature or promotion reaches human review, its checks and independent review have passed. Open the PR as ready for review and verify that state on GitHub. Human acceptance and permission to merge remain separate decisions.

## Boundaries

Keep the existing local review path for offline projects. For GitHub delivery, the human’s implementation grant includes publication of that outcome’s verified feature branch and ready PR unless explicitly restricted. Approval of a specification alone does not authorise implementation. Keep promotions and merges separate. Keep the PR description locally while publication is pending. No one needs to set up issue labels, an issue list or a sync service. No changes to branch protection or deployment are proposed.
