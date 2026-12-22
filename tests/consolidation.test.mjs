import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
import * as integration from '../plugins/development-workflow/scripts/integration.mjs'

const delta = (name, value = name) =>
  '### Requirement: '+name+'\n\nThe system SHALL display '+value+'.\n\n#### Scenario: Display '+name+
  '\n\n- **WHEN** a user opens the report\n- **THEN** display '+value+'.\n'
const purpose = 'Describe export behavior and how reports are delivered to users.'
const fresh = '## ADDED Requirements\n\n'+delta('Export')
const change = 'openspec/changes/feature'
const archive = 'openspec/changes/archive/2026-12-22-feature'
const canonical = 'openspec/specs/reports/spec.md'
const file = change+'/specs/reports/spec.md'

function fixture(t, setup = () => {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'workflow-prepare-'))
  t.after(() => fs.rmSync(root,{recursive:true,force:true}))
  const git = (...args) => execFileSync('git',['-c','core.fsmonitor=false',...args],
    {cwd:root,encoding:'utf8',stdio:'pipe'}).trim()
  const put = (p,content) => {
    fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true})
    fs.writeFileSync(path.join(root,p),content)
  }
  function commit() {
    git('add','.')
    git('commit','-qm','fixture')
    return git('rev-parse','HEAD')
  }
  git('init','-q','-b','main')
  git('config','user.name','Fixture')
  git('config','user.email','fixture@example.invalid')
  git('config','core.autocrlf','false')
  put('openspec/config.yaml','schema: spec-driven\n')
  put('openspec/changes/unrelated/notes.md','untouched')
  put('openspec/changes/unrelated/specs/other/spec.md',fresh)
  setup(put)
  const base = commit()
  git('switch','-qc','feature')
  put(file,fresh)
  put(change+'/proposal.md','# Feature\n')
  put(change+'/design.md','Preserve this rationale')
  put(change+'/tasks.md','- [x] Tested\n')
  const head = commit()
  const options = {root,head,base,target:'main',changes:[{id:'feature',approval:revision(fresh),
    purposes:{reports:purpose},after:[]}],date:'2026-12-22'}
  const run = (patch={}) => integration.consolidate({...options,...patch})
  return {git,put,commit,run,options}
}

test('SC1 require approval, selected prerequisites and reliable baselines',async t=>{
  const {run,options} = fixture(t, put => put('openspec/changes/legacy/specs/reports/spec.md',fresh))
  await assert.rejects(async()=>run({changes:[{id:'feature',approval:'wrong'}]}), /approval/i)
  await assert.rejects(async()=>run({changes:[{...options.changes[0],after:['missing']}]}), /dependency/)
  await assert.rejects(async()=>run(), /baseline.*reports/i)
})

test('SC2 preview, stale and interrupted preparation preserve user work',async t=>{
  const {run,git,options,put,commit} = fixture(t)
  const preview=await run()
  assert.equal(preview.changes[0].archive,archive)
  assert.equal(preview.specs[0].path,canonical)
  assert.match(preview.specs[0].after,/Export/)
  assert.equal(git('status','--porcelain'),'')
  await assert.rejects(run({preview, beforeCommit(){throw Error('interrupted')}}), /interrupted/)
  assert.equal(git('rev-parse','HEAD'),options.head)
  put('notes.md','user work')
  await assert.rejects(run({preview}),/clean/)
  const head=commit()
  await assert.rejects(run({head,preview}),/stale/i)
  assert.equal(git('show','HEAD:notes.md'),'user work')
})

test('SC2 SC3 prepare one complete archive and reuse identical result',async t=>{
  const {run,git,options}=fixture(t)
  const result=await run({preview:await run()})
  assert.equal(git('rev-parse','main'),options.base)
  assert.equal(git('rev-parse','HEAD'),options.head)
  assert.equal(git('show',result.commit+':'+archive+'/design.md'),'Preserve this rationale')
  assert.equal(git('show',result.commit+':openspec/changes/unrelated/notes.md'),'untouched')
  assert.match(git('show',result.commit+':'+canonical),/Export/)
  assert.throws(()=>git('show',result.commit+':'+file))
  git('merge','--ff-only',result.commit)
  const head=result.commit
  const retry=await run({head, date:'2026-12-23'})
  assert.equal((await run({head,date:'2026-12-23',preview:retry})).commit,head)
})

test('SC3 modify, remove and rename while preserving unrelated requirements',async t=>{
  const previous='# Reports Specification\n\n## Purpose\n\n'+purpose+'\n\n## Requirements\n\n'+
    ['Old','Drop','Modify','Keep'].map(name=>delta(name)).join('\n')
  const {run,put,commit,git}=fixture(t,put=>put(canonical,previous))
  const changes = fresh+'\n## MODIFIED Requirements\n\n'+delta('Modify','new result')+
    '\n## REMOVED Requirements\n\n### Requirement: Drop\n\n**Reason**: obsolete\n**Migration**: use Export\n'+
    '\n## RENAMED Requirements\n\n- FROM: `### Requirement: Old`\n- TO: `### Requirement: New`\n'
  put(file,changes)
  const input={head:commit(),changes:[{id:'feature',approval:revision(changes)}]}
  const result=await run({...input,preview:await run(input)})
  const actual=git('show',result.commit+':'+canonical)
  assert.match(actual,/Requirement: New/)
  assert.match(actual,/new result/)
  assert.ok(actual.includes(delta('Keep').trim()))
  assert.doesNotMatch(actual,/Requirement: (Drop|Old)/)
})

