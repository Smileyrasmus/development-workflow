import { createHash, randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export const revision = (text) =>
  createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex')
const present = (s) => typeof s === 'string' && s.trim().length > 0
export function investigation({
  depth,
  question,
  evidence,
  stop,
  expensive = false,
  authorised = false,
}) {
  if (!['quick', 'standard', 'deep'].includes(depth) || ![question, evidence, stop].every(present))
    throw Error('Define depth, decision, evidence and stopping point')
  if (expensive && !authorised) throw Error('Experiment needs authority')
  return { depth, question, evidence, stop }
}

// The host verifies the source and persists the decision outside the work item.
// This check binds that evidence to the exact outcome and current draft.
export function approved(item) {
  const d = item?.decision
  return present(item?.id) && present(item.spec) && d?.actor === 'human' &&
    d.decision === 'approved' && d.reviewed === true && present(d.source) &&
    d.outcome === item.id && d.revision === item.revision &&
    item.approval === item.revision && revision(item.spec) === item.revision
}

export function readiness(item, inputs) {
  const blocked = (reason) => ({ ready: false, reason, order: [] })
  if (!approved(item)) return blocked('spec approval')
  if (!item.criteria?.length || !item.plans?.length) return blocked('missing plan or criteria')
  const todo = new Map(),
    order = [],
    covered = new Set()
  for (const p of item.plans) {
    if (!present(p.id) || todo.has(p.id)) return blocked('invalid plan identity')
    if (!present(inputs) || inputs !== p.inputs) return blocked('stale inputs')
    if (
      p.reviewed !== true ||
      !p.steps?.some(present) ||
      !p.checks?.some(present) ||
      !present(p.rollback) ||
      !p.criteria?.length
    )
      return blocked('incomplete or unreviewed plan')
    for (const id of p.criteria) covered.add(id)
    todo.set(p.id, p)
  }
  if (item.criteria.some((id) => !covered.has(id))) return blocked('uncovered criterion')
  while (todo.size) {
    const next = [...todo.values()].find((p) => (p.after ?? []).every((id) => order.includes(id)))
    if (!next) return blocked('missing or cyclic dependency')
    todo.delete(next.id)
    order.push(next.id)
  }
  return { ready: true, order }
}

export function noteMaintenance(root, { area, text }) {
  if (!present(area) || !present(text)) throw Error('Missing maintenance note')
  fs.mkdirSync(root, { recursive: true })
  const file = path.join(root, 'maintenance.json')
  const notes = Object.assign(
    Object.create(null),
    fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {},
  )
  const group = (notes[area.trim()] ??= [])
  if (!group.includes(text.trim())) {
    group.push(text.trim())
    const tmp = file + '.' + randomUUID()
    fs.writeFileSync(tmp, JSON.stringify(notes, null, 2), { flag: 'wx' })
    fs.renameSync(tmp, file)
  }
  return notes
}
