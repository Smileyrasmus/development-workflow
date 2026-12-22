import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  boardPlan,
  taskUpdate,
  suggest,
  parseMarkdown,
  sections,
} from '../plugins/development-workflow/scripts/providers.mjs'
test('match exact parent and use missing sections only', () => {
  const snapshot = {
    parentId: 'p',
    name: 'Test',
    projects: [{ id: 'a', name: 'Test', parentId: 'elsewhere' }],
    sections: [],
  }
  assert.deepEqual(boardPlan(snapshot).create, { name: 'Test', parentId: 'p', viewStyle: 'board' })
  snapshot.projects.push({ name: 'Test', id: 'local', parentId: 'p' })
  snapshot.sections = [{ projectId: 'local', name: sections[0], id: 's' }]
  assert.equal(boardPlan(snapshot).add.length, 4)
  snapshot.projects.push({ ...snapshot.projects[1], id: 'dup' })
  assert.throws(() => boardPlan(snapshot))
})
test('forward and reverse gates, no completed task writes', () => {
  const t = { id: 'a', stage: sections[1], labels: ['personal', 'blocked'] }
  assert.throws(() => taskUpdate(t, { stage: sections[2] }))
  assert.equal(taskUpdate(t, { stage: sections[2], planValidated: true }).stage, sections[2])
  assert.deepEqual(taskUpdate(t, { needsInput: true }).labels, ['personal', 'needs-input'])
  assert.equal(
    taskUpdate({ ...t, stage: sections[4] }, { verdict: 'REOPEN_IMPLEMENTATION' }).stage,
    sections[3],
  )
  assert.throws(() => taskUpdate({ ...t, completed: true }, { stage: sections[0] }))
  assert.throws(() => taskUpdate(t, { stage: 'Done' }))
  assert.throws(() => taskUpdate({ ...t, parentId: 'x' }, { stage: sections[0] }))
})
test('Markdown order, human completion and suggestion retry', () => {
  const rows = parseMarkdown('## Next tasks\n- [ ] [B] Investigate\n- [x] [A] Accepted')
  assert.deepEqual(
    rows.map((r) => r.id),
    ['B', 'A'],
  )
  assert.equal(rows[1].completed, true)
  assert.equal(suggest([{ id: 'b', content: 'Align exports' }], ' align exports ').existing, 'b')
  assert.deepEqual(suggest([], 'Align exports').create.labels, ['ai-suggestion'])
})
