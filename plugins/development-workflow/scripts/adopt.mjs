import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'

const config = 'development-workflow.json'
export function inspect(root = process.cwd()) {
  root = fs.realpathSync(root)
  let gitCommonDir = null
  try {
    gitCommonDir = execFileSync(
      'git',
      ['rev-parse', '--path-format=absolute', '--git-common-dir'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
    gitCommonDir = fs.realpathSync(gitCommonDir)
  } catch {}
  const read = (file) =>
    fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : null
  const files = Object.fromEntries(
    [
      config,
      'AGENTS.md',
      'package.json',
      'README.md',
      'openspec/config.yaml',
      'docs/definition-of-done.md',
    ].map((f) => [f, read(f)]),
  )
  const entries = fs.readdirSync(root).sort()
  return {
    root,
    gitCommonDir,
    entries,
    files,
    policy: JSON.parse(files[config] ?? '{}'),
    scripts: JSON.parse(files['package.json'] ?? '{}').scripts ?? {},
    hash: createHash('sha256')
      .update(JSON.stringify([files, entries]))
      .digest('hex'),
  }
}

export function preview(repo, choices = {}) {
  const destination = repo.policy.destination ?? choices.destination ?? 'main'
  const conflicts = []
  if (choices.destination && choices.destination !== destination)
    conflicts.push('Existing destination takes precedence')
  const proposed = {
    destination,
    provider: choices.provider ?? 'markdown',
    review: choices.review,
    development: choices.development,
    writable: choices.writable === true,
    order: choices.order ?? 'manual',
    mode: choices.mode ?? 'openspec',
    checks: choices.checks ?? [],
    specialists: choices.specialists ?? [],
    integration: choices.integration ?? 'integrated',
  }
  const changes =
    repo.files[config] === null
      ? [{ path: config, content: JSON.stringify(proposed, null, 2) + '\n' }]
      : []
  return { root: repo.root, hash: repo.hash, destination, changes, conflicts }
}

export function apply(plan, authorised) {
  if (!plan.changes.length || !isDeepStrictEqual(plan.changes, authorised)) return 0
  if (inspect(plan.root).hash !== plan.hash) throw Error('Repository changed since preview')
  fs.writeFileSync(path.join(plan.root, config), plan.changes[0].content, { flag: 'wx' })
  return 1
}

export function resolveRoots(gitCommonDir, worktree, localData, scratch) {
  return {
    shared: path.join(gitCommonDir, 'development-workflow'),
    evidence: path.join(worktree, '.development'),
    analytics: path.join(localData, 'DevelopmentWorkflow'),
    scratch: path.join(scratch, 'development-workflow'),
  }
}
export function probeRoots(roots) {
  for (const dir of Object.values(roots)) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    const probe = fs.mkdtempSync(path.join(dir, '.probe-'))
    fs.rmdirSync(probe)
  }
}
