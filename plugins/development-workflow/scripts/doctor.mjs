import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export function runCommand([cmd, ...args], cwd = process.cwd(), timeout = 15000) {
  if (cmd === 'npm' && process.platform === 'win32') {
    cmd = process.execPath
    args.unshift(path.join(path.dirname(cmd), 'node_modules/npm/bin/npm-cli.js'))
  }
  if (cmd === 'pnpm' && process.platform === 'win32') {
    // Windows pnpm is commonly a .cmd shim. Never interpolate shell syntax.
    if (!args.every(a => /^[a-zA-Z0-9@._/=-]+$/.test(a))) return null
    cmd = path.join(process.env.SystemRoot, 'System32', 'cmd.exe')
    args.unshift('/d', '/s', '/c', 'pnpm')
  }
  const p = spawnSync(cmd, args, {
    cwd, timeout, windowsHide: true, encoding: 'utf8',
    env: { ...process.env, NoDefaultCurrentDirectoryInExePath: '1' },
  })
  return p.status === 0 ? p.stdout.trim() : null
}

export function diagnose(run = runCommand, selected = {}, root = process.cwd()) {
  const probe = (...argv) => run(argv, root)
  const node = probe('node', '--version')
  const [major, minor] = (node ?? '').replace(/^v/, '').split('.').map(Number)
  const ok = major > 22 || (major === 22 && minor >= 20)
  const file = (name) => path.join(root, name)
  const pkg = existsSync(file('package.json'))
    ? JSON.parse(readFileSync(file('package.json'), 'utf8'))
    : {}
  const cli = file('node_modules/@fission-ai/openspec/bin/openspec.js')
  const version = ok && selected.openspec ? probe('node', cli, '--version') : null
  const declared =
    pkg.dependencies?.['@fission-ai/openspec'] ?? pkg.devDependencies?.['@fission-ai/openspec']
  const managers = new Set()
  for (const [name, manager] of Object.entries({
    'pnpm-lock.yaml':'pnpm', 'pnpm-workspace.yaml':'pnpm', 'package-lock.json':'npm',
    'npm-shrinkwrap.json':'unsupported', 'yarn.lock':'yarn', 'bun.lock':'bun', 'bun.lockb':'bun',
  })) if (existsSync(file(name))) managers.add(manager)
  if (pkg.packageManager) managers.add(pkg.packageManager.split('@')[0])
  const candidate = [...managers][0] ?? 'pnpm'
  const manager = managers.size <= 1 && ['npm','pnpm'].includes(candidate) ? candidate : null
  const locked = Boolean(manager && existsSync(file(manager === 'npm' ? 'package-lock.json' : 'pnpm-lock.yaml')))
  let pin = null
  if (locked && manager === 'npm') {
    pin = JSON.parse(readFileSync(file('package-lock.json'), 'utf8')).packages?.[
      'node_modules/@fission-ai/openspec'
    ]?.version
  } else if (locked && selected.openspec && declared) {
    const output = probe('pnpm', 'list', '--lockfile-only', '--json', '--depth=0')
    try {
      const current = JSON.parse(output)?.find(row => row.path && path.resolve(row.path) === path.resolve(root))
      pin = (current?.dependencies ?? {})['@fission-ai/openspec']?.version ??
        current?.devDependencies?.['@fission-ai/openspec']?.version
    } catch { /* Missing or unreadable lock evidence cannot authorise setup. */ }
  }
  const aligned = declared === '2.4.1' && pin === declared && version === pin
  const available = {
    markdown: true,
    git: probe('git', '--version') !== null,
    worktrees: probe('git', 'worktree', 'list', '--porcelain') !== null,
    node: ok,
    ...(manager ? { [manager]: probe(manager, '--version') !== null } : {}),
    openspec: aligned,
    accounting:
      ok &&
      probe(
        'node',
        '-e',
        "console.log(new (require('node:sqlite').DatabaseSync)(':memory:').prepare('SELECT 1 AS ok').get().ok)",
      ) === '1',
    winget: process.platform === 'win32' && probe('winget', '--version') !== null,
    provider: selected.providerAvailable === true,
    companion: selected.companionAvailable === true,
  }
  const warnings = []
  if (!manager) warnings.push('Conflicting or unsupported package manager. Resolve manually before installation.')
  if (!available.accounting) warnings.push('Local accounting unavailable. Markdown remains usable.')
  if (version && !available.openspec)
    warnings.push('Check compatibility before changing the existing OpenSpec version.')
  const missing = [
    'git',
    'worktrees',
    'node',
    ...(selected.openspec ? [manager ?? 'packageManager'] : []),
    'accounting',
    ...['provider', 'companion', 'openspec'].filter((k) => selected[k]),
  ].filter((k) => !available[k])
  return {
    root,
    selected,
    available,
    missing,
    warnings,
    versions: { node, openspec: version },
    declared: Boolean(declared),
    workspaceRoot: existsSync(file('pnpm-workspace.yaml')),
    manager,
    locked: locked && pin === declared && declared === '2.4.1',
    initialized: existsSync(file('openspec')),
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(
    JSON.stringify(
      diagnose(runCommand, { openspec: !process.argv.includes('--markdown') }),
      null,
      2,
    ),
  )
