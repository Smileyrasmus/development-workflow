import { annotations, activityId } from './annotations.mjs'
import { estimate } from './rates.mjs'
import { listEvents } from './ledger.mjs'

const dimensions = [
  'projectId',
  'runId',
  'taskId',
  'specId',
  'planId',
  'stage',
  'agentId',
  'parentId',
  'role',
  'round',
  'model',
  'effort',
  'speed',
]
const counters = ['input', 'uncached', 'cached', 'cacheWrite', 'output', 'reasoning', 'total']
const blank = () => Object.fromEntries(counters.map((k) => [k, null]))
function add(target, row) {
  for (const key of counters) if (row[key] != null) target[key] = (target[key] ?? 0) + row[key]
}
export function report(db, filters = {}, rates = [], includeText = false) {
  const measured = blank(),
    groups = new Map(),
    eligibility = []
  let missingModel = 0,
    missingEffort = 0
  const scoped = dimensions.some((k) => k !== 'runId' && filters[k] != null)
  // Run-wide evidence cannot safely be attributed to an individual task or agent.
  const selected = (run) => !scoped && (!filters.runId || filters.runId === run)
  const gaps = db
    ? db
        .prepare('SELECT * FROM gaps')
        .all()
        .filter((g) => selected(g.run))
    : []
  const records = db
    ? db
        .prepare(
          'SELECT r.data row,a.data assignment FROM responses r JOIN assignments a USING(provider,response)',
        )
        .iterate()
    : []
  for (const record of records) {
    const row = JSON.parse(record.row),
      e = JSON.parse(record.assignment)
    const keys = Object.fromEntries(dimensions.map((k) => [k, e[k] ?? row[k] ?? 'unallocated']))
    if (dimensions.some((k) => filters[k] != null && keys[k] !== filters[k])) continue
    if (row.model == null) missingModel++
    if (row.effort == null) missingEffort++
    const id = JSON.stringify(keys)
    const group = groups.get(id) ?? { ...keys, ...blank(), responses: 0, credits: 0 }
    add(group, row)
    add(measured, row)
    const cost = estimate(row, filters.plan, rates)
    group.credits = cost == null || group.credits == null ? null : group.credits + cost
    eligibility.push(cost)
    group.responses++
    groups.set(id, group)
  }
  const windows = new Map()
  for (const { data, run } of db ? db.prepare('SELECT * FROM observations').all() : []) {
    if (!selected(run)) continue
    const s = JSON.parse(data),
      key = s.minutes + ':' + s.reset
    const window = windows.get(key) ?? { minutes: s.minutes, reset: s.reset, first: s, last: s }
    if (Date.parse(s.at) < Date.parse(window.first.at)) window.first = s
    if (Date.parse(s.at) > Date.parse(window.last.at)) window.last = s
    windows.set(key, window)
  }
  const activity = []
  const starts = new Map()
  for (const e of db ? listEvents(db) : []) {
    if (filters.runId && filters.runId !== e.runId) continue
    if (['pause', 'stop'].includes(e.phase)) {
      for (const [key, item] of starts)
        if (item.runId === e.runId) {
          item.elapsedMs = Math.max(0, Date.parse(e.at) - Date.parse(item.at))
          starts.delete(key)
        }
      continue
    }
    const key = JSON.stringify([e.runId, e.agentId])
    const previous = starts.get(key)
    if (previous) previous.elapsedMs = Math.max(0, Date.parse(e.at) - Date.parse(previous.at))
    const item = {
      activityId: activityId(e),
      runId: e.runId,
      agentId: e.agentId,
      stage: e.stage,
      at: e.at,
      retries: e.retries,
      findings: e.findings,
      elapsedMs: null,
    }
    starts.set(key, item)
    if (dimensions.every((k) => filters[k] == null || filters[k] === e[k])) activity.push(item)
  }
  const missingRates = eligibility.filter((x) => x == null).length
  return {
    measured,
    annotations: annotations(db, filters, dimensions, includeText),
    groups: [...groups.values()],
    activity,
    estimated: {
      credits: missingRates || !eligibility.length ? null : eligibility.reduce((a, b) => a + b, 0),
    },
    observed: {
      conclusive: false,
      windows: [...windows.values()].map(({ minutes, reset, first, last }) => ({
        minutes,
        reset,
        changePercent: first.at === last.at ? null : last.used - first.used,
      })),
    },
    coverage: { responses: eligibility.length, missingRates, missingModel, missingEffort, gaps },
  }
}
