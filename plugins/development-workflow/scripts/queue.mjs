import { coordinate } from './continuity.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { sections } from './providers.mjs'
import { approved } from './lifecycle.mjs'

export const held = (item) =>
  item.blocked ||
  item.needsInput ||
  item.labels?.some((l) => ['blocked', 'needs-input'].includes(l))
export function dependenciesReady(item, live = []) {
  return (item.after ?? []).every((id) => {
    const matches = live.filter((d) => d.id === id)
    const d = matches[0]
    return (
      id !== item.id &&
      matches.length === 1 &&
      !held(d) &&
      approved(d) &&
      (d.integrated === true ||
        (d.stage === 'Human review' && d.stable === true && d.verifiedCommit))
    )
  })
}
const priorities = ['resume', 'correct', 'implement', 'plan', 'investigate']
export function selectNext(items, grant = {}, deferral) {
  const parked = [],
    eligible = []
  const stop = (reason) => ({ action: 'stop', reason, parked })
  if (!['queue', 'plans', 'task'].includes(grant.mode) || !grant.selected?.length)
    return stop('no grant')
  if (grant.mode === 'task' && grant.selected.length !== 1) return stop('single task required')
  const byId = new Map(items.map((item) => [item.id, item]))
  if (
    byId.size !== items.length ||
    new Set(
      grant.selected.map((s) => (grant.mode === 'plans' ? JSON.stringify([s.id, s.planId]) : s.id)),
    ).size !== grant.selected.length
  )
    return stop('ambiguous IDs')
  for (const selection of grant.selected) {
    if (!byId.has(selection.id)) parked.push({ id: selection.id, reason: 'missing from snapshot' })
  }
  for (const item of items) {
    const { id, stage } = item
    const selected = grant.selected.find((s) => s.id === id)
    if (!selected || !id || item.parentId || item.completed || !sections.includes(stage)) continue
    const park = (reason) => parked.push({ id, reason })
    if (held(item) || (item.owner && item.owner !== grant.owner)) {
      park(item.reason || 'blocked')
      continue
    }
    if (!selected.revision || item.revision !== selected.revision) {
      park('refresh scope')
      continue
    }
    if (stage !== 'Next tasks' && !approved(item)) {
      park('missing approval')
      continue
    }
    let planIds
    if (grant.mode === 'plans') {
      const choices = grant.selected.filter((s) => s.id === id)
      planIds = choices.map((s) => s.planId)
      if (
        !item.plans?.length ||
        choices.some((s) => !s.planId || s.revision !== item.revision) ||
        planIds.length !== item.plans.length ||
        item.plans.some((p) => !planIds.includes(p.id)) ||
        new Set(item.plans.map((p) => p.id)).size !== planIds.length
      ) {
        park('partial or stale plan selection')
        continue
      }
    }
    if (!dependenciesReady(item, items)) {
      park('dependency')
      continue
    }
    let action
    if (item.interrupted && stage === 'Implementing') action = 'resume'
    else if (item.actionable && ['Implementing', 'Human review'].includes(stage)) action = 'correct'
    else if (stage === 'Implementing') action = 'resume'
    else if (stage === 'Ready to implement') action = 'implement'
    else if (stage === 'Spec approved') action = 'plan'
    else if (stage === 'Next tasks' && !item.investigated) action = 'investigate'
    else continue
    if (grant.mode === 'plans' && ['plan', 'investigate'].includes(action)) continue
    if (grant.actions && !grant.actions.includes(action)) continue
    const reason = deferral?.(item)
    if (reason) {
      park(reason)
      continue
    }
    eligible.push({
      id,
      action,
      planIds,
      rank: priorities.indexOf(action),
      risk: Number(Boolean(item.unacceptedRisk)),
    })
  }
  eligible.sort((a, b) => a.rank - b.rank || a.risk - b.risk)
  if (!eligible.length) return stop(parked.length ? 'parked work remains' : 'no eligible work')
  const { id, action, planIds } = eligible[0]
  return { id, action, parked, ...(planIds ? { planIds } : {}) }
}

export function acquire(root, owner) {
  fs.mkdirSync(root, { recursive: true })
  const file = path.join(root, 'owner.lock'),
    token = JSON.stringify({ owner, id: randomUUID() })
  fs.writeFileSync(file, token, { flag: 'wx', mode: 0o600 })
  return () => {
    if (fs.readFileSync(file, 'utf8') !== token) throw Error('Owner changed')
    fs.unlinkSync(file)
  }
}

export function saveCheckpoint(root, state) {
  if (
    !state.run ||
    !state.owner ||
    !state.grant ||
    !state.next ||
    !state.stage ||
    !state.refs?.length ||
    !Array.isArray(state.evidence)
  )
    throw Error('Incomplete checkpoint')
  const { updatedAt, ...data } = state
  fs.mkdirSync(root, { recursive: true })
  const file = path.join(root, 'checkpoint.json')
  if (fs.existsSync(file) && isDeepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), data))
    return false
  const tmp = file + '.' + randomUUID()
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { flag: 'wx', mode: 0o600 })
  fs.renameSync(tmp, file)
  return true
}

export function recover(state, live) {
  if (live.paused) return { action: 'pause' }
  if (
    held(live) ||
    live.completed ||
    !live.owner ||
    !live.grant ||
    ['stage', 'run', 'owner', 'grant', 'refs', 'job', 'itemId'].some(
      (k) => !isDeepStrictEqual(state[k], live[k]),
    )
  )
    return { action: 'reconcile' }
  if (
    state.job &&
    (!state.job.identity || !state.job.receiptPath || !state.job.stopPath || !live.verified)
  )
    return { action: 'reconcile' }
  if (live.cancelled) return { action: 'reconcile' }
  const continuity = coordinate({ ...live.continuity, state: state.continuity })
  if (continuity.action === 'stop') return { action: 'wait', continuity }
  if (state.job && live.terminal === false) return { action: 'monitor', continuity }
  // Only an explicitly non-implementation checkpoint can resume without a decision.
  if (!['investigate', 'spec', 'Next tasks'].includes(state.stage) || state.itemId) {
    const items = Array.isArray(live.items) ? live.items : []
    const selection = selectNext(items, live.grant)
    if (!state.itemId || selection.id !== state.itemId ||
        selection.action !== state.next ||
        !['plan', 'implement', 'resume', 'correct'].includes(selection.action))
      return { action: 'reconcile', continuity }
  }
  if (state.job) {
    if (
      live.terminal !== true ||
      live.receipt?.identity !== state.job.identity ||
      live.receipt.success !== true
    )
      return { action: 'reconcile', continuity }
    return { action: 'reuse', continuity }
  }
  return { action: 'resume', next: state.next, continuity }
}
