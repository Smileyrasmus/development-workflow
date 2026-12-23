import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { readiness, revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
import { selectNext, dependenciesReady, recover } from '../plugins/development-workflow/scripts/queue.mjs'
import { transition } from '../plugins/development-workflow/scripts/workflow.mjs'

const spec = 'Approved behavior', hash = revision(spec)
const decision = { outcome:'work', revision:hash, reviewed:true, actor:'human', decision:'approved', source:'decision-1' }
const plans = [{id:'p', criteria:['c'], steps:['build'], checks:['check'], inputs:'i', reviewed:true, rollback:'undo'}]
const row = {id:'work', stage:'Ready to implement', spec, revision:hash, approval:hash, decision,
  criteria:['c'], plans, planHash:revision(JSON.stringify(plans))}
const grant = {mode:'task', selected:[{id:'work', revision:hash}]}
const start = item => transition(item,{action:'start', inputs:'i', grant})
const state = {run:'r', owner:'me', stage:'Implementing', next:'resume', grant, refs:['test'], itemId:'work'}
const continuity = {live:{at:Math.floor(Date.now()/1000),allowed:true,windows:[{minutes:300,used:1},{minutes:10080,used:2}]}}

test('S4 S6 recovery cannot resume implementation after the item returned to planning', () => {
  const saved = {...state,next:'implement',stage:'Ready to implement'}
  const live = {...saved,continuity,items:[{...row,stage:'Spec approved'}]}
  assert.equal(recover(saved,live).action,'reconcile')
  assert.equal(recover(saved,{...live,items:[row]}).next,'implement')
})

test('S1 S2 S5 direct requests require an unambiguous human decision even for prior work', () => {
  const skill = 'plugins/development-workflow/skills/development-workflow/'
  const instructions = fs.readFileSync(skill+'SKILL.md','utf8')
  const lifecycle = fs.readFileSync(skill+'references/lifecycle.md','utf8')
  assert.match(instructions,/before implementation planning/i)
  for (const term of ['go ahead','clarif','unapproved draft','source','backdate'])
    assert.ok(lifecycle.includes(term),term)
})

test('S4 digest alone, unknown source and mismatched evidence cannot advance work', () => {
  for (const invalid of [{decision:undefined}, {spec:'changed'}, {spec:undefined},
    ...[{source:' '},{reviewed:false},{actor:'agent'},{decision:'pending'},
      {revision:'stale'},{outcome:'other'}].map(patch=>({decision:{...decision,...patch}}))]) {
    const item = {...row,...invalid}
    assert.equal(readiness(item,'i').ready,false)
    for (const stage of ['Spec approved','Ready to implement','Implementing'])
      assert.equal(selectNext([{...item,stage}],grant).action,'stop')
    assert.throws(()=>start(item),/approval/)
    assert.equal(dependenciesReady({id:'follow',after:['work']},[{...item,integrated:true}]),false)
  }
})

test('S3 S6 reuse the approved revision while enforcing plans, authority and reopening', () => {
  assert.equal(readiness(row,'i').ready,true)
  assert.equal(start(row).stage,'Implementing')
  assert.equal(selectNext([{...row,stage:'Spec approved'}],grant).action,'plan')
  assert.equal(selectNext([{...row,stage:'Implementing'}],grant).action,'resume')
  assert.equal(selectNext([row],{...grant,actions:['plan']}).action,'stop')
  assert.equal(readiness({...row,plans:[]},'i').ready,false)
  assert.equal(dependenciesReady({id:'follow',after:['work']},[{...row,integrated:true}]),true)
  const reopened = transition(row,{action:'reject',verdict:'REOPEN_SPEC'})
  assert.equal(reopened.decision,undefined)
  assert.equal(row.decision,decision)
})

test('S4 S6 recheck fresh decisions on resume and reuse without losing safe monitoring', () => {
  const item = {...row,stage:'Implementing'}
  const live = {...state, continuity, items:[item]}
  assert.equal(recover(state,live).action,'resume')
  for (const items of [[],[item,item],[{...item,id:'elsewhere'}],[{...item,decision:null}]])
    assert.equal(recover(state,{...live,items}).action,'reconcile')
  const job = {identity:'j', receiptPath:'receipt',stopPath:'stop'}
  const active = {...state,job}
  const jobLive = {...active,verified:true,continuity}
  assert.equal(recover(active,{...jobLive,terminal:false}).action,'monitor')
  assert.equal(recover(active,{...jobLive,terminal:true,receipt:{identity:'j',success:true}}).action,'reconcile')
})
