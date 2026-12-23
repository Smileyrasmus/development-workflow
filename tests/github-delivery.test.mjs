import test from 'node:test'
import { approvedFixture } from './fixtures/approved.mjs'
import assert from 'node:assert/strict'
import { preview } from '../plugins/development-workflow/scripts/adopt.mjs'
import { decide, transition } from '../plugins/development-workflow/scripts/workflow.mjs'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'

const run = data => decide('pull-request', data)
const head = 'a'.repeat(40), base = 'b'.repeat(40), tree = 'c'.repeat(40)
const feature = 'codex/example'
const repo = 'example/project'
const config = { review: 'github', destination: 'main' }
const route = { config, repo, feature, branches: ['main', 'develop'], phase: 'route' }

test('GH2 review selection preserves tracker and release targets', () => {
  for (const provider of ['markdown', 'todoist']) {
    const choices = { ...config, provider, development: 'develop' }
    const plan = preview({ policy: {}, files: { 'development-workflow.json': null } }, choices)
    const saved = JSON.parse(plan.changes[0].content)
    for (const key of Object.keys(choices)) assert.equal(saved[key], choices[key])
  }
})

test('GH4 select base before branching, never publish directly to a destination', () => {
  const dual = { ...route, config: { ...config, development: 'develop' } }
  assert.deepEqual(run(route), { repo, source: feature, target: 'main' })
  assert.equal(run(dual).target, 'develop')
  assert.deepEqual(run({ ...dual, promotion: true }), { repo, source: 'develop', target: 'main' })
  for (const bad of [
    { ...route, promotion: true }, { ...dual, feature: 'main' },
    { ...dual, branches: ['main'] }, { ...dual, branches: ['main', 'develop', 'develop'] },
    { ...dual, config: { ...config, development: 'main' } },
    { ...route, config: { ...config, development: '' } },
    { ...route, feature: 'bad..name' }, { ...route, feature: 'refs/heads/main' },
  ]) assert.throws(() => run(bad), /route/)
})

const spec = 'Requirements', approval = revision(spec)
const item = { ...approvedFixture('one',spec), stage: 'Human review', verifiedCommit: head }
const reviewed = { ...run(route), head, base, tree }
const description = {
  path: 'openspec/changes/feature/specs/example/spec.md',
  summary: 'Improve onboarding', steps: 'Run pnpm test', results: 'Passed',
  risks: 'Existing setup', rollback: 'Revert feature',
}
const request = {
  ...route, phase: 'publish', head, base, tree, reviewed, checksPassed: true,
  independentlyReviewed: true, item, description, publish: true,
  remote: { complete: true, pulls: [], sourceTip: head },
}
const pr = { ...run(route), number: 12, head, base, draft: false }

test('S4 digest alone cannot authorise feature handoff', () => {
  const stale = {...item,decision:undefined}
  assert.equal(run({...request,item:stale}).action,'pending')
  assert.throws(()=>run({...request,phase:'integrate',item:stale}),/verification/)
})

