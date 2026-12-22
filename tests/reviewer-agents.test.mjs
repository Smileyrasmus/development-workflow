import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { decide } from '../plugins/development-workflow/scripts/workflow.mjs'
import { reviewGate } from '../plugins/development-workflow/scripts/review.mjs'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
const inspect = data => decide('review-input', data)
const examples = fs.readFileSync(new URL('./fixtures/review/cases.json', import.meta.url), 'utf8')
const cases = JSON.parse(examples)
const scan = spec => inspect({phase:'spec', spec, capability:'example', revision:revision(spec)})
test('RA1 RA5 load a versioned phase definition and refuse unknown roles', () => {
  const versions = new Set()
  for (const phase of ['spec','plan','code']) {
    const role = decide('review-role', {phase})
    assert.equal(role.phase, phase)
    assert.equal(role.version, revision(role.instructions))
    versions.add(role.version)
  }
  assert.equal(versions.size, 3)
  assert.throws(() => decide('review-role',{phase:'../unknown'}))
})
test('RA2 RA7 original mixed scenario warns on final line, corrected and valid controls pass', () => {
  const report = scan(cases.S1)
  assert.equal(report.findings[0].line, 7)
  assert.equal(report.findings[0].check, 'alternative-trigger')
  assert.equal(report.findings[0].severity, 'warning')
  assert.equal(scan(cases.S2).units.length,2)
  for(const sample of [cases.S2,cases.S3,cases.S4]) assert.deepEqual(scan(sample).findings,[])
  assert.equal(scan(cases.S2+'\n~~~markdown\n'+cases.S1+'\n~~~').units.length,2)
  assert.throws(()=>scan(cases.S1+'\n'+cases.S1))
  assert.throws(()=>scan(''))
  assert.ok(scan(cases.S1.split('- **THEN**')[0]).findings.some(f=>f.check==='missing-result'))
})
test('RA3 RA4 plan and code report missing coverage and failed cycles', () => {
  const plan = plans => inspect({phase:'plan', plans, criteria:['A'], revision:revision(JSON.stringify(plans))})
  assert.deepEqual(plan(cases.P2).findings,[])
  assert.ok(plan([{...cases.P2[0],checks:[]}]).findings.length)
  assert.ok(plan([{...cases.P2[0],after:['x']}]).findings.length)
  const code = cycles => inspect({phase:'code', revision:'abc',criteria:['A'],cycles,checks:['suite'],passed:['suite']})
  assert.ok(code([]).findings.length)
  assert.deepEqual(code(cases.I2.cycles).findings,[])
  assert.ok(code([{...cases.I2.cycles[0],revision:'old'}]).findings.length)
})

test('RA6 RA7 incomplete, stale and mismatched receipts cannot certify a specification', () => {
  const spec = cases.S2
  const report = scan(spec)
  const input = {phase:'spec', spec, capability:'example', revision:revision(spec), risk:'complex',
    criteria:['Example'], author:'dev'}
  const receipt = {phase:'spec', revision:input.revision, role:'general', reviewer:'r',
    coverage:['general'],criteria:input.criteria, verdict:'APPROVE',evidence:'source',
    definitionVersion:report.definitionVersion,
    observations:Object.fromEntries(report.units.map(id=>[id,'trigger and results checked']))}
  const run = patch => reviewGate({...input,receipts:[{...receipt,...patch}]})
  assert.equal(run({}).ready,true)
  for(const patch of [{phase:'code'},{definitionVersion:'stale'},
    {observations:{[report.units[0]]:'only one'}},{observations:null}])
    assert.equal(run(patch).ready,false)
  const flagged = scan(cases.S1)
  const request = { ...input, spec:cases.S1,revision:flagged.revision }
  const r = {...receipt,revision:flagged.revision,observations:{[flagged.units[0]]:'checked'}}
  assert.equal(reviewGate({...request,receipts:[r]}).ready,false)
  assert.equal(reviewGate({...request,receipts:[{...r,verdict:'REOPEN_SPEC'}]}).action,'Next tasks')
})
test('RA5 malformed inputs fail closed through the CLI', async () => {
  const {spawnSync} = await import('node:child_process')
  const result = spawnSync(process.execPath,['plugins/development-workflow/scripts/workflow.mjs','review-input'],
    { input:JSON.stringify({phase:'spec',spec:'invalid',revision:'wrong'}), encoding:'utf8' })
  assert.equal(result.status,1)
  assert.match(result.stderr,/specification/)
})

test('RA7 score live cases separately and distinguish unavailable evaluations', async () => {
  const { evaluate, expected } = await import('../scripts/evaluate-reviewers.mjs')
  assert.equal(evaluate().status,'unrun')
  const rows = Object.entries(expected).map(([id, verdict]) => ({
    id, verdict, location:'scenario line', evidence:'rubric explanation', reasonVerified:true,
    definitionVersion:decide('review-role',{phase:({S:'spec',P:'plan',I:'code'})[id[0]]}).version,
  }))
  assert.equal(evaluate(rows).status,'passed')
  for(const id of ['S1','S2','S3','S4','P1','I1']) {
    const changed = rows.map(r => r.id === id ? {...r, verdict:r.verdict==='APPROVE'?'REOPEN_SPEC':'APPROVE'}:r)
    assert.deepEqual(evaluate(changed).failed,[id])
  }
})

test('RA5 RA6 self-checks still need valid inputs and warning dispositions', () => {
  const run = (spec,dispositions) => reviewGate({phase:'spec',risk:'routine',selfChecked:true,
    author:'author',capability:'example',criteria:['Example'],revision:revision(spec),spec,dispositions})
  assert.equal(run(cases.S1.split('- **THEN**')[0]).ready,false)
  assert.equal(run(cases.S1).ready,false)
  assert.equal(run(cases.S4).ready,true)
  const warning = cases.S4.replace('display the number','if available, display the number')
  assert.equal(run(warning,{'alternative-trigger:7':'Same export, count already present.'}).ready,true)
})
