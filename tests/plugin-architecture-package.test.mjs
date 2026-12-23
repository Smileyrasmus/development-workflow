import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
test('G1 G2 relocated plugin registers optional GitHub and setup without requiring login', (t) => {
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
  assert.equal(entry.policy.authentication, 'ON_USE')
  const setup = manifest.extensions['com.openai'].onboardingSkill
  assert.equal(setup, './skills/setup-development-workflow/SKILL.md')
  assert.equal(manifest.apps, './.app.json')
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(pluginRoot, manifest.apps))).apps.github, {
    id: 'connector_76869538009648d5b282a4bb21c3d157',
    required: false,
  })
  const prompt = fs.readFileSync(path.join(pluginRoot, setup), 'utf8')
  for (const choice of ['Connect GitHub', 'Use GitHub CLI', 'Skip for now'])
    assert.ok(prompt.includes(choice), choice)
  for (const name of fs.readdirSync(path.join(pluginRoot, 'skills'))) {
    const dir = path.join(pluginRoot, 'skills', name)
    const skill = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8')
    assert.equal(skill.match(/^name: (.*)$/m)[1], name)
    for (const [, link] of skill.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(fs.existsSync(path.resolve(dir, link)), link)
  }
})

test('G7 distinguish GitHub refresh from disposable installs', () => {
  const guide = fs.readFileSync('README.md', 'utf8')
  for (const term of ['marketplace add https://github.com/', 'marketplace upgrade workflow-local',
    'plugin add development-workflow@workflow-local', 'installed version', 'fresh session',
    'CODEX_HOME', 'marketplace add .']) assert.ok(guide.includes(term), term)
})
