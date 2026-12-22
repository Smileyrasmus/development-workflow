import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { route, resolvePolicy } from '../plugins/development-workflow/scripts/policy.mjs'
test('offline routing and restrictions', () => {
  const { offline, restricted } = JSON.parse(fs.readFileSync('tests/fixtures/routing.json'))
  assert.deepEqual(route('investigate', offline), { references: ['routing.md'], unavailable: [] })
  assert.deepEqual(route('release', offline).unavailable, ['release'])
  for (const storage of ['x', 'y']) {
    const { settings, conflicts } = resolvePolicy({ publish: true }, restricted, {
      storage,
      publish: true,
    })
    assert.equal(settings.publish, false)
    assert.equal(settings.storage, storage)
    assert.ok(conflicts.length)
  }
  assert.deepEqual(restricted, { publish: false })
})

test('runtime loads project rules and narrows machine authority', async (t) => {
  const { loadPolicy } = await import('../plugins/development-workflow/scripts/policy.mjs')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'policy-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  fs.writeFileSync(
    path.join(dir, 'development-workflow.json'),
    JSON.stringify({ destination: 'develop', writable: false }),
  )
  const settings = loadPolicy(dir, { writable: true, storage: 'user' }).settings
  assert.equal(settings.destination, 'develop')
  assert.equal(settings.writable, false)
  assert.equal(settings.storage, 'user')
})
