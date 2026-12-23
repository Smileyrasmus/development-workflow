import { isDeepStrictEqual } from 'node:util'
import { integrationGate } from './integration.mjs'
import { approved, revision } from './lifecycle.mjs'
import { held } from './queue.mjs'

export function githubTool({ choice = 'connector', denied, uncertain, missing, authorised, original, cli }) {
  if (denied || !['cli', 'connector'].includes(choice)) return 'hold'
  if (uncertain) return 'reconcile'
  if (!missing) return choice
  if (choice !== 'connector' || authorised !== true || cli?.authenticated !== true ||
      cli.access !== true || cli.available !== true) return 'hold'
  const matches = ['account', 'repo'].every(key =>
    typeof original?.[key] === 'string' && original[key].trim() && original[key] === cli?.[key])
  return matches ? 'cli' : 'hold'
}

const branch = name => typeof name === 'string' && !name.startsWith('refs/') &&
  !name.includes('..') && !name.startsWith('-') &&
  name.split('/').every(part => /^[\w-][\w.-]*$/.test(part) && !part.endsWith('.') && !part.endsWith('.lock'))

function routeFor({ config, repo, feature, promotion = false, branches }) {
  const { destination, development } = config ?? {}
  const targets = development === undefined ? [destination] : [destination, development]
  const source = promotion ? development : feature
  const target = promotion ? destination : development ?? destination
  if (config?.review !== 'github' || typeof repo !== 'string' ||
      !/^[\w-]+\/[\w-][\w.-]*$/.test(repo) || typeof promotion !== 'boolean' ||
      !Array.isArray(branches) || !branch(source) ||
      targets.some(t => !branch(t) || branches.filter(b => b === t).length !== 1) ||
      new Set(targets).size !== targets.length || (!promotion && targets.includes(feature)))
    throw Error('Invalid or ambiguous GitHub route')
  return { repo, source, target }
}

const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value)
const positive = value => Number.isSafeInteger(value) && value > 0

function verify(data, route) {
  const { item, head, base, tree, reviewed, checksPassed, independentlyReviewed } = data
  if (item?.stage !== 'Human review' || held(item) || !item.spec?.trim() ||
      revision(item.spec) !== item.approval || item.verifiedCommit !== head ||
      ![head, base, tree].every(sha) || head === base ||
      checksPassed !== true || independentlyReviewed !== true ||
      !isDeepStrictEqual(reviewed, { ...route, head, base, tree }))
    throw Error('Missing or stale PR verification')
}

function verifySpecs(data, route) {
  const c = data.consolidation
  if (data.config.mode !== 'openspec') return
  const correction = c?.kind === 'correction'
  const unchanged = (correction || data.promotion) && c?.evidence?.regression?.trim()
  if (!c || c.commit !== data.head || c.base !== data.base || c.tree !== data.tree ||
      c.target !== route.target || c.strict !== true || c.consistency !== 'verified' ||
      (data.promotion ? c.kind !== 'promotion' : !correction && c.kind !== 'feature') ||
      (c.kind === 'feature' && (!Array.isArray(c.approvals) || !c.approvals.includes(data.item.approval))) ||
      typeof c.summary !== 'string' || !c.summary.trim() || /#\d|\/issues\/\d/i.test(c.summary) ||
      !Array.isArray(c.specs) || !Array.isArray(c.changes) ||
      !c.specs.every(p => branch(p) && p.startsWith('openspec/specs/') && p.endsWith('/spec.md')) ||
      !c.changes.every(p => branch(p) && /^openspec\/changes\/archive\/[\w.-]+$/.test(p)) ||
      (correction && (!unchanged || !c.specs.includes(c.evidence.path) || !c.evidence.requirement?.trim())) ||
      (!unchanged && (!c.specs.length || !c.changes.length)))
    throw Error('Missing or stale consolidation evidence')
}

