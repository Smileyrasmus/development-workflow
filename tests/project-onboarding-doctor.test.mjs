import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { diagnose } from '../plugins/development-workflow/scripts/doctor.mjs'
test('missing and boundary Node versions and missing SQLite', () => {
  const probe = (version, sqlite = true) =>
    diagnose(
      ([cmd, arg], root) => arg === 'list' ? JSON.stringify([{path:root,devDependencies:{'@fission-ai/openspec':{version:'2.4.1'}}}]) :
        cmd === 'node'
          ? arg === '--version'
            ? version
            : arg === '-e'
              ? sqlite
                ? '1'
                : null
              : '2.4.1'
          : 'ok',
      { openspec: true, provider: true },
    )
  assert.ok(probe(null).available.markdown)
  assert.equal(probe('v22.19.0').available.openspec, false)
  assert.ok(probe('v22.20.0').available.openspec)
  assert.equal(probe('v24.0.0', false).available.accounting, false)
  assert.ok(probe(null).missing.includes('provider'))
})

test('stale lock or declaration prevents init', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  const run = ([cmd, arg]) => (cmd === 'node' ? (arg === '--version' ? 'v24.0.0' : '2.4.1') : 'ok')
  for (const [declared, locked] of [
    ['1.0.0', '2.4.1'],
    ['2.4.1', '1.0.0'],
  ]) {
    fs.writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({ dependencies: { '@fission-ai/openspec': declared } }),
    )
    fs.writeFileSync(
      path.join(root, 'package-lock.json'),
      JSON.stringify({ packages: { 'node_modules/@fission-ai/openspec': { version: locked } } }),
    )
    assert.equal(diagnose(run, { openspec: true }, root).available.openspec, false)
  }
})

import { proposeInstall } from '../plugins/development-workflow/scripts/install.mjs'

test('prefer pnpm, verify its direct locked version and avoid competing managers', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'manager-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  const write = (name, data) => fs.writeFileSync(path.join(root, name), JSON.stringify(data))
  let pin = '2.4.1', installed = null
  const run = ([cmd, arg]) => cmd === 'node' ? (arg === '--version' ? 'v24.0.0' : installed)
    : arg === 'list' ? JSON.stringify([{path:root,devDependencies:{'@fission-ai/openspec':{version:pin}}}]) : 'ok'
  const check = () => diagnose(run, { openspec: true }, root)
  const actions = () => proposeInstall(check(), 'win32')
  assert.deepEqual(actions()[0].argv.slice(0,2), ['pnpm','add'])
  write('pnpm-workspace.yaml', {})
  assert.ok(actions()[0].argv.includes('--workspace-root'))
  fs.unlinkSync(path.join(root,'pnpm-workspace.yaml'))
  write('package.json', {devDependencies:{'@fission-ai/openspec':'2.4.1'}})
  write('pnpm-lock.yaml', {})
  assert.deepEqual(actions()[0].argv.slice(0,3), ['pnpm','install','--frozen-lockfile'])
  installed = '2.4.1'
  assert.equal(check().available.openspec, true)
  pin = '2.4.0'
  assert.equal(check().available.openspec, false)
  installed = null
  assert.deepEqual(actions(), [])
  write('package-lock.json', {})
  assert.deepEqual(actions(), [])
  fs.unlinkSync(path.join(root,'package-lock.json'))
  fs.unlinkSync(path.join(root,'pnpm-lock.yaml'))
  write('package.json', {packageManager:'yarn@4.0.0'})
  assert.deepEqual(actions(), [])
})

import { runCommand } from '../plugins/development-workflow/scripts/doctor.mjs'
test('Windows skips pnpm shims in the checkout', {skip: process.platform !== 'win32'}, t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lookup-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  fs.writeFileSync(path.join(root, 'pnpm.cmd'), '@echo local-shim')
  assert.notEqual(runCommand(['pnpm', '--version'], root), 'local-shim')
})
