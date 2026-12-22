import { digest } from './reader.mjs'
import { listEvents, transaction } from './ledger.mjs'
import { matchScope } from './scope.mjs'

const categories = [
  'complexity',
  'review',
  'infrastructure',
  'assumption',
  'recovery',
  'efficiency',
]
const allowed = ['runId', 'activityId', 'author', 'category', 'kind', 'text']
const invalid = () => ({
  warning: 'Check note fields, privacy and activity scope.',
  workflowContinues: true,
})
export const activityId = (event) => digest(JSON.stringify(event))

// Reject common sensitive patterns. Authors still need to review the summary.
function safe(text) {
  return (
    typeof text === 'string' &&
    text.trim().length > 0 &&
    [...text].length <= 240 &&
    !/[\p{C}\p{Zl}\p{Zp}\\/@$£€{}<>]|[a-z]:\\|\b(?:password|passwd|secret|token|key|authorization|credential|api[-_ ]?key)\s*[:=]|\bbearer\s|[\w-]{32,}/iu.test(
      text,
    )
  )
}

export function annotate(db, args, meta, pending = []) {
  const { runId, activityId: target, author, category, kind, text } = args
  if (
    Object.keys(args).some((k) => !allowed.includes(k)) ||
    !runId ||
    !categories.includes(category) ||
    !['agent', 'human'].includes(author) ||
    !['observation', 'hypothesis'].includes(kind) ||
    (text !== undefined && !safe(text))
  )
    return invalid()
  return transaction(db, () => {
    const at = new Date().toISOString()
    const events = listEvents(db)
    let event
    if (target !== undefined) {
      if (author !== 'human') return invalid()
      event = events.find(
        (e) =>
          e.runId === runId &&
          ['start', 'resume', 'delegate'].includes(e.phase) &&
          activityId(e) === target,
      )
    } else if (meta) {
      event = matchScope(events, {
        sessionId: meta.session,
        threadId: meta.thread,
        turnId: meta.active.id,
        at,
      }).event
    }
    if (!event || event.runId !== runId) return invalid()
    const data = JSON.stringify(event)
    const { id } = db.prepare('SELECT id FROM events WHERE data=?').get(data)
    const context = {}
    const fields = ['model', 'effort', 'speed']
    for (const key of fields) context[key] = meta?.context[key] ?? null
    // Only infer a missing dimension if responses from this exact activity agree.
    // Reading pending rows here must not move the collector cursor.
    const missing = fields.filter((k) => context[k] == null)
    if (missing.length) {
      const values = new Map(missing.map((k) => [k, new Set()]))
      function observe(row) {
        for (const [key, set] of values) set.add(row[key] ?? null)
      }
      const assigned = db.prepare(
        'SELECT r.data FROM assignments a JOIN responses r USING(provider,response) WHERE a.run=? AND a.data=?',
      )
      for (const row of assigned.iterate(runId, data)) observe(JSON.parse(row.data))
      for (const row of pending) {
        if (Date.parse(row.at) <= Date.parse(at) && matchScope(events, row).event === event)
          observe(row)
      }
      for (const [key, set] of values) if (set.size === 1) context[key] = set.values().next().value
    }
    const note = { author, category, kind, text: text?.trim() }
    const key = digest(JSON.stringify(note))
    const result = db
      .prepare(
        'INSERT INTO annotations(event,identity,data) VALUES(?,?,?) ON CONFLICT(event,identity) DO NOTHING',
      )
      .run(id, key, JSON.stringify({ ...note, ...context, at }))
    return { added: Number(result.changes) }
  })
}

export function annotations(db, filters, dimensions, includeText) {
  const results = []
  if (!db) return results
  const rows = db
    .prepare(
      'SELECT e.data event,n.data note FROM annotations n JOIN events e ON e.id=n.event ORDER BY n.rowid',
    )
    .iterate()
  for (const row of rows) {
    const event = JSON.parse(row.event)
    const { text, ...note } = JSON.parse(row.note)
    const keys = Object.fromEntries(
      dimensions.map((k) => [k, event[k] ?? note[k] ?? 'unallocated']),
    )
    if (dimensions.some((k) => filters[k] != null && keys[k] !== filters[k])) continue
    const item = { ...note, ...keys, activityId: activityId(event), activityAt: event.at }
    if (includeText === true && filters.runId === event.runId && text) item.text = text
    results.push(item)
  }
  return results
}
