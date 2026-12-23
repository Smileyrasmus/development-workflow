import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'

const config = 'development-workflow.json'

// Each reply proposes one step. The host owns session state and performs any lookup.
export function githubSetup({
  interactive, preview, choice, connected, cancelled, flowAvailable,
  authenticated, repo, access, review,
}) {
  if (interactive !== true || preview) return { action: 'describe' }
  if (choice === 'skip') return { action: 'local' }
  if (cancelled || access === false) return { action: 'alternatives' }
  if (choice === 'connector') {
    if (connected !== true) {
      if (flowAvailable !== true) return { action: 'plugins-help' }
      return { action: 'connect', request: { operation: 'offer-connection', app: 'github' } }
    }
  } else if (choice === 'cli') {
    if (authenticated === false) return { action: 'alternatives' }
    if (authenticated !== true)
      return { action: 'check-cli', request: { operation: 'status', argv: ['gh', 'auth', 'status'] } }
  } else return { action: connected === true ? 'ask-reuse' : 'ask-connect' }

  if (typeof repo !== 'string' || !/^[\w-]+\/[\w-][\w.-]*$/.test(repo)) return { action: 'local' }
  if (access !== true)
    return { action: 'lookup', request: { operation: 'read-repository', tool: choice, repo } }
  if (review === true) return { action: 'configure-review' }
  return { action: review === false ? 'preserve' : 'offer-review' }
}

const rule = 'Use the installed `development-workflow:development-workflow` skill for all development in this repository. Before implementation, require a drafted and reviewed specification with explicit human approval of its current revision.'

function snapshot(file) {
  const stat = fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })
  if (!stat) return { identity: null, text: '' }
  if (!stat.isFile() || stat.nlink !== 1n || path.relative(file, fs.realpathSync.native(file))) return null
  const bytes = fs.readFileSync(file)
  const text = bytes.toString('utf8')
  if (text.includes('\0') || !Buffer.from(text).equals(bytes)) return null
  return { identity: [stat.dev, stat.ino, stat.ctimeNs].join('/'), text }
}

function confirmedRoot(root) {
  if (!root || !path.isAbsolute(root)) return false
  try {
    const top = execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: root, encoding: 'utf8', stdio: 'pipe',
    }).trim()
    return !path.relative(root, fs.realpathSync.native(top)) &&
      !path.relative(root, fs.realpathSync.native(root))
  } catch {
    return false
  }
}

export function previewInstructions(root, { interactive, preview, assessment } = {}) {
  if (interactive !== true || preview || !confirmedRoot(root)) return { action: 'describe' }
  const file = path.join(root, 'AGENTS.md')
  const before = snapshot(file)
  if (!before) return { action: 'unsafe', reason: 'Expected a direct, unshared UTF-8 file.' }
  if (assessment === 'conflict')
    return { action: 'conflict', reason: 'Resolve conflicting guidance with the owner before a new preview.' }
  if (assessment === 'equivalent' || before.text.includes(rule)) return { action: 'present' }
  if (before.identity && assessment !== 'compatible') return { action: 'inspect' }
  const newline = before.text.includes('\r\n') ? '\r\n' : '\n'
  const append = (before.text ? newline.repeat(2) : '') + rule + newline
  const digest = createHash('sha256').update(before.text).digest('hex')
  return { action: 'ask', path: file, identity: before.identity, digest, append }
}

// Consent is an independent copy of the exact proposal shown to the user.
export function applyInstructions(plan, consent) {
  if (plan?.action !== 'ask' || !isDeepStrictEqual(plan, consent)) return 0
  const root = path.dirname(plan.path)
  const current = previewInstructions(root, { interactive: true, assessment: 'compatible' })
  if (!isDeepStrictEqual(plan, current)) throw Error('Instructions changed since preview or unsafe path')
  const { O_RDWR, O_APPEND, O_NOFOLLOW = 0 } = fs.constants
  const fd = fs.openSync(plan.path, plan.identity ? O_RDWR | O_APPEND | O_NOFOLLOW : 'wx+')
  try {
    const stat = fs.fstatSync(fd, { bigint: true })
    const identity = [stat.dev, stat.ino, stat.ctimeNs].join('/')
    if (!stat.isFile() || stat.nlink !== 1n || (plan.identity && identity !== plan.identity))
      throw Error('Instructions changed since preview')
    const original = fs.readFileSync(fd)
    if (createHash('sha256').update(original).digest('hex') !== plan.digest)
      throw Error('Instructions changed since preview')
    fs.writeFileSync(fd, plan.append)
    const result = snapshot(plan.path)
    if (result?.text !== original.toString('utf8') + plan.append)
      throw Error('Unverified instructions write. Inspect before retrying.')
    return 1
  } finally {
    fs.closeSync(fd)
  }
}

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
  function read(file) {
    const target = path.join(root, file)
    if (file === 'AGENTS.md') {
      const current = snapshot(target)
      return current?.identity ? current.text : null
    }
    return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null
  }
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
