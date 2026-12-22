import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export function loadPolicy(root = process.cwd(), machine = {}) {
  const file = path.join(root, 'development-workflow.json')
  const repo = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  const defaults = { provider: 'markdown', publish: false, merge: false, destination: 'main' }
  if (fs.existsSync(path.join(root, 'openspec', 'config.yaml'))) defaults.mode = 'openspec'
  return resolvePolicy(defaults, repo, machine)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const local = process.env.WORKFLOW_POLICY
  const machine = local ? JSON.parse(fs.readFileSync(local, 'utf8')) : {}
  const { settings, conflicts } = loadPolicy(process.cwd(), machine)
  const { provider, destination, merge, publish, writable, mode } = settings
  console.log(
    JSON.stringify(
      {
        provider,
        destination,
        review: settings.review,
        development: settings.development,
        merge,
        publish,
        writable,
        mode,
        conflicts,
        route: route(process.argv[2] ?? 'investigate', {}),
      },
      null,
      2,
    ),
  )
}

// Repository constraints apply to actions. Local overrides select machine resources only.
export function resolvePolicy(defaults, repo, machine) {
  const settings = { ...defaults, ...repo }
  const conflicts = []
  for (const [key, value] of Object.entries(defaults)) {
    if (value === false && repo[key] === true) {
      conflicts.push(key)
      settings[key] = false
    }
  }
  for (const [key, value] of Object.entries(machine)) {
    if (
      ['storage', 'scratch', 'localData', 'providerId'].includes(key) &&
      typeof value === 'string'
    )
      settings[key] = value
    else if (value === false && typeof settings[key] === 'boolean') settings[key] = false
    else if (settings[key] !== value) conflicts.push(key)
  }
  return { settings, conflicts }
}

export function route(operation, capabilities = {}) {
  if (operation === 'continuity')
    return { references: ['../../continuous-development/SKILL.md'], unavailable: [] }
  if (operation === 'investigate') return { references: ['routing.md'], unavailable: [] }
  if (operation === 'companion' && capabilities.companion === true)
    return { references: ['compatibility.md'], unavailable: [] }
  if (operation === 'lifecycle') return { references: ['lifecycle.md'], unavailable: [] }
  if (operation === 'review') return { references: ['review.md'], unavailable: [] }
  if (operation === 'integration') return { references: ['integration.md'], unavailable: [] }
  if (operation === 'pull-request') return { references: ['github.md'], unavailable: [] }
  if (operation === 'providers') return { references: ['providers.md'], unavailable: [] }
  if (operation === 'queue') return { references: ['queue.md'], unavailable: [] }
  if (operation === 'migration') return { references: ['migration.md'], unavailable: [] }
  return { references: [], unavailable: [operation] }
}
