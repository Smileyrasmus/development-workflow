import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  inventory,
  migrate,
  compareRuns,
} from '../plugins/development-workflow/scripts/migration.mjs'
const board = {
  projectId: 'target',
  parentId: 'root',
  sections: ['Next tasks', 'Implementing', 'Review', 'Done'],
  tasks: [
    { id: 'a', section: 'Review', evidence: true },
    { id: 'b', section: 'Done' },
    { id: 'c', parentId: 'a', section: 'Review' },
    { id: 'd', section: 'Implementing' },
    { id: 'idea', section: null },
  ],
}
test('dry run preserves legacy state, no inferred acceptance', () => {
  const snapshot = { ...board, runs: [{ status: 'ACTIVE' }], missing: [], agents: [] }
  const original = structuredClone(snapshot)
  const result = migrate(snapshot)
  assert.deepEqual(original, snapshot)
  assert.ok(result.tasks[0].hold)
  assert.ok(result.tasks[1].hold && result.tasks[2].hold && result.tasks[3].hold)
  assert.equal(result.tasks[4].proposed, null)
  assert.equal(result.protectedRuns.length, 1)
  assert.equal(result.retire, false)
  assert.throws(() => migrate({ ...snapshot, projectId: null }))
})
test('unverified evidence blocks retirement', (t) => {
  const before = { gates: ['UX', 'E2E'], recovery: 'verified', rounds: 2, tokens: 100 }
  assert.equal(compareRuns(before, { ...before, gates: ['UX'] }).equivalent, false)
  assert.equal(compareRuns(before, { ...before, recovery: 'unknown' }).equivalent, false)
  assert.equal(compareRuns(before, { ...before, rounds: 1, tokens: 90 }).tokenDelta, -10)
  assert.equal(compareRuns({}, {}).equivalent, false)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'missing evidence '))
  t.after(() => fs.rmSync(root, { recursive: true }))
  const missing = inventory(root)
  assert.ok(missing.missing.includes('AGENTS.md'))
  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'Project instructions')
  assert.ok(!inventory(root).missing.includes('AGENTS.md'))
})

test('approved child retains hierarchy while proposing human review', () => {
  const snapshot = {
    ...board,
    runs: [],
    missing: [],
    agents: [],
    tasks: [...board.tasks, { id: 'verified', parentId: 'a', section: 'Review', evidence: true }],
  }
  const result = migrate(snapshot).tasks.at(-1)
  assert.equal(result.proposed, 'Human review')
  assert.ok(result.hold)
  assert.equal(result.original, 'Review')
  assert.equal(result.parentId, 'a')
})
