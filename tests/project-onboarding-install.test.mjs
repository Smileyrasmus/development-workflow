import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { proposeInstall, applyInstall } from '../plugins/development-workflow/scripts/install.mjs'
test('only approved steps run, recheck after failures', () => {
  const state = { available: { winget: true }, selected: { openspec: true } }
  const actions = proposeInstall(state, 'win32')
  assert.equal(actions.length, 2)
  assert.equal(proposeInstall(state, 'linux').length, 0)
  const calls = [],
    run = (argv) => {
      calls.push(argv)
      return null
    }
  assert.equal(applyInstall(actions, [], run).applied.length, 0)
  assert.equal(applyInstall(actions, [{ ...actions[0], argv: ['changed'] }], run).applied.length, 0)
  assert.equal(calls.length, 0)
  const result = applyInstall(actions, actions, run, () => state)
  assert.equal(calls.length, 1)
  assert.equal(result.remaining.length, 2)
  let checks = 0
  const done = applyInstall(
    actions,
    actions,
    () => '',
    () => {
      checks++
      return { available: { git: true, node: true } }
    },
  )
  assert.equal(checks, 2)
  assert.equal(done.applied.length, 2)
})
test('preserve pinned dependency and working directory', () => {
  const state = {
    selected: { openspec: true },
    available: { node: true, npm: true },
    manager: 'npm',
    locked: true,
    declared: true,
    root: 'C:/a b',
    initialized: true,
  }
  const [action] = proposeInstall(state, 'win32')
  assert.equal(action.argv[1], 'ci')
  assert.equal(action.cwd, state.root)
  assert.equal(proposeInstall({ ...state, locked: false }, 'win32').length, 0)
})
