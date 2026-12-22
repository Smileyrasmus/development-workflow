import { isDeepStrictEqual } from 'node:util'
import { diagnose, runCommand } from './doctor.mjs'

export function proposeInstall(state, platform = process.platform) {
  if (platform !== 'win32') return []
  const { available: a, root: cwd, selected } = state
  const actions = []
  function add(check, scope, purpose, ...argv) {
    actions.push({ check, scope, purpose, argv, cwd })
  }
  if (a.winget) {
    if (!a.git)
      add('git', 'machine', 'Install Git', 'winget', 'install', '--exact', '--id', 'Git.Git')
    if (!a.node)
      add(
        'node',
        'machine',
        'Install Node LTS with npm',
        'winget',
        'install',
        '--exact',
        '--id',
        'OpenJS.NodeJS.LTS',
      )
  }
  const manager = state.manager
  if (selected.openspec && a.node && manager && a[manager]) {
    if (!a.openspec && state.declared && state.locked && !state.versions?.openspec)
      add(
        'openspec',
        'repository',
        'Rebuild node_modules from lockfile',
        manager,
        ...(manager === 'npm' ? ['ci'] : ['install', '--frozen-lockfile']),
        '--ignore-scripts',
      )
    if (!a.openspec && !state.declared && !state.versions?.openspec)
      add(
        'openspec',
        'repository',
        'Pin local OpenSpec',
        manager,
        manager === 'npm' ? 'install' : 'add',
        '--ignore-scripts',
        ...(manager === 'pnpm' && state.workspaceRoot ? ['--workspace-root'] : []),
        '--save-dev',
        '--save-exact',
        '@fission-ai/openspec@2.4.1',
      )
    if (a.openspec && !state.initialized)
      add(
        'initialized',
        'repository',
        'Create specification folders',
        'node',
        'node_modules/@fission-ai/openspec/bin/openspec.js',
        'init',
        '--tools',
        'none',
        '--no-animation',
      )
  }
  return actions
}

export function applyInstall(
  actions,
  authorised,
  run = runCommand,
  recheck = (a) => diagnose(runCommand, { openspec: true }, a.cwd),
) {
  const applied = []
  for (const action of actions) {
    if (!authorised.some((a) => isDeepStrictEqual(a, action))) break
    const result = run(action.argv, action.cwd, 180000)
    if (result == null) break
    const current = recheck(action)
    if (!(action.check === 'initialized' ? current.initialized : current.available[action.check]))
      break
    applied.push(action)
  }
  return { applied, remaining: actions.slice(applied.length) }
}
