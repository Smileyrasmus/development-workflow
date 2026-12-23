import test from 'node:test'
import { approvedFixture } from './fixtures/approved.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
const root = path.resolve('plugins/development-workflow')
const modulePath = '../plugins/development-workflow/scripts/continuity.mjs'
const now = 1800000000
function sample(short = 10, week = 20) {
  return {
    at: now,
    allowed: true,
    windows: [
      { minutes: 300, used: short, reset: now + 600 },
      { minutes: 10080, used: week, reset: now + 3600 },
    ],
  }
}
function cli(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'continuity-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  return (cmd, input = {}, repo = 'one', script = 'continuity') => {
    const cwd = path.join(home, repo)
    fs.mkdirSync(cwd, { recursive: true })
    const r = spawnSync(process.execPath, [path.join(root, 'scripts', script + '.mjs'), cmd], {
      cwd,
      input: JSON.stringify(input),
      encoding: 'utf8',
      env: { ...process.env, WORKFLOW_DATA: path.join(home, 'data') },
    })
    assert.equal(r.status, 0, r.stderr)
    assert.deepEqual(fs.readdirSync(cwd), [])
    return JSON.parse(r.stdout)
  }
}
const defaults = { warning: 80, cutoff: 90 }
test('first setup, atomic machine changes, skip and reset across repositories', (t) => {
  const run = cli(t)
  assert.deepEqual(run('show').settings, defaults)
  assert.equal(run('show').configured, false)
  const custom = { warning: 70, cutoff: 85 }
  assert.deepEqual(run('set', custom).settings, custom)
  for (const cutoff of [0, 70, 69, 101, '90', null])
    assert.ok(run('set', { warning: 70, cutoff }).error)
  assert.deepEqual(run('show', {}, 'two').settings, custom)
  assert.deepEqual(run('skip').settings, custom)
  assert.deepEqual(run('reset').settings, defaults)
  assert.equal(run('show').configured, false)
})
test('run preference takes precedence subject to stricter constraints', async () => {
  const { assess } = await import(modulePath)
  const request = { live: sample(84), override: { warning: 75, cutoff: 85 } }
  const local = { warning: 70, cutoff: 80 }
  assert.equal(assess(request, local, now).action, 'warn')
  assert.equal(assess({ ...request, live: sample(85) }, local, now).action, 'stop')
  const constrained = assess({ ...request, binding: local }, defaults, now)
  assert.equal(constrained.action, 'stop')
  assert.ok(constrained.conflict)
  assert.equal(assess({ live: sample(84) }, local, now).action, 'stop')
})
test('unrounded windows, one combined warning across restart and fresh reset cycle', async () => {
  const { assess } = await import(modulePath)
  const check = (live, state) => assess({ live, state }, defaults, now)
  assert.equal(check(sample(79.999)).action, 'proceed')
  const first = check(sample(80, 89.999))
  assert.equal(first.action, 'warn')
  assert.equal(first.notify.length, 2)
  const saved = JSON.parse(JSON.stringify(first.state))
  assert.equal(check(sample(82, 89), saved).notify.length, 0)
  const renewed = sample(81, 89)
  renewed.windows[0].reset += 18000
  assert.equal(check(renewed, saved).notify.length, 1)
  for (const s of [sample(90), sample(10, 90), sample(92, 88)])
    assert.equal(check(s).action, 'stop')
  assert.equal(check(sample(92, 88)).notify.length, 1)
})
test('denial, stale or partial readings cannot authorise work', async () => {
  const { assess } = await import(modulePath)
  for (const live of [
    null,
    { ...sample(), allowed: false },
    { ...sample(), at: now - 61 },
    { ...sample(), at: now + 1 },
    { ...sample(), windows: sample().windows.slice(0, 1) },
    sample(-1),
    sample(101),
    sample('80'),
    sample(null),
  ]) {
    assert.equal(assess({ live }, defaults, now).action, 'stop')
  }
  const expired = sample()
  expired.windows[0].reset = now
  assert.equal(assess({ live: expired }, defaults, now).action, 'stop')
})

