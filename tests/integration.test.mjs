import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import {
  candidate,
  affected,
  inspectTree,
  integrationGate,
  assemble,
  historyPolicy,
} from '../plugins/development-workflow/scripts/integration.mjs'
test('dependency closure and exact human grant', () => {
  const features = [
    { id: 'a', after: [] },
    { id: 'b', after: ['a'] },
    { id: 'c', after: ['b'] },
    { id: 'd', after: [] },
  ]
  assert.deepEqual(affected(features, 'a'), ['a', 'b', 'c'])
  assert.throws(() => candidate([{ id: 'b', after: ['a'] }]))
  assert.throws(() => candidate([{ id: 'b', after: ['b'] }]))
  const good = {
    destination: 'develop',
    tip: 'base',
    revisions: ['abc'],
    verified: true,
    dependenciesReady: true,
  }
  assert.equal(integrationGate({ ...good, completed: true }), false)
  assert.ok(integrationGate({ ...good, approval: good }))
  assert.ok(!integrationGate({ ...good, tip: 'changed', approval: good }))
  assert.equal(historyPolicy({ fixup: true, dependent: true }), 'preserve')
  assert.equal(historyPolicy({ fixup: true, privateBranch: true }), 'fixup')
})
test('real candidate combines isolated branches and rejects dirty cleanup', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'candidate-'))
  t.after(() => fs.rmSync(tmp, { force: true, recursive: true }))
  const git = (...args) =>
    execFileSync('git', ['-c', 'core.fsmonitor=false', ...args], {
      cwd: tmp,
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim()
  git('init', '-b', 'main')
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.invalid')
  fs.writeFileSync(path.join(tmp, '.gitignore'), 'evidence/\n')
  git('add', '.')
  git('commit', '-m', 'base')
  const base = git('rev-parse', 'HEAD')
  const refs = ['a', 'b'].map((id) => {
    git('switch', '-c', id, 'main')
    fs.writeFileSync(path.join(tmp, id), id)
    git('add', id)
    git('commit', '-m', id)
    return { id, sha: git('rev-parse', 'HEAD') }
  })
  git('switch', 'main')
  const folder = path.join(tmp, 'preview')
  const result = assemble(tmp, base, refs, folder)
  assert.deepEqual(
    result.revisions,
    refs.map((r) => r.sha),
  )
  for (const name of ['a', 'b']) assert.ok(fs.existsSync(path.join(folder, name)))
  assert.equal(git('rev-parse', 'main'), base)
  assert.equal(inspectTree(folder, base).retained, false)
  fs.mkdirSync(path.join(folder, 'evidence'))
  fs.writeFileSync(path.join(folder, 'evidence', 'log'), 'keep')
  assert.equal(inspectTree(folder, result.tip).clean, false)
})
