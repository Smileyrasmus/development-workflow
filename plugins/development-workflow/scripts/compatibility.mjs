export function checkCompanion(observed, expected) {
  const version = observed?.version ?? null
  const fail = (reason) => ({ version, compatible: false, reason })
  if (!version || version !== expected.version) return fail('missing or untested version')
  if (!observed.evidence?.trim()) return fail('missing rehearsal evidence')
  for (const key of ['specs', 'plans', 'approvals', 'worktree']) {
    if (observed[key] !== expected[key]) return fail('unexpected ' + key)
  }
  return { version, compatible: true, reason: 'verified' }
}

// The coordinator selects a candidate. This preflight only validates live options.
const label = (value) => typeof value === 'string' && value.trim() !== '' && value === value.trim()
export function prepareDispatch({
  authorized,
  role,
  guidance,
  controls,
  available,
  efforts,
  choice,
  requirements = {},
}) {
  const warnings = []
  const hold = (reason, action = 'park') => ({ action, reason, warnings })
  if (authorized !== true || !label(role))
    return hold('Confirm delegation authority and responsibility')
  if (!['superpowers', 'missing', 'incompatible'].includes(guidance))
    return hold('Check current companion guidance')
  if (guidance !== 'superpowers') warnings.push('Superpowers guidance ' + guidance)
  if (
    !requirements ||
    typeof requirements !== 'object' ||
    Array.isArray(requirements) ||
    Object.keys(requirements).some(
      (key) => !['model', 'effort'].includes(key) || !label(requirements[key]),
    )
  )
    return hold('Resolve repository requirements')
  for (const field of ['model', 'effort']) {
    if (typeof controls?.[field] !== 'boolean') return hold('Verify host controls')
    if (!controls[field]) {
      if (requirements[field]) return hold('Cannot enforce required ' + field)
      warnings.push('Host controls ' + field)
    }
  }
  const candidates = controls.model ? available : [{ efforts }]
  if (!Array.isArray(candidates)) return hold('Inspect live choices')
  const viable = candidates.filter((entry) => {
    if (
      controls.model &&
      (!label(entry?.model) || (requirements.model && entry.model !== requirements.model))
    )
      return false
    if (!controls.effort) return true
    return (
      Array.isArray(entry.efforts) &&
      entry.efforts.some((e) => label(e) && (!requirements.effort || e === requirements.effort))
    )
  })
  if (!viable.length) return hold('No supported choice meets the requirements')
  const matches = viable.some(
    (entry) =>
      (!controls.model || entry.model === choice?.model) &&
      (!controls.effort ||
        (label(choice?.effort) &&
          entry.efforts.includes(choice.effort) &&
          (!requirements.effort || requirements.effort === choice.effort))),
  )
  if (!matches) return hold('Refresh choices and consult guidance again', 'reselect')
  const options = { fork_turns: 'none' }
  if (controls.model) options.model = choice.model
  if (controls.effort) options.reasoning_effort = choice.effort
  return { action: 'dispatch', options, warnings }
}
