import { inspectReview, validCycles } from './reviewer.mjs'

const destinations = new Map([
  ['REOPEN_SPEC', 'Next tasks'],
  ['REOPEN_PLAN', 'Spec approved'],
  ['REOPEN_IMPLEMENTATION', 'Implementing'],
])
export const reopen = (verdict) => destinations.get(verdict) ?? 'park'
const text = (v) => typeof v === 'string' && v.trim().length > 0
const block = (reason, action = 'park') => ({ ready: false, action, reason })

function checkCoverage(request, accepted) {
  let report
  try {
    report = inspectReview(request)
  } catch (error) {
    return block(error.message)
  }
  for (const finding of report.findings) {
    if (finding.severity === 'error') return block(finding.check)
    const reviewers = accepted.length ? accepted : [request]
    if (!reviewers.some(r => text(r.dispositions?.[finding.id])))
      return block('Undisposed warning: ' + finding.id)
  }
  if (!accepted.length) return
  for (const r of accepted) {
    if (r.phase !== request.phase || r.definitionVersion !== report.definitionVersion)
      return block('Reviewer definition or phase mismatch')
  }
  for (const id of report.units) {
    if (!accepted.some(r => (request.phase === 'spec' || r.criteria.includes(id)) &&
        Object.hasOwn(r.observations ?? {}, id) && text(r.observations[id])))
      return block('Missing observation: ' + id)
  }
}

export function reviewGate(request) {
  const {
    phase,
    risk,
    author,
    revision,
    criteria = [],
    checks = [],
    passed = [],
    receipts = [],
    required = [],
  } = request
  if (
    !['spec', 'plan', 'code'].includes(phase) ||
    !text(author) ||
    !text(revision) ||
    ![criteria, checks, passed, required].every(
      (list) => Array.isArray(list) && list.every(text),
    ) ||
    !Array.isArray(receipts) ||
    !criteria.length
  )
    return block('scope missing')
  const risky = risk !== 'routine'
  const independent = phase === 'code' ? request.meaningful !== false : risky
  const roles = new Set(required)
  if (independent) roles.add('general')
  const checked = new Set()
  const covered = new Set()
  const blockers = []
  const accepted = []
  for (const r of receipts) {
    if (r.revision !== revision) continue
    if (!['APPROVE', 'APPROVE_WITH_ADVISORY'].includes(r.verdict)) {
      if (r.attempts >= 2 && !text(r.newEvidence) && !text(r.newApproach))
        return block('reassess recurring blocker')
      blockers.push(reopen(r.verdict))
      continue
    }
    if (!text(r.reviewer) || r.reviewer === author || !text(r.evidence) || !r.criteria?.length)
      continue
    if (
      !Array.isArray(r.criteria) ||
      !r.criteria.every((id) => criteria.includes(id)) ||
      !Array.isArray(r.coverage)
    )
      continue
    accepted.push(r)
    for (const role of r.coverage) roles.delete(role)
    for (const id of r.criteria) {
      covered.add(id)
      if (r.checkedCycles === true) checked.add(id)
    }
  }
  for (const action of ['park', 'Next tasks', 'Spec approved', 'Implementing'])
    if (blockers.includes(action)) return block('open finding', action)
  if (phase === 'code') {
    if (!validCycles(request)) return block('missing or invalid validation cycle')
    if ((independent || required.length) && criteria.some((id) => !checked.has(id)))
      return block('validation cycles not independently checked')
  }
  if (checks.some((check) => !passed.includes(check))) return block('missing mandatory check')
  if (roles.size) return block('missing independent coverage: ' + [...roles].join(', '))
  if (independent || required.length) {
    if (criteria.some((id) => !covered.has(id))) return block('unverified criterion')
  } else if (request.selfChecked !== true) return block('self-check required')
  const missing = checkCoverage(request, independent || required.length ? accepted : [])
  if (missing) return missing
  return {
    ready: true,
    action:
      phase === 'spec'
        ? 'request approval'
        : phase === 'plan'
          ? 'Ready to implement'
          : 'Human review',
  }
}