test('SC5 rehearse feature into development, rejection and separate promotion without rearchiving', async t=>{
  const {run,git,options}=fixture(t)
  git('branch','develop',options.base)
  const input={target:'develop'}
  const prepared=await run({...input,preview:await run(input)})
  assert.equal(git('rev-parse','main'),options.base)
  assert.equal(git('rev-parse','develop'),options.base)
  git('switch','-q','develop')
  git('merge','--ff-only',prepared.commit)
  const promoted=await run({head:prepared.commit,promotion:true,changes:undefined})
  assert.equal(promoted.kind,'promotion')
  assert.equal(promoted.tree,prepared.tree)
  assert.deepEqual(promoted.changes,[archive])
  assert.equal(git('rev-parse','main'),options.base)
  git('switch','-q','main')
  git('merge','--ff-only',prepared.commit)
  assert.equal(git('rev-parse','HEAD^{tree}'),promoted.tree)
})
test('SC3 a correction records an existing requirement and regression without a delta',async t=>{
  const {run,git,put,commit}=fixture(t,put=>put(canonical,'# Reports Specification\n\n## Purpose\n\n'+purpose+'\n\n## Requirements\n\n'+delta('Old')))
  git('rm','-qr',change)
  put('fix.txt','corrected')
  const head=commit()
  const correction={path:canonical,requirement:'Old',regression:'restores original export'}
  const result=await run({head,changes:undefined,correction})
  assert.equal(result.kind,'correction')
  assert.equal(result.commit,head)
  assert.deepEqual(result.changes,[])
})

test('SC3 reject archive collisions and missing canonical files on retry',async t=>{
  const {run,git,put,commit}=fixture(t)
  put(archive+'/design.md','other content')
  await assert.rejects(run({head:commit()}),/collision/)
  git('rm','-qr',archive)
  const head=commit()
  const prepared=await run({head,preview:await run({head})})
  git('merge','--ff-only',prepared.commit)
  git('rm','-q',canonical)
  await assert.rejects(run({head:commit()}),/canonical/)
})
test('SC1 SC3 multiple capabilities require the full ordered digest',async t=>{
  const {run,put,commit,options}=fixture(t)
  const second='## ADDED Requirements\n\n'+delta('View')
  put(change+'/specs/view/spec.md',second)
  const head=commit()
  await assert.rejects(run({head}),/approval/)
  const changes=[{...options.changes[0],approval:revision(fresh+'\n'+second),
    purposes:{reports:purpose,view:purpose}}]
  const preview=await run({head,changes})
  const result=await run({head,changes,preview})
  assert.equal(result.specs.length,2)
  assert.equal(result.changes.length,1)
  assert.ok(preview.specs[0].after.includes(purpose))
})

test('SC4 existing OpenSpec repositories inherit the publication gate unless explicitly Markdown', async t=>{
  const {loadPolicy} = await import('../plugins/development-workflow/scripts/policy.mjs')
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'workflow-mode-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  fs.mkdirSync(path.join(root,'openspec'))
  fs.writeFileSync(path.join(root,'openspec/config.yaml'),'schema: spec-driven')
  assert.equal(loadPolicy(root).settings.mode,'openspec')
  fs.writeFileSync(path.join(root,'development-workflow.json'),'{"mode":"markdown"}')
  assert.equal(loadPolicy(root).settings.mode,'markdown')
})

const existing='# Reports Specification\n\n## Purpose\n\n'+purpose+'\n\n## Requirements\n\n'+delta('Old')
test('SC2 SC3 SC5 retry and promote an archived proposal already on the destination',async t=>{
  const {run,git,options}=fixture(t,put=>{
    put(canonical,existing)
    put(change+'/proposal.md','# Feature\n')
    put(file,fresh)
  })
  const result=await run({preview:await run()})
  git('merge','--ff-only',result.commit)
  const head=result.commit
  const retry=await run({head})
  assert.equal(retry.already,true)
  const promoted=await run({head,changes:undefined,promotion:true})
  assert.equal(promoted.tree,result.tree)
  assert.equal(git('rev-parse','main'),options.base)
})
test('SC5 unrelated history cannot justify changed canonical requirements',async t=>{
  const {run,git,put,commit}=fixture(t, put=>put(canonical,existing))
  git('rm','-qr',change)
  put(archive+'/proposal.md','Unrelated')
  put(canonical,existing+'\n'+delta('Unexpected'))
  await assert.rejects(run({head:commit(),changes:undefined,promotion:true}),/archive|history/)
})
