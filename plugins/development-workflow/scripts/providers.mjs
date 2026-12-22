import { reopen } from './review.mjs'
export const sections = [
  'Next tasks',
  'Spec approved',
  'Ready to implement',
  'Implementing',
  'Human review',
]
const labels = ['research', 'blocked', 'needs-input']
export function boardPlan({ parentId, name, projects, sections: current }) {
  if (!parentId || !name?.trim()) throw Error('Missing target')
  const matches = projects.filter((p) => p.parentId === parentId && p.name === name)
  if (matches.length > 1) throw Error('Ambiguous child')
  if (!matches.length) return { create: { name, parentId, viewStyle: 'board' } }
  const projectId = matches[0].id
  const names = current.filter((s) => s.projectId === projectId).map((s) => s.name)
  if (new Set(names).size !== names.length) throw Error('Ambiguous sections')
  const add = sections.filter((name) => !names.includes(name)).map((name) => ({ name, projectId }))
  const existing = sections.filter((name) => names.includes(name))
  const conflict = names.some((name, i) => name !== existing[i] || name !== sections[i])
  return { projectId, add, conflict, verified: !conflict && !add.length }
}

export function taskUpdate(task, transition) {
  if (!task.id || task.completed || task.parentId || !sections.includes(task.stage))
    throw Error('Requires selected open top-level task')
  const from = sections.indexOf(task.stage)
  const stage = transition.verdict ? reopen(transition.verdict) : (transition.stage ?? task.stage)
  const to = sections.indexOf(stage)
  if (to < 0 || (to < from && !transition.verdict) || to > from + 1) throw Error('Invalid stage')
  if (
    to > from &&
    (transition.verdict ||
      transition[['specApproved', 'planValidated', 'started', 'verified'][from]] !== true)
  )
    throw Error('Missing transition evidence')
  const keep = (task.labels ?? []).filter((label) => !labels.includes(label))
  if (transition.research) keep.push('research')
  if (transition.blocked) keep.push('blocked')
  if (transition.needsInput) keep.push('needs-input')
  return { id: task.id, stage, labels: keep }
}

export function suggest(tasks, idea) {
  const content = idea.trim()
  if (!content) throw Error('Empty suggestion')
  const prior = tasks.find((t) => t.content.trim().toLowerCase() === content.toLowerCase())
  return prior ? { existing: prior.id } : { create: { content, labels: ['ai-suggestion'] } }
}

export function parseMarkdown(text) {
  let stage = null
  const rows = [],
    ids = new Set()
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('## '))
      stage = sections.includes(line.slice(3).trim()) ? line.slice(3).trim() : null
    const match = line.match(/^- \[([ xX])\] \[([\w.-]+)\] (.+)$/)
    if (!match) continue
    const [, mark, id, content] = match
    if (ids.has(id)) throw Error('Duplicate task ID')
    ids.add(id)
    rows.push({ id, content, stage, completed: mark !== ' ', labels: [] })
  }
  return rows
}
