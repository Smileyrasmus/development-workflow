# Design

The existing readiness and transition helpers compare the spec digest to a supplied approval digest. A matching value alone cannot establish who decided what. Require the agent to verify the source decision before supplying approval, including on direct requests outside queue selection. Preserve existing plan, review, grant and acceptance gates. Do not require a fixed phrase or a human-entered hash.
