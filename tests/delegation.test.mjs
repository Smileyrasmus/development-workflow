import test from 'node:test'
import assert from 'node:assert/strict'
import { decide } from '../plugins/development-workflow/scripts/workflow.mjs'
const request = {
  authorized: true,
  role: 'reviewer',
  guidance: 'superpowers',
  controls: { model: true, effort: true },
  available: [{ model: 'example-next', efforts: ['new-effort'] }],
  choice: { model: 'example-next', effort: 'new-effort' },
}
function run(changes = {}, used = 0) {
  const continuity = {
    live: {
      at: Math.floor(Date.now() / 1000),
      allowed: true,
      windows: [
        { minutes: 300, used },
        { minutes: 10080, used: 0 },
      ],
    },
  }
  return decide('dispatch', { ...request, ...changes, continuity })
}
test('accept a new live pair without ranking and expose only explicit spawn fields', () => {
  const { result } = run()
  assert.equal(result.action, 'dispatch')
  assert.deepEqual(result.options, {
    fork_turns: 'none',
    model: 'example-next',
    reasoning_effort: 'new-effort',
  })
  assert.equal(run({}, 100).action, 'stop')
  assert.equal(run({ authorized: false }).result.action, 'park')
})
test('reject stale, absent or incompatible choices rather than silently inheriting', () => {
  for (const choice of [
    {},
    { model: 'old', effort: 'new-effort' },
    { model: 'example-next' },
    { model: 'example-next', effort: 'old' },
  ]) {
    const { result } = run({ choice })
    assert.equal(result.action, 'reselect')
    assert.equal(result.options, undefined)
  }
  assert.equal(run({ available: [] }).result.action, 'park')
  assert.equal(run({ guidance: undefined }).result.action, 'park')
})
test('project constraints take precedence without expanding host permissions', () => {
  const requirements = { model: 'project-model', effort: 'required' }
  assert.equal(run({ requirements }).result.action, 'park')
  const available = [...request.available, { model: 'project-model', efforts: ['required'] }]
  assert.equal(run({ requirements, available }).result.action, 'reselect')
  assert.equal(run({ requirements, available, choice: requirements }).result.action, 'dispatch')
  assert.equal(
    run({ requirements, available, controls: { model: false, effort: false } }).result.action,
    'park',
  )
})
test('unavailable guidance or partial controls are explicit and preserve supported choices', () => {
  for (const guidance of ['missing', 'incompatible']) {
    const { result } = run({ guidance, controls: { model: true, effort: false } })
    assert.equal(result.action, 'dispatch')
    assert.ok(result.warnings.length >= 2)
    assert.deepEqual(result.options, { fork_turns: 'none', model: 'example-next' })
  }
  assert.equal(
    run({ controls: { model: false, effort: true }, efforts: ['new-effort'] }).result.options
      .reasoning_effort,
    'new-effort',
  )
  assert.deepEqual(run({ controls: { model: false, effort: false } }).result.options, {
    fork_turns: 'none',
  })
  assert.equal(run({ controls: {} }).result.action, 'park')
})

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { readBatch } from '../plugins/development-workflow/scripts/usage/reader.mjs'
import { openLedger, ingest } from '../plugins/development-workflow/scripts/usage/ledger.mjs'
import { report } from '../plugins/development-workflow/scripts/usage/report.mjs'
import { reviewGate } from '../plugins/development-workflow/scripts/review.mjs'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
import { roleFor } from '../plugins/development-workflow/scripts/reviewer.mjs'
test('model selection never grants independent or specialist approval', () => {
  const plans = [{id:'p',inputs:'base',criteria:['behavior'],steps:['do'],checks:['test'],rollback:'undo'}]
  const scope = {
    phase: 'plan',
    risk: 'complex',
    plans, revision: revision(JSON.stringify(plans)),
    author: 'worker',
    criteria: ['behavior'],
    required: ['specialist'],
  }
  const receipt = {
    revision: scope.revision, phase:'plan', definitionVersion:roleFor('plan').version,
    observations:{behavior:'tested'},
    criteria: scope.criteria,
    evidence: 'tested',
    reviewer: 'independent',
    verdict: 'APPROVE',
    coverage: ['general', 'specialist'],
  }
  assert.equal(reviewGate({ ...scope, receipts: [receipt] }).ready, true)
  for (const change of [{ reviewer: 'worker' }, { coverage: ['general'] }, { coverage: [] }]) {
    assert.equal(
      reviewGate({ ...scope, receipts: [{ ...receipt, ...change, ...request.choice }] }).ready,
      false,
    )
  }
})
function recorded(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'delegation-'))
  const db = openLedger(':memory:')
  t.after(() => {
    db.close()
    fs.rmSync(dir, { recursive: true })
  })
  const file = path.join(dir, 'sample')
  const at = '2026-12-21T12:00:00Z'
  const record = (type, payload) => JSON.stringify({ type, payload, timestamp: at })
  const response = (id, fields = {}) =>
    record('token_usage_record', {
      turn_id: 't',
      response_id: id,
      usage: { input_tokens: 2, output_tokens: 1 },
      ...fields,
    })
  fs.writeFileSync(
    file,
    [
      record('session_meta', { id: 'parent' }),
      record('turn_context', { turn_id: 't', model: 'parent-model', effort: 'parent-effort' }),
      response('p'),
      response('a', { session_id: 'child', model: 'child-model' }),
      record('session_meta', { id: 'child' }),
      response('b'),
      record('turn_context', { turn_id: 't', model: 'context', effort: 'context' }),
      response('c', { model: 'observed', effort: 'observed' }),
      response('d', { reasoning_effort: 'alternate' }),
    ].join('\n') + '\n',
  )
  const base = { runId: 'job', projectId: 'demo', turnId: 't', stage: 'review', at }
  const events = [
    { ...base, phase: 'start', agentId: 'root', sessionId: 'parent' },
    {
      ...base,
      phase: 'delegate',
      agentId: 'reviewer',
      sessionId: 'child',
      parentId: 'root',
      model: 'requested',
      effort: 'requested',
    },
  ]
  ingest(db, { ...readBatch(file), events, source: 'one' })
  return report(db, { agentId: 'reviewer' })
}
test('observed child effort takes precedence over context and requested values', (t) => {
  const view = recorded(t)
  assert.equal(view.measured.total, 12)
  assert.equal(view.groups.find((g) => g.model === 'observed').effort, 'observed')
  assert.ok(view.groups.some((g) => g.effort === 'alternate'))
})
test('matching turn IDs in different sessions never copy parent metadata', (t) => {
  const view = recorded(t)
  assert.equal(view.groups.find((g) => g.model === 'child-model').effort, 'unallocated')
  assert.equal(view.groups.filter((g) => g.model === 'unallocated').length, 1)
  assert.equal(view.coverage.missingModel, 1)
  assert.equal(view.coverage.missingEffort, 2)
})
test('packaged workflow invokes upstream guidance and preflight for every delegation', () => {
  const read = (name) =>
    fs.readFileSync('plugins/development-workflow/skills/development-workflow/' + name, 'utf8')
  assert.match(read('SKILL.md'), /workflow.mjs dispatch/)
  assert.match(read('references/compatibility.md'), /list_agent_models/)
  assert.match(read('references/review.md'), /dispatch/)
  assert.match(read('references/accounting.md'), /missingEffort/)
})

