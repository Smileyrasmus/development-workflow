import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'

const runId = 'example'
const note = {
  runId,
  author: 'agent',
  category: 'review',
  kind: 'observation',
  text: 'Two corrections required.',
}
function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'annotations-'))
  t.after(() => fs.rmSync(home, { recursive: true }))
  fs.mkdirSync(path.join(home, 'sessions'))
  const file = path.join(home, 'sessions', 'rollout-host.jsonl')
  const emit = (type, payload) =>
    fs.appendFileSync(
      file,
      JSON.stringify({ timestamp: new Date().toISOString(), type, payload }) + '\n',
    )
  emit('session_meta', { id: 'host' })
  emit('event_msg', { type: 'task_started', turn_id: 't' })
  emit('turn_context', { turn_id: 't', model: 'local', effort: 'high' })
  const env = {
    ...process.env,
    CODEX_HOME: home,
    CODEX_THREAD_ID: 'host',
    CODEX_SESSION_ID: 'host',
    WORKFLOW_DATA: home,
  }
  const call = (cmd, data = {}) => {
    const result = spawnSync(
      process.execPath,
      [
        'plugins/development-workflow/scripts/usage/cli.mjs',
        cmd,
        cmd === 'annotate' ? '-' : JSON.stringify(data),
      ],
      { env, input: JSON.stringify(data), encoding: 'utf8' },
    )
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout)
  }
  const args = {
    runId,
    projectId: 'demo',
    stage: 'implementation',
    specId: 's',
    taskId: 't',
    planId: 'p',
    agentId: 'root',
    round: 2,
  }
  const dbFile = path.join(home, 'usage.sqlite')
  return { call, args, dbFile, emit }
}
test('live notes inherit verified context, retry safely and never alter accounting', (t) => {
  const { call, args, emit } = fixture(t)
  assert.ok(call('annotate', note).warning)
  call('start', args)
  const before = call('report')
  assert.equal(call('annotate', note).added, 1)
  assert.equal(call('annotate', note).added, 0)
  const after = call('report')
  assert.deepEqual(after.measured, before.measured)
  assert.deepEqual(after.activity, before.activity)
  assert.deepEqual(after.estimated, before.estimated)
  assert.equal(after.annotations.length, 1)
  assert.ok(!JSON.stringify(after).includes(note.text))
  for (const [key, value] of Object.entries({ ...args, model: 'local', effort: 'high' }))
    assert.equal(after.annotations[0][key], value)
  assert.ok(!JSON.stringify(call('report', { includeText: true })).includes(note.text))
  assert.equal(
    call('report', { filters: { runId }, includeText: true }).annotations[0].text,
    note.text,
  )
  for (const filters of [
    { stage: 'plan' },
    { agentId: 'other' },
    { model: 'other' },
    { runId: 'other' },
  ])
    assert.deepEqual(call('report', { filters }).annotations, [])
  emit('token_usage_record', {
    turn_id: 't',
    response_id: 'first',
    usage: { input_tokens: 2, output_tokens: 1 },
  })
  call('pause', args)
  assert.ok(call('annotate', note).warning)
  assert.equal(call('report').measured.total, 3)
})
test('human notes on an exact historical activity retain provenance and delete with run', (t) => {
  const { call, args, dbFile } = fixture(t)
  const old = new DatabaseSync(dbFile)
  old.exec(fs.readFileSync('plugins/development-workflow/scripts/usage/schema.sql', 'utf8'))
  old.close()
  call('import', {
    ...args,
    confirm: runId,
    file: path.resolve('tests/fixtures/usage/records.jsonl'),
    turnId: 't',
    sessionId: 's',
    at: '2026-12-21T12:00:00Z',
    until: '2026-12-21T12:01:00Z',
  })
  const before = call('report')
  assert.ok(before.activity[0].activityId)
  const human = {
    runId,
    activityId: before.activity[0].activityId,
    author: 'human',
    kind: 'hypothesis',
    category: 'complexity',
  }
  assert.ok(call('annotate', { ...human, runId: 'different' }).warning)
  assert.ok(call('annotate', { ...human, author: 'agent' }).warning)
  assert.equal(call('annotate', human).added, 1)
  const after = call('report')
  assert.equal(after.measured.total, 1200)
  assert.deepEqual(after.groups, before.groups)
  assert.equal(after.annotations[0].model, 'test')
  assert.equal(after.annotations[0].effort, 'low')
  assert.equal(after.annotations[0].kind, 'hypothesis')
  assert.equal(after.annotations[0].author, 'human')
  call('delete', { runId, confirm: runId })
  assert.deepEqual(call('report').annotations, [])
  assert.ok(call('annotate', human).warning)
  const db = new DatabaseSync(dbFile)
  assert.equal(db.prepare('SELECT count(*) n FROM annotations').get().n, 0)
  db.close()
})
test('reject unsafe or ambiguous notes and respect disabled recording', (t) => {
  const { call, args } = fixture(t)
  call('start', args)
  for (const change of [
    { stage: 'forged' },
    { author: 'bot' },
    { category: 'made-up' },
    { kind: 'fact' },
    { text: 'x'.repeat(241) },
    { text: 'C:\\private\\test' },
    { text: 'one\ntwo' },
    { text: 'password=123' },
    { text: 'https://example.org' },
    { runId: 'other' },
  ]) {
    assert.ok(call('annotate', { ...note, ...change }).warning)
  }
  call('disable')
  assert.ok(call('annotate', note).disabled)
  call('enable')
  assert.ok(call('annotate', note).warning)
  assert.deepEqual(call('report').annotations, [])
})

test('use available response model when live turn lacks one and keep mixed history unallocated', (t) => {
  const { call, args, emit } = fixture(t)
  emit('turn_context', { turn_id: 't', effort: 'medium' })
  call('start', args)
  const respond = (model) =>
    emit('token_usage_record', {
      turn_id: 't',
      model,
      response_id: model,
      usage: { input_tokens: 10, output_tokens: 2 },
    })
  respond('first')
  assert.equal(call('annotate', note).added, 1)
  const initial = call('report')
  assert.equal(initial.annotations[0].model, 'first')
  assert.equal(initial.measured.total, null)
  call('collect', { runId })
  assert.equal(call('annotate', { ...note, category: 'recovery' }).added, 1)
  assert.equal(call('report').annotations[1].model, 'first')
  respond('second')
  call('stop', args)
  assert.equal(
    call('annotate', { ...note, author: 'human', activityId: initial.activity[0].activityId })
      .added,
    1,
  )
  const final = call('report')
  assert.equal(final.annotations[2].model, 'unallocated')
  assert.equal(final.measured.total, 24)
})
test('overlapping managed runs cannot silently capture a live annotation', (t) => {
  const { call, args } = fixture(t)
  call('start', args)
  call('start', { ...args, runId: 'other' })
  assert.ok(call('annotate', note).warning)
  assert.deepEqual(call('report').annotations, [])
})
