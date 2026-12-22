import fs from 'node:fs'
import path from 'node:path'
import { revision } from './lifecycle.mjs'
import { sections } from './providers.mjs'

const source = '.agents/skills/iterate-gaussian-splat/'
const required = [
  'AGENTS.md',
  '.agents/skills/decompose-large-task/SKILL.md',
  '.agents/skills/decompose-large-task/references/todoist-contract.md',
  ...[
    'SKILL.md',
    'references/acceptance-gates.md',
    'references/experiment-schema.md',
    'references/review-contract.md',
    'references/run-coordination.md',
    'references/agent-routing.md',
    'scripts/AgentHeartbeat.psm1',
  ].map((p) => source + p),
]
export function inventory(root) {
  const missing = [],
    fingerprints = {},
    runs = []
  const names = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  const agents = names(path.join(root, '.codex/agents')).filter(
    (n) => n.startsWith('gs-') && n.endsWith('.toml'),
  )
  for (const file of [...required, ...agents.map((name) => '.codex/agents/' + name)]) {
    const absolute = path.join(root, file)
    if (!fs.existsSync(absolute)) missing.push(file)
    else fingerprints[file] = revision(fs.readFileSync(absolute, 'utf8'))
  }
  const dir = path.join(root, 'temp/shared-agent-knowledge')
  for (const name of names(dir)) {
    const file = path.join(dir, name, 'heartbeat.json')
    if (!fs.existsSync(file)) continue
    try {
      const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
      const run = JSON.parse(raw)
      runs.push({
        id: run.runId,
        status: run.recoveryStatus ?? 'unknown',
        hash: revision(raw),
        risk: run.execution?.riskProfile ?? null,
        hasRecovery: Boolean(run.progress?.nextSafeAction),
        hasEvidence: Boolean(run.progress?.evidence?.length),
        sequence: run.sequence,
      })
    } catch {
      runs.push({ id: name, status: 'unknown' })
    }
  }
  return { missing, fingerprints, agents, runs }
}

export function migrate(snapshot) {
  const {
    projectId,
    parentId,
    sections: existing,
    tasks,
    runs,
    agents,
    missing,
    fingerprints,
  } = snapshot
  if (
    !projectId ||
    !parentId ||
    new Set(tasks.map((t) => t.id)).size !== tasks.length ||
    tasks.some((t) => !t.id)
  )
    throw Error('Confirm project identity and unique task IDs')
  const protectedRuns = runs.filter((r) => r.status !== 'COMPLETE')
  const parents = new Set(tasks.map((t) => t.parentId).filter(Boolean))
  return {
    projectId,
    parentId,
    existing,
    desired: sections,
    protectedRuns,
    agents,
    missing,
    fingerprints,
    retire: false,
    mode: 'read-only',
    tasks: tasks.map((t) => {
      let hold = null,
        proposed = t.section === 'Review' && t.evidence === true ? 'Human review' : t.section
      if (t.parentId || parents.has(t.id) || t.legacy)
        hold = 'reconcile hierarchy and original control data'
      else if (t.completed || t.section === 'Done') hold = 'verify human acceptance and integration'
      else if (t.section === 'Review') {
        proposed = 'Human review'
        if (t.evidence !== true) hold = 'verify technical evidence'
      } else if (t.section === 'Implementing' && !t.ownerVerified) hold = 'verify run ownership'
      else if (t.section === 'Next tasks' && !t.selected) hold = 'confirm selection'
      else if (t.section && !sections.includes(t.section)) hold = 'unknown stage'
      return { id: t.id, parentId: t.parentId ?? null, original: t.section, proposed, hold }
    }),
  }
}
export function compareRuns(before, after) {
  const delta = (k) => ([before[k], after[k]].every(Number.isFinite) ? after[k] - before[k] : null)
  const missing = (before.gates ?? []).filter((g) => !after.gates?.includes(g))
  return {
    equivalent: Boolean(
      before.gates?.length &&
        !missing.length &&
        before.recovery === 'verified' &&
        after.recovery === 'verified',
    ),
    missing,
    roundDelta: delta('rounds'),
    tokenDelta: delta('tokens'),
  }
}