test('foreign turn context never replaces a local child context', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'context-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = path.join(dir, 'sample')
  const rows = [
    ['session_meta', { id: 'child' }],
    ['turn_context', { turn_id: 't', model: 'child-model', effort: 'observed' }],
    ['turn_context', { turn_id: 't', session_id: 'other', model: 'foreign', effort: 'other' }],
    [
      'token_usage_record',
      { turn_id: 't', response_id: 'a', usage: { input_tokens: 1, output_tokens: 1 } },
    ],
    [
      'token_usage_record',
      {
        turn_id: 't',
        session_id: 'other',
        response_id: 'b',
        usage: { input_tokens: 1, output_tokens: 1 },
      },
    ],
  ]
  fs.writeFileSync(
    file,
    rows
      .map(([type, payload]) =>
        JSON.stringify({ type, payload, timestamp: '2026-12-21T12:00:00Z' }),
      )
      .join('\n') + '\n',
  )
  const [child, foreign] = readBatch(file).rows
  assert.equal(child.model, 'child-model')
  assert.equal(child.effort, 'observed')
  assert.equal(foreign.threadId, null)
})

test('shared session threads keep context across cursor reads only for matching thread', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thread-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = path.join(dir, 'sample')
  const append = (type, payload) =>
    fs.appendFileSync(
      file,
      JSON.stringify({ type, payload, timestamp: '2026-12-21T12:00:00Z' }) + '\n',
    )
  const meta = (id) => append('session_meta', { id, session_id: 's' })
  const response = (id, thread_id) =>
    append('token_usage_record', {
      thread_id,
      session_id: 's',
      turn_id: 't',
      response_id: id,
      usage: { input_tokens: 1, output_tokens: 1 },
    })
  meta('parent')
  append('turn_context', { turn_id: 't', model: 'parent-model', effort: 'parent-effort' })
  const cursor = readBatch(file).next
  response('a', 'child')
  append('turn_context', { thread_id: 'child', turn_id: 't', model: 'foreign' })
  response('b')
  meta('child')
  response('c')
  const [a, b, c] = readBatch(file, cursor).rows
  assert.equal(a.effort, null)
  assert.equal(a.model, null)
  assert.equal(b.threadId, 'parent')
  assert.equal(b.model, 'parent-model')
  assert.equal(c.model, null)
  assert.equal(c.threadId, 'child')
})
test('same-session delegated responses only count toward the registered thread', () => {
  const db = openLedger(':memory:')
  try {
    const at = '2026-12-21T12:00:00Z'
    const event = {
      runId: 'shared',
      projectId: 'demo',
      sessionId: 's',
      threadId: 'parent',
      turnId: 't',
      phase: 'start',
      agentId: 'root',
      at,
    }
    const row = {
      provider: 'codex',
      sessionId: 's',
      threadId: 'child',
      turnId: 't',
      responseId: 'a',
      at,
      total: 3,
    }
    ingest(db, { source: 'shared', next: {}, events: [event], rows: [row] })
    assert.equal(report(db).measured.total, null)
    ingest(db, {
      source: 'shared',
      next: {},
      events: [
        { ...event, phase: 'delegate', threadId: 'child', parentId: 'root', agentId: 'child' },
      ],
      rows: [row],
    })
    assert.equal(report(db, { agentId: 'child' }).measured.total, 3)
  } finally {
    db.close()
  }
})