function describe({ description = {}, safeIssue, repo, head, config, consolidation }) {
  const { path, summary, steps, results, risks, rollback } = description
  // Only the dedicated reference field can mention issues.
  const fields = [summary, steps, results, risks, rollback]
  if (!branch(path) || !path.endsWith('.md') ||
      fields.some(value => typeof value !== 'string' || !value.trim() ||
        /#\d|\/issues\/\d/i.test(value)) ||
      (safeIssue !== undefined && !positive(safeIssue)))
    throw Error('Incomplete or unsafe PR description')
  const url = 'https://github.com/' + repo
  const links = config.mode === 'openspec' ? [
    consolidation.summary,
    ...consolidation.specs.map(p => 'Specification: '+url+'/blob/'+head+'/'+p),
    ...consolidation.changes.map(p => 'Decision history: '+url+'/tree/'+head+'/'+p),
  ] : ['Specification: '+url+'/blob/'+head+'/'+path]
  return [summary, ...links,
    'Verification: ' + steps, 'Results: ' + results, 'Risks: ' + risks,
    'Rollback: ' + rollback, ...(safeIssue ? ['Refs #' + safeIssue] : [])].join('\n\n')
}

// Remote refs are observations, not paths or names we intend to create.
function remoteRef(name) {
  return typeof name === 'string' && !name.endsWith('.') &&
    !/[\x00-\x20\x7f~^:?*[\x5c]|\.\.|@\{/.test(name) &&
    name.split('/').every(part => part && !part.startsWith('.') && !part.endsWith('.lock'))
}

// Input is a complete, same-repository snapshot of open PRs.
function matching(remote, route) {
  if (remote?.complete !== true || !Array.isArray(remote.pulls) ||
      !remote.pulls.every(pr => pr?.repo === route.repo && remoteRef(pr.source) &&
        remoteRef(pr.target) && sha(pr.head) && sha(pr.base) && positive(pr.number) &&
        typeof pr.draft === 'boolean')) return null
  return remote.pulls.filter(pr => pr.source === route.source && pr.target === route.target)
}

// Use the current, still-active grant. A past receipt cannot publish on its own.
function canPublish({ publish, promotion, grant, item }) {
  if (publish !== undefined) return publish === true
  if (promotion || grant?.publish === false || !Array.isArray(grant?.selected) ||
      !isDeepStrictEqual(grant, item.verifiedWith ?? item.startedWith) ||
      !item.id || item.revision !== item.approval) return false
  if (grant.actions !== undefined &&
      (!Array.isArray(grant.actions) || !grant.actions.includes('implement'))) return false
  return grant.selected.some(entry => entry.id === item.id && entry.revision === item.approval)
}

function publish(data, route) {
  const { remote, head, base } = data
  const body = describe(data)
  const pending = reason => ({ action: 'pending', reason, body })
  const matches = matching(remote, route)
  if (!matches) return pending('Refresh the remote snapshot')
  if (matches.length > 1) return pending('Ambiguous open PRs')
  const [pr] = matches
  const authorised = canPublish(data)
  if (!data.promotion && authorised && !remote.uncertain &&
      sha(remote.sourceTip) && remote.sourceTip !== head &&
      data.fastForwardFrom === remote.sourceTip &&
      (!pr || (pr.head === remote.sourceTip && pr.base === base)))
    return { action: 'push', ...route, head, body }
  if (pr) {
    if (remote.sourceTip !== head || pr.head !== head || pr.base !== base || !positive(pr.number))
      return pending('PR revisions changed')
    const url = 'https://github.com/' + route.repo + '/pull/' + pr.number
    if (pr.draft === false) return { action: 'ready', url, body }
    if (pr.draft === true && data.convertDraft === true && !remote.uncertain)
      return { action: 'mark-ready', url, body }
    return pending('Verify draft status and conversion authority')
  }
  if (!authorised || remote.uncertain) return pending('Confirm publication and prior writes')
  if (remote.sourceTip === null && !data.promotion)
    return { action: 'push', ...route, head, body }
  if (remote.sourceTip !== head) return pending('Reconcile remote branch before publication')
  return { action: 'create', ...route, head, base, draft: false, body }
}

function integration(data, route) {
  const { base, head, tree, approval, dependenciesReady, merged, destination } = data
  const pending = { action: 'pending', reason: 'Refresh integration evidence' }
  if (data.phase === 'confirm') {
    if (merged?.merged !== true || !positive(merged.number) || !sha(merged.commit) ||
        merged.repo !== route.repo || merged.source !== route.source || merged.target !== route.target ||
        merged.head !== head || merged.base !== base || destination?.repo !== route.repo ||
        destination.branch !== route.target || destination.tip !== merged.commit ||
        destination.tree !== tree) return pending
    return { action: 'integrated', commit: merged.commit }
  }
  const { remote } = data
  const matches = matching(remote, route)
  if (!matches || remote.uncertain || remote.sourceTip !== head) return pending
  const [pr] = matches
  if (matches.length !== 1 || pr.draft !== false || pr.base !== base || pr.head !== head ||
      !positive(pr.number) || approval?.repo !== route.repo || approval.source !== route.source ||
      approval.tree !== tree || !integrationGate({
        destination: route.target, tip: base, revisions: [head],
        approval, verified: true, dependenciesReady,
      })) return pending
  return { action: 'merge', ...route, number: pr.number, head, base }
}

export function pullRequest(data) {
  const route = routeFor(data)
  if (data.phase === 'route') return route
  verify(data, route)
  verifySpecs(data, route)
  if (!approved(data.item)) {
    if (data.phase === 'publish') return { action: 'pending', reason: 'Verify the human specification decision' }
    throw Error('Missing PR approval verification')
  }
  if (data.phase === 'publish') return publish(data, route)
  if (data.phase === 'integrate' || data.phase === 'confirm') return integration(data, route)
  throw Error('Unknown PR phase')
}
