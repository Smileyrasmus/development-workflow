import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
const fixture = 'tests/fixtures/usage/'
const events = fs
  .readFileSync(fixture + 'events.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))

test('managed boundaries only, durable opt-out and scoped deletion', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  function invoke(cmd, data = {}, home = dir) {
    const res = spawnSync(
      process.execPath,
      ['plugins/development-workflow/scripts/usage/cli.mjs', cmd, JSON.stringify(data)],
      { encoding: 'utf8', env: { ...process.env, WORKFLOW_DATA: home } },
    )
    assert.equal(res.status, 0, res.stderr)
    return JSON.parse(res.stdout)
  }
  const file = path.resolve(fixture + 'records.jsonl')
  const args = { ...events[0], file }
  assert.equal(invoke('report').measured.total, null)
  assert.equal(fs.readdirSync(dir).length, 0)
  invoke('import', { ...args, confirm: 'r', until: '2026-12-21T12:01:00Z' })
  invoke('collect', { file })
  invoke('collect', { file })
  assert.equal(invoke('report').measured.total, 1200)
  assert.ok(!JSON.stringify(invoke('report')).includes(dir))
  invoke('disable')
  assert.ok(invoke('collect', { file }).disabled)
  invoke('enable')
  invoke('delete', { runId: 'r', confirm: 'r' })
  invoke('collect', { file })
  assert.equal(invoke('report').measured.total, null)
  const blocked = invoke('start', args, file)
  assert.ok(blocked.warning && blocked.workflowContinues)
})

test('current host turn after interrupted sessions, stage changes and late events', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow-host-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  const sessions = path.join(root, 'sessions')
  fs.mkdirSync(sessions)
  const file = path.join(sessions, 'rollout-session.jsonl')
  const env = {
    ...process.env,
    CODEX_HOME: root,
    CODEX_THREAD_ID: 'session',
    CODEX_SESSION_ID: 'session',
    WORKFLOW_DATA: path.join(root, 'db'),
  }
  const invoke = (cmd, stage = 'plan') =>
    JSON.parse(
      spawnSync(
        process.execPath,
        [
          'plugins/development-workflow/scripts/usage/cli.mjs',
          cmd,
          JSON.stringify({ runId: 'test', projectId: 'demo', stage }),
        ],
        { env, encoding: 'utf8' },
      ).stdout,
    )
  const emit = (type, payload) =>
    fs.appendFileSync(
      file,
      JSON.stringify({ timestamp: new Date().toISOString(), type, payload }) + '\n',
    )
  emit('session_meta', { id: 'session' })
  emit('event_msg', { type: 'task_started', turn_id: 'stale' })
  emit('event_msg', { type: 'task_started', turn_id: 'current' })
  emit('turn_context', { turn_id: 'current', effort: 'high' })
  assert.ok(invoke('probe').identified)
  const usage = (response_id) =>
    emit('token_usage_record', {
      turn_id: 'current',
      response_id,
      usage: { input_tokens: 1, output_tokens: 1 },
    })
  usage('first')
  invoke('start')
  invoke('pause')
  usage('outside')
  invoke('resume', 'review')
  usage('second')
  invoke('stop')
  const result = invoke('report')
  assert.equal(result.measured.total, 4)
  assert.deepEqual(result.groups.map((g) => g.stage).sort(), ['plan', 'review'])
  invoke('disable')
  const disabledAt = fs.statSync(path.join(env.WORKFLOW_DATA, 'disabled')).mtimeMs
  emit('event_msg', { type: 'task_started', turn_id: 'disabled' })
  emit('turn_context', { turn_id: 'disabled' })
  const more = (id) =>
    emit('token_usage_record', {
      turn_id: 'disabled',
      response_id: id,
      usage: { input_tokens: 1, output_tokens: 1 },
    })
  more('hidden')
  invoke('disable')
  assert.equal(fs.statSync(path.join(env.WORKFLOW_DATA, 'disabled')).mtimeMs, disabledAt)
  invoke('enable')
  invoke('resume')
  more('visible')
  invoke('stop')
  assert.equal(invoke('report').measured.total, 6)
})

test('explicit bounded imports do not consume later turns or replay removed responses', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow-import-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const call = (cmd, data = {}) =>
    JSON.parse(
      spawnSync(
        process.execPath,
        ['plugins/development-workflow/scripts/usage/cli.mjs', cmd, JSON.stringify(data)],
        { encoding: 'utf8', env: { ...process.env, WORKFLOW_DATA: dir } },
      ).stdout,
    )
  const selected = {
    ...events[0],
    file: path.resolve(fixture + 'records.jsonl'),
    until: '2026-12-21T12:01:00Z',
  }
  assert.ok(call('import', selected).warning)
  assert.equal(call('import', { ...selected, confirm: 'r' }).added, 1)
  assert.equal(
    call('import', { ...selected, runId: 'second', turnId: 'unrelated', confirm: 'second' }).added,
    1,
  )
  assert.equal(call('report').measured.total, 2400)
  call('delete', { runId: 'r', confirm: 'r' })
  assert.equal(call('report').measured.total, 1200)
  assert.equal(call('import', { ...selected, runId: 'third', confirm: 'third' }).added, 0)
  assert.equal(call('report').measured.total, 1200)
})