test('a child sharing turn and session still collects its first responses', (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'child-'))
  t.after(() => fs.rmSync(home, { recursive: true }))
  fs.mkdirSync(path.join(home, 'sessions'))
  for (const id of ['root', 'child']) {
    const timestamp = '2026-12-21T12:00:00Z'
    const records = [
      ['session_meta', { id, session_id: 's' }],
      ['event_msg', { type: 'task_started', turn_id: 't' }],
      ['turn_context', { turn_id: 't', model: id }],
      [
        'token_usage_record',
        { turn_id: 't', response_id: id, usage: { input_tokens: 1, output_tokens: 1 } },
      ],
    ]
    fs.writeFileSync(
      path.join(home, 'sessions', 'sample-' + id + '.jsonl'),
      records.map(([type, payload]) => JSON.stringify({ type, payload, timestamp })).join('\n') +
        '\n',
    )
    const args = {
      runId: 'shared',
      projectId: 'demo',
      agentId: id,
      parentId: id === 'child' ? 'root' : undefined,
    }
    const r = spawnSync(
      process.execPath,
      [
        'plugins/development-workflow/scripts/usage/cli.mjs',
        id === 'root' ? 'start' : 'delegate',
        JSON.stringify(args),
      ],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          CODEX_HOME: home,
          CODEX_THREAD_ID: id,
          CODEX_SESSION_ID: 's',
          WORKFLOW_DATA: home,
        },
      },
    )
    assert.equal(JSON.parse(r.stdout).added, 1, id)
  }
})

test('RA1 dispatch binds a phase definition only after authorization', () => {
  for (const phase of ['spec','plan','code']) {
    assert.deepEqual(run({phase}).result.definition,roleFor(phase))
    assert.equal(run({phase,authorized:false}).result.definition,undefined)
  }
  assert.equal(run({phase:'missing'}).result.action,'park')
})