test('GH1 optional reference, no issue state or closing commands', () => {
  const proposal = run(request)
  assert.equal(proposal.action, 'create')
  assert.doesNotMatch(proposal.body, /#/)
  assert.match(proposal.body, new RegExp('/blob/' + head + '/openspec/'))
  assert.match(run({ ...request, safeIssue: 42 }).body, /Refs #42/)
  for (const summary of ['Fixes #2', 'CLOSES example/project#3', 'resolved: https://github.com/x/y/issues/4']) {
    assert.throws(() => run({ ...request, description: { ...description, summary } }), /description/)
  }
})

test('GH2 reject stale approval or incomplete verification', () => {
  for (const changes of [
    { item: { ...item, spec: 'changed' } }, { item: { ...item, stage: 'Implementing' } },
    { checksPassed: false }, { independentlyReviewed: false }, { base: tree }, { head: tree },
  ]) assert.throws(() => run({ ...request, ...changes }), /verification/)
})

test('GH3 create ready PRs only with permission and reconcile uncertain writes', () => {
  const withRemote = (patch, extra = {}) => run({ ...request, ...extra, remote: { ...request.remote, ...patch } })
  assert.equal(run(request).draft, false)
  assert.equal(run({ ...request, publish: false }).action, 'pending')
  assert.equal(run({ ...request, remote: null }).action, 'pending')
  assert.equal(withRemote({ sourceTip: null }).action, 'push')
  assert.equal(withRemote({ uncertain: true }).action, 'pending')
  assert.equal(withRemote({ complete: false }).action, 'pending')
  assert.equal(withRemote({ pulls: [pr, pr] }).action, 'pending')
  assert.equal(withRemote({ pulls: [{ ...pr, head: tree }] }).action, 'pending')
  const draft = { ...pr, draft: true }
  assert.equal(withRemote({ pulls: [draft] }).action, 'pending')
  assert.equal(withRemote({ pulls: [draft] }, { convertDraft: true }).action, 'mark-ready')
  assert.equal(withRemote({ pulls: [pr], uncertain: true }).url, 'https://github.com/example/project/pull/12')
  assert.equal(withRemote({ pulls: [pr] }).action, 'ready')
})

test('GH5 require current integration evidence and verify merged destination separately', () => {
  const grant = { ...reviewed, destination: 'main', tip: base, revisions: [head] }
  const merge = { ...request, phase: 'integrate', approval: grant, dependenciesReady: true,
    remote: { ...request.remote, pulls: [pr] } }
  assert.equal(run(merge).action, 'merge')
  for (const patch of [{ approval: undefined }, { dependenciesReady: false },
    { approval: { ...grant, tree: head } }, { remote: request.remote }])
    assert.equal(run({ ...merge, ...patch }).action, 'pending')
  assert.throws(() => run({ ...merge, tree: head }), /verification/)
  const commit = 'd'.repeat(40)
  const verify = { ...merge, phase: 'confirm', merged: { ...pr, commit, merged: true },
    destination: { repo, branch: 'main', tip: commit, tree } }
  assert.equal(run(verify).action, 'integrated')
  assert.equal(run({ ...verify, destination: { ...verify.destination, tree: base } }).action, 'pending')
  assert.equal(run({ ...verify, merged: { ...pr, commit } }).action, 'pending')
})

test('GH4 GH5 a promotion needs its own review and cannot push development', () => {
  const promotion = { ...request, promotion: true, config: { ...config, development: 'develop' } }
  assert.throws(() => run(promotion), /verification/)
  promotion.reviewed = { ...reviewed, source: 'develop' }
  assert.equal(run(promotion).action, 'create')
  assert.equal(run({ ...promotion, remote: { ...request.remote, sourceTip: null } }).action, 'pending')
  const advanced = { ...promotion, head: tree, item: { ...item, verifiedCommit: tree } }
  assert.throws(() => run(advanced), /verification/)
})

test('GH3 trusted updates can advance an owned PR branch without a second PR', () => {
  const prior = 'e'.repeat(40)
  const remote = { complete: true, sourceTip: prior, pulls: [{ ...pr, head: prior }] }
  assert.equal(run({ ...request, remote }).action, 'pending')
  const update = { ...request, remote, fastForwardFrom: prior }
  assert.equal(run(update).action, 'push')
  assert.equal(run({ ...update, publish: false }).action, 'pending')
  assert.equal(run({ ...update, remote: { ...remote, uncertain: true } }).action, 'pending')
})

test('GH3 malformed snapshots never authorise publication', () => {
  const remote = { ...request.remote, pulls: [{}] }
  assert.equal(run({ ...request, remote }).action, 'pending')
})

test('GH3 GH5 unrelated valid Git refs do not block publication or integration', () => {
  const unrelated = { ...pr, number: 44, source: 'feature/c++' }
  const remote = { ...request.remote, pulls: [unrelated] }
  assert.equal(run({ ...request, remote }).action, 'create')
  const approval = { ...reviewed, destination: 'main', tip: base, revisions: [head] }
  assert.equal(run({ ...request, phase: 'integrate', approval, dependenciesReady: true,
    remote: { ...remote, pulls: [pr, unrelated] } }).action, 'merge')
  for (const source of ['a~b', 'a:b', '.bad', 'x/.bad', 'bad.lock', 'bad name', 'a@{b', 'bad\\name']) {
    assert.equal(run({ ...request, remote: { ...remote, pulls: [{ ...unrelated, source }] } }).action, 'pending')
  }
})

test('GH3 an active implementation grant covers its verified feature handoff only', () => {
  const grant = { mode: 'task', actions: ['implement'], selected: [{ id: 'one', revision: approval }] }
  const verified = { ...item, id: 'one', revision: approval, startedWith: grant }
  const handoff = { ...request, item: verified, grant, publish: undefined }
  assert.equal(run(handoff).action, 'create')
  assert.equal(run({ ...handoff, remote: { ...request.remote, sourceTip: null } }).action, 'push')
  for (const patch of [
    { publish: false }, { grant: undefined }, { grant: { ...grant, actions: ['plan'] } },
    { item: { ...verified, id: 'two' } }, { item: { ...verified, revision: tree } },
    { promotion: true, config: { ...config, development: 'develop' },
      reviewed: { ...reviewed, source: 'develop' } },
  ]) assert.equal(run({ ...handoff, ...patch }).action, 'pending')
  for (const changes of [{ actions: ['plan'] }, { publish: false }, { selected: [] }]) {
    const restricted = { ...grant, ...changes }
    assert.equal(run({ ...handoff, grant: restricted, item: { ...verified, startedWith: restricted } }).action, 'pending')
  }
})

test('GH3 GH5 blocking a verified outcome suspends publication and integration', () => {
  const grant = { mode: 'task', actions: ['implement'], selected: [{ id: 'one', revision: approval }] }
  const verified = { ...item, id: 'one', revision: approval, verifiedWith: grant }
  const blocked = transition(verified, { action: 'reject', verdict: 'BLOCKED' })
  const held = { ...request, item: blocked, publish: undefined, grant }
  assert.throws(() => run(held), /verification/)
  assert.throws(() => run({ ...held, phase: 'integrate' }), /verification/)
  assert.throws(() => run({ ...request, item: { ...verified, labels: ['needs-input'] } }), /verification/)
})

const prepared = {
  commit:head, base, tree, target:'main', kind:'feature', approvals:[approval],
  changes:['openspec/changes/archive/2026-12-22-feature'], specs:['openspec/specs/example/spec.md'],
  strict:true, consistency:'verified', summary:'Add verified export requirements',
}
const scoped = {...request, config:{...config,mode:'openspec'}, consolidation:prepared}
test('SC4 OpenSpec publication and integration require current consolidated evidence', () => {
  for(const phase of ['publish','integrate','confirm']) {
    assert.throws(()=>run({...scoped,phase,consolidation:null}),/consolidation/)
    for(const patch of [{commit:tree},{base:head},{target:'dev'},{tree:head},{strict:false},
      {consistency:'conflict'},{approvals:[]},{changes:[]},{specs:['../outside']}]) {
      assert.throws(()=>run({...scoped,phase,consolidation:{...prepared,...patch}}),/consolidation/)
    }
  }
  const {body}=run(scoped)
  assert.ok(body.includes('/blob/'+head+'/'+prepared.specs[0]))
  assert.ok(body.includes('/tree/'+head+'/'+prepared.changes[0]))
  assert.ok(!body.includes(description.path))
  assert.ok(body.includes(prepared.summary))
  assert.equal(run({...scoped,config:{...config,mode:'markdown'},consolidation:null}).action,'create')
})
test('SC5 a promotion needs a fresh review of its own result',()=>{
  const promotion={...scoped,promotion:true,config:{...scoped.config,development:'develop'},
    reviewed:{...reviewed,source:'develop'}}
  assert.throws(()=>run(promotion),/consolidation/)
  assert.equal(run({...promotion,consolidation:{...prepared,kind:'promotion'}}).action,'create')
  const merged={...pr,commit:'d'.repeat(40),merged:true}
  const confirm={...scoped,phase:'confirm',merged,destination:{repo,branch:'main',tip:merged.commit,tree}}
  assert.equal(run(confirm).action,'integrated')
  assert.equal(run({...confirm,destination:{...confirm.destination,tree:base}}).action,'pending')
})
