import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import * as adopt from '../plugins/development-workflow/scripts/adopt.mjs'

const options = { interactive: true, assessment: 'compatible' }
function fixture(t, content) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'adopt instructions ')))
  t.after(() => fs.rmSync(root, {recursive:true, force:true}))
  execFileSync('git',['init','-q'],{cwd:root})
  const file = path.join(root,'AGENTS.md')
  if (content !== undefined) fs.writeFileSync(file,content)
  const preview = extra => adopt.previewInstructions?.(root,{...options,...extra})
  return {root,file,preview}
}
const accept = p => adopt.applyInstructions(p,structuredClone(p))

test('A1 A4 exact creation, verification and no duplicate prompt', t => {
  const {file,preview} = fixture(t)
  const p = preview()
  assert.equal(p?.path,file)
  assert.match(p.append,/development-workflow:development-workflow/)
  assert.match(p.append,/explicit human approval/)
  assert.equal(accept(p),1)
  assert.equal(fs.readFileSync(file,'utf8'),p.append)
  assert.equal(preview().action,'present')
})

test('A2 A4 preserve bytes and recognise equivalent human guidance', t => {
  const before = '\ufeff# Rules\r\nRespect existing code.'
  const {file,preview} = fixture(t,before)
  assert.equal(preview({assessment:'equivalent'})?.action,'present')
  const p = preview()
  assert.equal(accept(p),1)
  assert.equal(fs.readFileSync(file,'utf8'),before+p.append)
})

test('A3 A6 independent decline, unknown root and non-writing modes', t => {
  for (const before of [undefined,'Initial']) {
    const {root,file,preview} = fixture(t,before)
    for (const extra of [{preview:true},{interactive:false}])
      assert.equal(preview(extra)?.action,'describe')
    assert.equal(adopt.previewInstructions(null,options).action,'describe')
    const child = path.join(root,'sub')
    fs.mkdirSync(child)
    assert.equal(adopt.previewInstructions(child,options).action,'describe')
    const p = preview()
    for (const consent of [undefined, true, {...p,append:'other'}])
      assert.equal(adopt.applyInstructions(p,consent),0)
    const config = adopt.preview(adopt.inspect(root))
    assert.equal(adopt.apply(config,config.changes),1)
    assert.equal(fs.existsSync(file) ? fs.readFileSync(file,'utf8') : undefined,before)
  }
})

test('A5 conflict requires resolution and new consent', t => {
  const {file,preview} = fixture(t,'Conflicting instructions')
  const conflict = preview({assessment:'conflict'})
  assert.equal(conflict?.action,'conflict')
  assert.match(conflict.reason,/resolve/i)
  assert.equal(accept(conflict),0)
  fs.writeFileSync(file,'Resolved')
  const safe = preview()
  assert.equal(adopt.applyInstructions(safe,conflict),0)
  assert.equal(accept(safe),1)
})

test('A7 reject redirected targets before inspection and after preview', t => {
  const {root,file,preview} = fixture(t,'Rules')
  const p = preview()
  const other = path.join(root,'other')
  fs.writeFileSync(other,'Rules')
  fs.unlinkSync(file)
  fs.linkSync(other,file)
  assert.equal(preview()?.action,'unsafe')
  assert.throws(()=>accept(p),/changed|unsafe/i)
  assert.equal(fs.readFileSync(other,'utf8'),'Rules')
  fs.unlinkSync(file)
  fs.mkdirSync(file)
  assert.equal(preview().action,'unsafe')
  assert.doesNotThrow(()=>adopt.inspect(root))
})

test('A8 stale consent cannot apply a revised edit', t => {
  const {file,preview} = fixture(t,'One')
  const p = preview()
  assert.equal(p?.action,'ask')
  fs.writeFileSync(file,'Two')
  assert.throws(()=>accept(p),/changed/)
  const fresh = preview()
  assert.equal(adopt.applyInstructions(fresh,p),0)
  assert.equal(fs.readFileSync(file,'utf8'),'Two')
  assert.equal(accept(fresh),1)
  assert.equal(fs.readFileSync(file,'utf8'),'Two'+fresh.append)
})
