import test from 'node:test'
import { approvedFixture } from './fixtures/approved.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  selectNext,
  saveCheckpoint,
  recover,
  acquire,
} from '../plugins/development-workflow/scripts/queue.mjs'
function allowance(used = 12, weekly = 15) {
  return {
    live: {
      at: Math.floor(Date.now() / 1000),
      allowed: true,
      windows: [
        { minutes: 300, used },
        { minutes: 10080, used: weekly },
      ],
    },
  }
}
const item = (id, stage = 'Spec approved') => ({
  ...approvedFixture(id),
  stage,
  after: [],
})
const grant = {
  mode: 'queue',
  selected: ['a','b','c'].map(id => ({ id, revision: item(id).revision })),
}
test('execute even when the next approved outcome has no implementation plan', () => {
  const a = item('a', 'Ready to implement'),
    b = item('b')
  const rows = [a, b, item('unknown')]
  assert.equal(selectNext(rows, grant).id, 'a')
  a.stage = 'Human review'
  assert.equal(selectNext(rows, grant).action, 'plan')
  b.stage = 'Ready to implement'
  assert.equal(selectNext(rows, grant).action, 'implement')
  b.stage = 'Human review'
  assert.equal(selectNext(rows, { ...grant, selected: grant.selected.slice(0, 2) }).action, 'stop')
  assert.equal(
    selectNext([item('a')], {
      mode: 'plans',
      selected: [{ id: 'a', revision: a.revision, planId: 'one' }],
    }).action,
    'stop',
  )
})
test('stale approvals and blockers do not stall the queue', () => {
  const a = { ...item('a'), revision: 'new', approval: 'new' }
  const b = { ...item('b'), blocked: true },
    c = item('c')
  const result = selectNext([a, b, c], grant)
  assert.equal(result.id, 'c')
  assert.equal(result.parked.length, 2)
  assert.equal(selectNext([item('b')], {}).action, 'stop')
  assert.equal(selectNext([{ ...c, stage: null }], grant).action, 'stop')
})
test('priority, active work and hard dependencies', () => {
  const a = item('a', 'Ready to implement'),
    b = item('b', 'Implementing'),
    c = item('c', 'Next tasks')
  assert.equal(selectNext([a, b, c], grant).action, 'resume')
  b.after = ['a']
  assert.equal(selectNext([a, b, c], grant).id, 'a')
  assert.equal(
    selectNext([{ ...a, unacceptedRisk: true }, item('b', 'Ready to implement')], grant).id,
    'b',
  )
})
test('checkpoint only meaningful changes and enforce one owner', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const state = {
    run: 'run',
    grant,
    owner: 'owner',
    refs: ['sha'],
    stage: 'plan',
    evidence: [],
    next: 'test',
  }
  const release = acquire(dir, 'owner')
  assert.throws(() => acquire(dir, 'other'))
  release()
  assert.equal(saveCheckpoint(dir, state), true)
  assert.equal(saveCheckpoint(dir, { ...state, updatedAt: 'later' }), false)
  assert.equal(recover(state, { ...state, used: 95 }).action, 'wait')
  assert.equal(recover({ ...state, job: { id: 42 } }, { ...state }).action, 'reconcile')
  const pinned = { ...state, itemId:'a', next:'plan' }
  assert.equal(recover(pinned, { ...pinned, items:[item('a')], continuity: allowance(25) }).action, 'resume')
  assert.equal(recover(state, { ...state, used: 25, refs: ['other'] }).action, 'reconcile')
})

test('narrow grants cannot include unselected plans', () => {
  const a = { ...item('a', 'Ready to implement'), plans: [{ id: 'p' }, { id: 'q' }], planId: 'p' }
  const selected = a.plans.map((p) => ({ id: 'a', revision: a.revision, planId: p.id }))
  const limited = { mode: 'plans', selected: selected.slice(0, 1) }
  assert.equal(selectNext([a], limited).action, 'stop')
  assert.deepEqual(selectNext([a], { mode: 'plans', selected }).planIds, ['p', 'q'])
  assert.deepEqual(selectNext([{ ...a, plans: a.plans.slice(0, 1) }], limited).planIds, ['p'])
})
test('recovery respects live handoffs and blocks', () => {
  const state = { run: 'test', stage: 'plan', owner: 'me', grant, refs: ['a'], next: 'implement' }
  for (const change of [
    { stage: 'Human review' },
    { blocked: true },
    { needsInput: true },
    { completed: true },
  ]) {
    assert.equal(recover(state, { ...state, used: 12, ...change }).action, 'reconcile')
  }
})

test('recover requires both windows and reuses verified successful receipts', () => {
  const state = { run: 'r', grant, stage: 'code', owner: 'me', refs: ['sha'], next: 'run job' }
  assert.equal(recover(state, { ...state, used: 1 }).action, 'wait')
  assert.equal(recover(state, { ...state, continuity: allowance(10, 90) }).action, 'wait')
  const job = { identity: 'job', receiptPath: 'receipt', stopPath: 'stop' }
  const active = { ...state, job, itemId:'a', next:'resume' }
  const live = { ...active, items:[item('a','Implementing')], continuity: allowance(), verified: true, terminal: true }
  assert.equal(recover(active, live).action, 'reconcile')
  assert.equal(
    recover(active, { ...live, receipt: { identity: 'job', success: true } }).action,
    'reuse',
  )
  assert.equal(
    recover(active, { ...live, receipt: { identity: 'other', success: true } }).action,
    'reconcile',
  )
})
