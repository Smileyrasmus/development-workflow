import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import {
  preview,
  inspect,
  apply,
  resolveRoots,
  probeRoots,
} from '../plugins/development-workflow/scripts/adopt.mjs'
test('release policy, drift detection and repeat setup', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow adopt '))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const opts = { destination: 'develop', provider: 'read-only', writable: false }
  const original = preview(inspect(dir), opts)
  assert.equal(original.destination, 'develop')
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), 'preserve')
  assert.throws(() => apply(original, original.changes), /changed/)
  const next = preview(inspect(dir), opts)
  assert.equal(apply(next, []), 0)
  assert.equal(apply(next, next.changes), 1)
  assert.deepEqual(preview(inspect(dir), opts).changes, [])
  assert.equal(preview(inspect(dir), { destination: 'main' }).destination, 'develop')
  assert.equal(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), 'preserve')
})
test('linked worktrees share state outside checkout', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow git '))
  t.after(() => fs.rmSync(tmp, { recursive: true }))
  const git = (...args) =>
    execFileSync('git', ['-c', 'core.fsmonitor=false', ...args], { cwd: tmp, stdio: 'pipe' })
  git('init')
  git(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '--allow-empty',
    '-m',
    'init',
  )
  const other = path.join(tmp, 'second')
  git('worktree', 'add', '--detach', other)
  const make = (dir) => resolveRoots(inspect(dir).gitCommonDir, dir, tmp, tmp)
  const a = make(tmp),
    b = make(other)
  assert.equal(a.shared, b.shared)
  assert.notEqual(a.evidence, b.evidence)
  probeRoots(b)
  fs.writeFileSync(path.join(b.shared, 'marker'), 'ok')
  fs.writeFileSync(path.join(b.analytics, 'marker'), 'ok')
  git('worktree', 'remove', 'second')
  for (const root of [a.shared, a.analytics]) assert.ok(fs.existsSync(path.join(root, 'marker')))
})
