import test from 'node:test'
import { approvedFixture } from './fixtures/approved.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { transition as propose } from '../plugins/development-workflow/scripts/workflow.mjs'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
import { selectNext } from '../plugins/development-workflow/scripts/queue.mjs'
const spec = 'Preserve generated payments',
  hash = revision(spec)
const grant = {
  mode: 'queue',
  selected: [
    { id: 'one', revision: hash },
    { id: 'two', revision: hash },
  ],
}
const transition = (item, event) => propose(item, { grant, ...event })
const first = { ...approvedFixture('one', spec), stage: 'Human review' }
const second = {
  ...approvedFixture('two', spec),
  stage: 'Spec approved',
  criteria: ['history'],
  risk: 'high',
}
const plans = [
  {
    id: 'p',
    steps: ['fix'],
    checks: ['test'],
    criteria: ['history'],
    inputs: 'base',
    rollback: 'revert',
  },
]
import { roleFor } from '../plugins/development-workflow/scripts/reviewer.mjs'
const proof = (phase, rev) => ({
  phase,
  revision: rev,
  author: 'dev',
  cycles: [
    {
      criterion: 'history',
      revision: rev,
      test: 'test',
      failure: 'history changed',
      expectedFailure: true,
      passed: true,
    },
  ],
  checks: ['test'],
  passed: ['test'],
  receipts: [
    {
      reviewer: 'independent',
      phase, definitionVersion: roleFor(phase).version, observations: {history:'verified history'},
      checkedCycles: true,
      revision: rev,
      coverage: ['general'],
      criteria: ['history'],
      verdict: 'APPROVE',
      evidence: 'receipt',
    },
  ],
})
test('unplanned approved work goes all the way to human review without accepting or merging', () => {
  assert.equal(selectNext([first, second], grant).action, 'plan')
  const planHash = revision(JSON.stringify(plans))
  const ready = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans,
    proof: proof('plan', planHash),
  })
  assert.equal(ready.stage, 'Ready to implement')
  assert.equal(selectNext([first, ready], grant).action, 'implement')
  assert.throws(() => transition(ready, { action: 'start', inputs: 'drift' }))
  const active = transition(ready, { action: 'start', inputs: 'base' })
  assert.equal(active.stage, 'Implementing')
  const done = transition(active, {
    action: 'verify',
    inputs: 'base',
    commit: 'tested',
    proof: proof('code', 'tested'),
  })
  assert.equal(done.stage, 'Human review')
  assert.ok(!done.completed && !done.integrated)
  assert.equal(selectNext([first, done], grant).action, 'stop')
  assert.throws(() =>
    transition(active, {
      action: 'verify',
      inputs: 'base',
      commit: 'changed',
      proof: proof('code', 'tested'),
    }),
  )
  assert.throws(() => transition(active, { action: 'complete' }))
  assert.throws(() =>
    transition(second, { action: 'prepare', inputs: 'base', plans, proof: proof('plan', 'old') }),
  )
  assert.throws(() => transition({ ...ready, plans: [] }, { action: 'start', inputs: 'base' }))
})
test('review corrections route to the earliest invalidated stage', () => {
  for (const [verdict, stage] of Object.entries({
    REOPEN_SPEC: 'Next tasks',
    REOPEN_PLAN: 'Spec approved',
    REOPEN_IMPLEMENTATION: 'Implementing',
  })) {
    const result = transition({ ...second, stage: 'Human review' }, { action: 'reject', verdict })
    assert.equal(result.stage, stage)
    if (verdict === 'REOPEN_SPEC') assert.ok(!result.approval)
  }
})

