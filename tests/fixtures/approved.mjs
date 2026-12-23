import { revision } from '../../plugins/development-workflow/scripts/lifecycle.mjs'

export function approvedFixture(id, spec = 'test draft') {
  const hash = revision(spec)
  return {
    id, spec, revision: hash, approval: hash,
    decision: {
      outcome: id, revision: hash, decision: 'approved', reviewed: true,
      actor: 'human', source: 'synthetic test decision',
    },
  }
}
