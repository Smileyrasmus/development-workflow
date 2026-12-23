import test from 'node:test'
import { approvedFixture } from './fixtures/approved.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  readiness,
  noteMaintenance,
  investigation,
} from '../plugins/development-workflow/scripts/lifecycle.mjs'
test('bind approval, evidence, dependency order and coverage to content', () => {
  const item = {
    ...approvedFixture('work', 'input'),
    criteria: ['a', 'b'],
    plans: [
      { id: 'one', criteria: ['a'], after: [] },
      { id: 'two', criteria: ['b'], after: ['one'] },
    ].map((p) => ({
      ...p,
      steps: ['change'],
      checks: ['test'],
      rollback: 'undo',
      inputs: 'a1',
      reviewed: true,
    })),
  }
  assert.deepEqual(readiness(item, 'a1').order, ['one', 'two'])
  assert.equal(readiness(item, 'a1').ready, true)
  assert.equal(readiness({ ...item, spec: 'new' }, 'a1').ready, false)
  assert.equal(readiness(item, 'a2').ready, false)
  assert.equal(readiness({ ...item, criteria: ['c'] }, 'a1').ready, false)
  item.plans[0].after = ['two']
  assert.equal(readiness(item, 'a1').ready, false)
  item.plans[0].id = 'two'
  assert.equal(readiness(item, 'a1').ready, false)
})
test('investigations and provider-free notes have boundaries', (t) => {
  assert.throws(() => investigation({ depth: 'deep' }))
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const entry = { area: 'export', text: 'Align labels' }
  noteMaintenance(dir, entry)
  noteMaintenance(dir, entry)
  assert.deepEqual(noteMaintenance(dir, { ...entry, text: 'Align formats' }).export, [
    'Align labels',
    'Align formats',
  ])
})