import { decide } from '../plugins/development-workflow/scripts/workflow.mjs'
const current = (short = 12, week = 8) => {
  const at = Math.floor(Date.now() / 1000)
  const live = sample(short, week)
  live.at = at
  live.windows.forEach((w) => (w.reset += at - now))
  return { live, chat: 'target', authorized: true }
}
test('one owned wake after latest blocking reset, verify or fall back without duplication', () => {
  const input = current(90, 91)
  const check = (patch) => decide('continuity', { ...input, ...patch })
  const first = check({})
  assert.equal(first.action, 'stop')
  assert.equal(first.wake.action, 'create')
  assert.equal(first.wake.at, input.live.at + 3601)
  const wake = {
    chat: 'target',
    owned: true,
    id: 'same',
    once: true,
    at: first.wake.at,
    verified: true,
    active: true,
  }
  assert.equal(check({ wake }).wake.action, 'keep')
  assert.equal(check({ wake: { ...wake, once: false } }).wake.action, 'replace')
  assert.equal(check({ wake: { ...wake, at: first.wake.at - 20 } }).wake.id, 'same')
  for (const patch of [{ verified: false }, { owned: false }, { chat: 'another' }]) {
    assert.equal(check({ wake: { ...wake, ...patch } }).wake.action, 'manual')
  }
  assert.equal(check({ state: first.state }).wake.action, 'manual')
  assert.equal(check({ authorized: false }).wake.action, 'manual')
  input.live.windows[0].reset = null
  assert.equal(check({}).wake.action, 'manual')
  assert.equal(check({ wake }).wake.action, 'suspend')
})
test('human pause and changed preferences reconcile an existing wake', () => {
  const input = current(82, 88)
  const wake = {
    chat: 'target',
    id: 'w',
    verified: true,
    owned: true,
    active: true,
    once: true,
    at: input.live.at + 3601,
  }
  const check = (patch) => decide('continuity', { ...input, wake, ...patch })
  assert.equal(check({}).wake.action, 'cancel')
  assert.equal(check({ paused: true }).action, 'stop')
  assert.equal(check({ cancelled: true }).wake.action, 'cancel')
  assert.equal(check({ completed: true }).wake.action, 'cancel')
  assert.equal(check({ override: { warning: 75, cutoff: 85 } }).wake.action, 'keep')
  assert.equal(check({ defer: [300] }).wake.action, 'replace')
  assert.equal(check({ defer: [300] }).action, 'stop')
})
test('managed queue parks a risky step, selects smaller eligible work and respects cutoff', () => {
  const items = ['big', 'small'].map((id) => ({
    ...approvedFixture(id),
    stage: 'Spec approved',
  }))
  const grant = { mode: 'queue', selected: items.map(({ id, revision }) => ({ id, revision })) }
  const data = {
    items,
    grant,
    continuity: current(85),
    deferrals: { big: { minutes: [300], reason: 'long' } },
  }
  const out = decide('next', data)
  assert.equal(out.id, 'small')
  assert.equal(out.parked[0].id, 'big')
  const held = decide('next', { ...data, items: items.slice(0, 1) })
  assert.equal(held.action, 'stop')
  assert.equal(held.continuity.wake.action, 'create')
  assert.equal(decide('next', { items, grant }).action, 'stop')
  for (const op of ['transition', 'review', 'next']) {
    const blocked = decide(op, { ...data, continuity: current(4, 90) })
    assert.equal(blocked.action, 'stop')
    assert.equal(blocked.continuity.reason, 'cutoff')
  }
})

test('interactive skip preserves defaults without prompting again on each project', (t) => {
  const run = cli(t)
  assert.equal(run('show').prompt, true)
  run('skip')
  assert.equal(run('show', {}, 'two').prompt, false)
  assert.deepEqual(run('show').settings, defaults)
})
test('bundled coordinator is routed, invoked by managed work and offered by setup', async () => {
  const { route } = await import('../plugins/development-workflow/scripts/policy.mjs')
  assert.equal(route('continuity').unavailable.length, 0)
  const skill = (name) => fs.readFileSync(path.join(root, 'skills', name, 'SKILL.md'), 'utf8')
  assert.match(skill('continuous-development'), /get_usage_limits/)
  assert.match(skill('development-workflow'), /continuous-development/)
  assert.match(skill('setup-development-workflow'), /continuity.mjs/)
})
test('CLI re-reads edited settings before planning and a live host denial stops', (t) => {
  const run = cli(t)
  const data = {
    items: [{ ...approvedFixture('a'), stage: 'Spec approved' }],
    grant: { mode: 'task', selected: [{ id: 'a', revision: approvedFixture('a').revision }] },
    continuity: current(85),
  }
  const next = () => run('next', data, 'one', 'workflow')
  assert.equal(next().action, 'plan')
  run('set', { warning: 72, cutoff: 85 })
  assert.equal(next().action, 'stop')
  run('reset')
  assert.equal(next().action, 'plan')
  data.continuity.live.allowed = false
  assert.equal(next().action, 'stop')
})

test('retain prior warnings but never suppress an unsent weekly notice', () => {
  const input = current(95, 83)
  const first = decide('continuity', input)
  const again = decide('continuity', { ...current(10, 83), state: first.state })
  assert.equal(again.notify[0].minutes, 10080)
  const paused = decide('continuity', { ...input, paused: true, state: again.state })
  const stale = decide('continuity', { state: paused.state })
  assert.deepEqual(stale.state.warnings, again.state.warnings)
})
test('only a verified fired one-shot can be rearmed after a blocked wake', () => {
  const input = current(95)
  const wake = {
    id: 'owned',
    chat: 'target',
    owned: true,
    verified: true,
    active: false,
    once: true,
    at: input.live.at - 2,
  }
  assert.equal(decide('continuity', { ...input, wake }).wake.action, 'manual')
  const result = decide('continuity', { ...input, wake: { ...wake, fired: true } })
  assert.equal(result.wake.action, 'replace')
  assert.equal(result.wake.id, 'owned')
})
test('out-of-scope deferrals do not change wake timing', () => {
  const items = ['a', 'b'].map((id) => ({
    ...approvedFixture(id),
    stage: 'Spec approved',
  }))
  const grant = { mode: 'queue', selected: [{ id: 'a', revision: approvedFixture('a').revision }] }
  const continuity = current(85, 82)
  const decision = decide('next', {
    items,
    grant,
    continuity,
    deferrals: { a: { minutes: [300], reason: 'long' }, b: { minutes: [10080], reason: 'long' } },
  })
  assert.equal(decision.continuity.wake.at, continuity.live.at + 601)
})
