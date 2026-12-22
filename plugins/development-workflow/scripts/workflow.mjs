import { isDeepStrictEqual } from 'node:util'
import { prepareDispatch } from './compatibility.mjs'
import { coordinate } from './continuity.mjs'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { revision, readiness } from './lifecycle.mjs'
import { reviewGate } from './review.mjs'
import { inspectReview, roleFor } from './reviewer.mjs'
import { taskUpdate, boardPlan } from './providers.mjs'
import { selectNext, held, dependenciesReady } from './queue.mjs'
import { migrate } from './migration.mjs'
import { pullRequest } from './github.mjs'
import { loadPolicy } from './policy.mjs'

// Pure proposals. The agent reconciles each result against live evidence before any write.
function validationKinds(plans) {
  const kinds = Object.create(null)
  for (const plan of plans) {
    for (const id of plan.criteria) {
      const kind =
        plan.validationKinds && Object.hasOwn(plan.validationKinds, id)
          ? plan.validationKinds[id]
          : 'behavior'
      if (
        !['behavior', 'visual', 'documentation', 'refactor', 'experiment'].includes(kind) ||
        (Object.hasOwn(kinds, id) && kinds[id] !== kind)
      )
        throw Error('Invalid or conflicting validation kind')
      kinds[id] = kind
    }
  }
  return kinds
}

export function transition(item, event) {
  const { action, proof, inputs } = event
  const move = (flags, extra = {}) => ({
    ...item,
    ...taskUpdate(item, {
      research: item.labels?.includes('research'),
      blocked: item.blocked || item.labels?.includes('blocked'),
      needsInput: item.needsInput || item.labels?.includes('needs-input'),
      ...flags,
    }),
    ...extra,
  })
  if (action === 'reject') {
    if (event.verdict === 'BLOCKED')
      return move({ blocked: true }, { blocked: true, stable: false })
    const updated = move({ verdict: event.verdict })
    if (event.verdict === 'REOPEN_SPEC') delete updated.approval
    if (event.verdict !== 'REOPEN_IMPLEMENTATION') {
      delete updated.plans
      delete updated.planHash
    }
    delete updated.verifiedCommit
    delete updated.verifiedWith
    delete updated.startedWith
    delete updated.stable
    return updated
  }
  if (!item.spec || revision(item.spec) !== item.revision || item.approval !== item.revision)
    throw Error('Missing current human approval')
  if (!dependenciesReady(item, event.dependencies)) throw Error('Refresh dependencies')
  if (held(item)) throw Error('Resolve blockers first')
  const grant = event.grant
  // Finishing the current implementation does not grant permission to resume other work.
  const finishing =
    action === 'verify' &&
    grant?.actions?.includes('implement') &&
    isDeepStrictEqual(item.startedWith, grant) &&
    !item.interrupted &&
    !item.actionable
  const scope = selectNext(
    [item, ...(event.dependencies ?? [])],
    finishing ? { ...grant, actions: ['resume'] } : grant,
  )
  if (scope.id !== item.id) throw Error('Outside authorised selection')
  function verify(phase, expected) {
    if (!expected || proof?.phase !== phase || proof.revision !== expected)
      throw Error('Unmatched review revision or phase')
    const result = reviewGate({
      ...proof,
      plans: event.plans,
      validationKinds: phase === 'code' ? validationKinds(item.plans) : undefined,
      criteria: item.criteria,
      risk: item.risk,
      meaningful: item.meaningful,
      required: [...new Set([...(proof.required ?? []), ...(item.specialists?.[phase] ?? [])])],
      checks: [
        ...new Set([
          ...(proof.checks ?? []),
          ...(item.checks?.[phase] ?? []),
          ...(phase === 'code' ? item.plans.flatMap((p) => p.checks) : []),
        ]),
      ],
    })
    if (!result.ready) throw Error(result.reason)
  }
  function validate(plans) {
    const gate = readiness({ ...item, plans: plans.map((p) => ({ ...p, reviewed: true })) }, inputs)
    if (!gate.ready) throw Error(gate.reason)
  }
  if (item.stage === 'Spec approved' && action === 'prepare') {
    const planHash = revision(JSON.stringify(event.plans))
    verify('plan', planHash)
    validate(event.plans)
    validationKinds(event.plans)
    return move(
      { stage: 'Ready to implement', planValidated: true },
      { plans: event.plans, planHash },
    )
  }
  if (action === 'start' || action === 'verify') {
    if (!item.plans?.length) throw Error('Missing plans')
    if (!item.planHash || item.planHash !== revision(JSON.stringify(item.plans)))
      throw Error('Unreviewed plan')
    validate(item.plans)
  }
  if (item.stage === 'Ready to implement' && action === 'start') {
    return move({ stage: 'Implementing', started: true }, { startedWith: structuredClone(grant) })
  }
  if (item.stage === 'Implementing' && action === 'verify') {
    verify('code', event.commit)
    return move({ stage: 'Human review', verified: true }, {
      verifiedCommit: event.commit,
      verifiedWith: structuredClone(grant),
    })
  }
  throw Error('Unsupported transition')
}

export function decide(operation, data) {
  if (operation === 'continuity') return coordinate(data)
  if (['next', 'transition', 'review', 'dispatch'].includes(operation)) {
    const input = data.continuity ?? {}
    let continuity = coordinate(input)
    if (continuity.action === 'stop') return { action: 'stop', ready: false, continuity }
    if (operation === 'dispatch') {
      const result = prepareDispatch(data)
      if (result.action === 'dispatch' && data.phase !== undefined) {
        try {
          result.definition = roleFor(data.phase)
        } catch (error) {
          return { result: { action: 'park', reason: error.message }, continuity }
        }
      }
      return { result, continuity }
    }
    if (operation === 'next') {
      const defer = new Set()
      const decision = selectNext(data.items, data.grant, (item) => {
        const risk = data.deferrals?.[item.id]
        if (!risk?.reason || !Array.isArray(risk.minutes)) return
        const affected = continuity.cautions.filter((w) => risk.minutes.includes(w.minutes))
        if (!affected.length) return
        for (const w of affected) defer.add(w.minutes)
        return risk.reason
      })
      if (decision.action === 'stop' && defer.size)
        continuity = coordinate({ ...input, defer: [...defer] })
      return { ...decision, continuity }
    }
    const result = operation === 'review' ? reviewGate(data) : transition(data.item, data.event)
    return { result, continuity }
  }
  switch (operation) {
    case 'pull-request':
      return pullRequest(data)
    case 'review-role':
      return roleFor(data.phase)
    case 'review-input':
      return inspectReview(data)
    case 'board':
      return boardPlan(data)
    case 'pilot':
      return migrate(data)
    default:
      throw Error('Unknown operation')
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const operation = process.argv[2]
    const data = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''))
    if (operation === 'pull-request' && loadPolicy().settings.mode === 'openspec')
      data.config = { ...data.config, mode: 'openspec' }
    console.log(JSON.stringify(decide(operation, data), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
