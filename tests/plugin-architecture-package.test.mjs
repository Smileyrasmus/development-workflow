import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
test('relocated marketplace resolves local skills only', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow smoke '))
  t.after(() => fs.rmSync(root, { recursive: true }))
  for (const dir of ['.agents/plugins', 'plugins'])
    fs.cpSync(dir, path.join(root, dir), { recursive: true })
  const entry = JSON.parse(fs.readFileSync(path.join(root, '.agents/plugins/marketplace.json')))
    .plugins[0]
  const resolveSource = (e) => {
    const dir = path.resolve(root, e.source.path)
    assert.ok(dir.startsWith(path.join(root, 'plugins') + path.sep))
    return dir
  }
  assert.throws(() => resolveSource({ source: { path: '../escape' } }))
  const pluginRoot = path.join(root, 'plugins/development-workflow')
  assert.equal(resolveSource(entry), pluginRoot)
  const manifest = JSON.parse(fs.readFileSync(path.join(pluginRoot, '.codex-plugin/plugin.json')))
  assert.equal(manifest.name, 'development-workflow')
  for (const name of fs.readdirSync(path.join(pluginRoot, 'skills'))) {
    const dir = path.join(pluginRoot, 'skills', name)
    const skill = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8')
    assert.equal(skill.match(/^name: (.*)$/m)[1], name)
    for (const [, link] of skill.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(fs.existsSync(path.resolve(dir, link)), link)
  }
})