test('verify requires reviewed plans, fresh inputs and every planned check', () => {
  const ready = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans,
    proof: proof('plan', revision(JSON.stringify(plans))),
  })
  const active = transition(ready, { action: 'start', inputs: 'base' })
  const event = {
    action: 'verify',
    commit: 'tested',
    inputs: 'base',
    proof: proof('code', 'tested'),
  }
  for (const change of [
    { plans: undefined },
    { plans: [] },
    { plans: [{ ...plans[0], rollback: 'edited' }] },
    { after: ['gone'] },
  ]) {
    assert.throws(() => transition({ ...active, ...change }, event))
  }
  assert.throws(() => transition(active, { ...event, inputs: 'changed' }))
  assert.throws(() =>
    transition(active, { ...event, proof: { ...event.proof, checks: [], passed: ['tests'] } }),
  )
})
test('unresolved flags survive rejection and blocked verdict parks in place', () => {
  const item = {
    ...second,
    stage: 'Human review',
    labels: ['local', 'research', 'needs-input', 'blocked'],
    stable: true,
  }
  for (const verdict of ['BLOCKED', 'REOPEN_PLAN']) {
    const result = transition(item, { action: 'reject', verdict })
    assert.deepEqual(new Set(result.labels), new Set(item.labels))
    assert.equal(result.stage, verdict === 'BLOCKED' ? item.stage : 'Spec approved')
    assert.ok(!result.stable)
    assert.equal(selectNext([result], grant).action, 'stop')
  }
})

test('plan grant must cover deliverable at start and verify', () => {
  const ready = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans,
    proof: proof('plan', revision(JSON.stringify(plans))),
  })
  const limited = { mode: 'plans', selected: [{ id: second.id, revision: hash, planId: 'wrong' }] }
  assert.throws(() => propose(ready, { action: 'start', inputs: 'base' }))
  assert.throws(() => transition(ready, { action: 'start', inputs: 'base', grant: limited }))
  const active = transition(ready, { action: 'start', inputs: 'base' })
  assert.throws(() =>
    transition(active, {
      action: 'verify',
      inputs: 'base',
      grant: limited,
      commit: 'tested',
      proof: proof('code', 'tested'),
    }),
  )
})

test('implementation-only grant can verify what it starts', () => {
  const ready = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans,
    proof: proof('plan', revision(JSON.stringify(plans))),
  })
  const limited = { ...grant, actions: ['implement'] }
  const active = transition(ready, { action: 'start', inputs: 'base', grant: limited })
  assert.equal(selectNext([active], limited).action, 'stop')
  const event = {
    action: 'verify',
    inputs: 'base',
    grant: limited,
    commit: 'tested',
    proof: proof('code', 'tested'),
  }
  const verified = transition(active, event)
  assert.equal(verified.stage, 'Human review')
  assert.deepEqual(verified.verifiedWith, limited)
  assert.equal(transition(verified, { action: 'reject', verdict: 'REOPEN_IMPLEMENTATION' }).verifiedWith, undefined)
  assert.throws(() => transition({ ...active, startedWith: undefined }, event))
})

test('proof cannot reclassify a behavior change as documentation', () => {
  const ready = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans,
    proof: proof('plan', revision(JSON.stringify(plans))),
  })
  const active = transition(ready, { action: 'start', inputs: 'base' })
  const fake = {
    ...proof('code', 'tested'),
    validationKinds: { history: 'documentation' },
    cycles: [
      { criterion: 'history', revision: 'tested', reason: 'docs', result: 'checked', passed: true },
    ],
  }
  assert.throws(() =>
    transition(active, { action: 'verify', inputs: 'base', commit: 'tested', proof: fake }),
  )
  const verify = (item) =>
    transition(item, { action: 'verify', inputs: 'base', commit: 'tested', proof: fake })
  assert.throws(() => verify({ ...active, validationKinds: fake.validationKinds }))
  const docs = plans.map((p) => ({ ...p, validationKinds: fake.validationKinds }))
  const approved = transition(second, {
    action: 'prepare',
    inputs: 'base',
    plans: docs,
    proof: proof('plan', revision(JSON.stringify(docs))),
  })
  assert.equal(
    verify(transition(approved, { action: 'start', inputs: 'base' })).stage,
    'Human review',
  )
})
