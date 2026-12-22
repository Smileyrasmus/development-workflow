import fs from 'node:fs'
import { revision } from './lifecycle.mjs'
const text = s => typeof s === 'string' && s.trim().length > 0

export function roleFor(phase) {
  if (!['spec','plan','code'].includes(phase)) throw Error('Unknown review phase')
  const instructions = fs.readFileSync(new URL('../reviewers/' + phase + '.md', import.meta.url), 'utf8')
  if (!text(instructions)) throw Error('Empty reviewer definition')
  return { phase, instructions, version: revision(instructions) }
}

export function validCycles({ cycles, criteria, revision, validationKinds = {} }) {
  if (
    !Array.isArray(cycles) ||
    !validationKinds ||
    typeof validationKinds !== 'object' ||
    Array.isArray(validationKinds)
  )
    return false
  const seen = new Set()
  for (const c of cycles) {
    if (!c || c.revision !== revision || !criteria.includes(c.criterion)) return false
    seen.add(c.criterion)
    const kind = Object.hasOwn(validationKinds, c.criterion)
      ? validationKinds[c.criterion]
      : 'behavior'
    if (kind === 'behavior') {
      if (!text(c.test) || !text(c.failure) || c.expectedFailure !== true || c.passed !== true)
        return false
      continue
    }
    if (c.passed !== true || !text(c.reason) || !text(c.result)) return false
    switch (kind) {
      case 'refactor':
        if (!text(c.baseline)) return false
        break
      case 'visual':
        if (!text(c.visual)) return false
        break
      case 'experiment':
        if (!text(c.baseline) || !text(c.metric)) return false
        break
      case 'documentation':
        break
      default:
        return false
    }
  }
  return criteria.every((id) => seen.has(id))
}

function inventory({spec, capability}, report, flag) {
  if (!text(capability) || !text(spec) || revision(spec) !== report.revision)
    throw Error('Missing or stale specification')
  let fence, requirement, current
  function finish() {
    if (!current) return
    if (!current.trigger) flag('missing-trigger', current.line)
    if (!current.result) flag('missing-result', current.line)
    current = null
  }
  for (const [index, raw] of spec.split(/\r?\n/).entries()) {
    const line = raw.trim()
    if (fence) {
      if (line[0] === fence[0] && line.length >= fence.length &&
          [...line].every(c => c === fence[0])) fence = null
      continue
    }
    const start = line.match(/^(`{3,}|~{3,})/)
    if (start) { fence = start[1]; continue }
    if (/^#{1,4}\s/.test(line)) finish()
    const req = line.match(/^### Requirement:\s*(.+)/)
    if (req) requirement = req[1]
    const scenario = line.match(/^#### Scenario:\s*(.+)/)
    if (scenario) {
      if (!requirement) throw Error('Scenario without requirement')
      const id = [capability, requirement, scenario[1]].join(' / ')
      if (report.units.includes(id)) throw Error('Duplicate scenario: ' + id)
      report.units.push(id)
      current = { line:index+1 }
    }
    if (!current) continue
    const step = line.match(/^[-*]\s+\*\*(WHEN|THEN|AND)\*\*\s+(.+)/i)
    if (!step) continue
    const kind = step[1].toUpperCase()
    if (kind === 'WHEN') {
      if (current.trigger) flag('alternative-trigger', index+1, 'warning')
      current.trigger = true
    }
    if (kind === 'THEN') current.result = true
    if (kind === 'AND' && /^(if|otherwise|when|instead)\b/i.test(step[2]))
      flag('alternative-trigger', index+1, 'warning')
  }
  finish()
  if (fence || !report.units.length) throw Error('Incomplete scenario inventory')
}

function checkPlan({plans,criteria}, report, flag) {
  if (!Array.isArray(plans) || revision(JSON.stringify(plans)) !== report.revision)
    throw Error('Missing or stale plan')
  const seen = new Set()
  for (const [index,p] of plans.entries()) {
    if (!text(p.id) || seen.has(p.id) || !text(p.rollback) || !text(p.inputs) ||
        ![p.steps,p.checks,p.criteria].every(a => Array.isArray(a) && a.length && a.every(text)) ||
        !p.criteria.every(c => criteria.includes(c))) flag('incomplete-plan', p.id || String(index))
    seen.add(p.id)
  }
  const done = new Set()
  while (done.size < seen.size) {
    const ready = plans.find(p => !done.has(p.id) && (p.after ?? []).every(d => done.has(d)))
    if (!ready) { flag('dependency', 'plans'); break }
    done.add(ready.id)
  }
  for (const c of criteria) if (!plans.some(p => p.criteria?.includes(c))) flag('uncovered', c)
}

export function inspectReview(input) {
  const { phase, criteria, checks = [], passed = [] } = input
  const report = { phase, revision: input.revision, definitionVersion: roleFor(phase).version,
    units: [], findings: [] }
  const flag = (check, location, severity='error') => report.findings.push({
    id: check + ':' + location, check, severity, location,
    ...(phase === 'spec' ? {line:location, scenario:report.units.at(-1)} : {}),
  })
  if (!text(input.revision)) throw Error('Missing revision')
  if (phase === 'spec') inventory(input, report, flag)
  else {
    if (!Array.isArray(criteria) || !criteria.length || !criteria.every(text))
      throw Error('Missing criteria')
    report.units = [...criteria]
    if (phase === 'plan') checkPlan(input, report, flag)
    if (phase === 'code' && !validCycles(input)) flag('invalid-cycle','cycles')
  }
  if (![passed,checks].every(a => Array.isArray(a) && a.every(text))) throw Error('Invalid checks')
  for (const name of checks) if (!passed.includes(name)) flag('missing-check',name)
  return report
}
