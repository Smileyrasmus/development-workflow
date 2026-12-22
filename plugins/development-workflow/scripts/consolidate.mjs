import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { candidate } from './integration.mjs'
import { diagnose, runCommand } from './doctor.mjs'
import { revision } from './lifecycle.mjs'

const sha = value => /^[a-f0-9]{40}$/.test(value)
const prefix = 'openspec/changes/'
const archiveRoot = prefix + 'archive/'
const bufferLimit = 64 * 1024 * 1024

function repository(root, temp) {
  const env = { ...process.env, GIT_INDEX_FILE: path.join(temp,'private-index') }
  const run = (args, input, privateIndex = false) => execFileSync('git',
    ['-c','core.fsmonitor=false',...args], {cwd: root, input, maxBuffer:bufferLimit,
      env: privateIndex ? env : process.env, stdio:'pipe'})
  const git = (...args) => run(args).toString().trim()
  function files(ref) {
    const result = new Map()
    const paths = new Set()
    for (const row of run(['ls-tree','-rz',ref,'--','openspec']).toString().split('\0').filter(Boolean)) {
      const match = row.match(/^(100644|100755) blob ([a-f0-9]+)\t(.+)$/)
      if (!match) throw Error('Unsupported OpenSpec entry: '+row)
      const [,mode,oid,name] = match
      if (name.includes('\\') || name.includes(':') || paths.has(name.toLowerCase()) ||
          name.split('/').some(part => !part || /[. ]$/.test(part)))
        throw Error('Ambiguous path: '+name)
      paths.add(name.toLowerCase())
      result.set(name,{mode,oid})
    }
    return result
  }
  function materialize(files) {
    if (!files.size) return
    const input = [...files.values()].map(f=>f.oid+'\n').join('')
    const data = run(['cat-file','--batch'],input)
    let offset = 0
    for (const [name,info] of files) {
      const end = data.indexOf(10,offset)
      const [oid,type,len] = data.toString('utf8',offset,end).split(' ')
      if (oid !== info.oid || type !== 'blob') throw Error('Missing input: '+name)
      offset = end + 1
      const dest = path.join(temp,name)
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      fs.writeFileSync(dest,data.subarray(offset,offset+Number(len)),{flag:'wx'})
      offset += Number(len)+1
    }
  }
  function tree(head, moves, specs) {
    run(['read-tree',head],undefined,true)
    const entries = []
    for (const {from,to,oid,mode} of moves) {
      entries.push('0 '+ '0'.repeat(40)+'\t'+from, mode+' '+oid+'\t'+to)
    }
    for (const spec of specs) {
      const oid = run(['hash-object','-w','--stdin'],spec.after).toString().trim()
      entries.push('100644 '+oid+'\t'+spec.path)
    }
    run(['update-index','-z','--index-info'],entries.join('\0')+'\0',true)
    return run(['write-tree'],undefined,true).toString().trim()
  }
  return {git,files,materialize,tree,blob:oid=>run(['cat-file','blob',oid])}
}

function checkInputs({head,base,target,baseRef=target}, git) {
  if (!sha(head) || !sha(base) || !target || !/^[\w./-]+$/.test(baseRef) ||
      baseRef.startsWith('-') || (baseRef !== target && baseRef !== 'origin/'+target) ||
      git('rev-parse','HEAD') !== head || git('rev-parse',baseRef) !== base ||
      git('merge-base',head,base) !== base || git('branch','--show-current') === target)
    throw Error('Stale source or destination. Refresh feature against target.')
  if (git('status','--porcelain','--untracked-files=all')) throw Error('Need a clean isolated checkout')
}

function select({changes,date}, files, baseline) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Supply an archive date')
  return candidate(changes).map(({id,approval,purposes={}}) => {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || id === 'archive') throw Error('Invalid change id')
    const active = prefix+id
    const prior = new Set()
    for (const name of files.keys()) {
      if (name.startsWith(archiveRoot) && name.split('/')[3]?.slice(11) === id)
        prior.add(name.split('/').slice(0,4).join('/'))
    }
    const archive = [...prior][0] ?? archiveRoot+date+'-'+id
    const existing = prior.size === 1
    if (prior.size > 1 || [...baseline.keys()].some(n=>n.startsWith(archive+'/')) ||
        (existing && [...files.keys()].some(n=>n.startsWith(active+'/'))))
      throw Error('Archive collision: '+archive)
    const folder = existing ? archive : active
    const paths = [...files.keys()].filter(n=>n.startsWith(folder+'/'))
    const deltas = paths.filter(n=>n.startsWith(folder+'/specs/') && n.endsWith('/spec.md')).sort()
    if (!deltas.length || !paths.includes(folder+'/proposal.md')) throw Error('Incomplete change: '+folder)
    return {id,approval,archive,existing,folder,paths,deltas,purposes}
  })
}

// Apply only inside a temporary copy. The version pin guards OpenSpec's internal API.
async function engine() {
  const pkg = path.resolve('node_modules/@fission-ai/openspec')
  if (JSON.parse(fs.readFileSync(path.join(pkg,'package.json'))).version !== '2.4.1')
    throw Error('Restore the locked OpenSpec 2.4.1 engine')
  const module = await import(pathToFileURL(path.join(pkg,'dist/core/specs-apply.js')))
  return { ...module, validate(cwd) {
    try {
      execFileSync(process.execPath,[path.join(pkg,'bin/openspec.js'),'validate','--all','--strict'],
        {cwd,stdio:'pipe',env:{...process.env,OPENSPEC_TELEMETRY:'0'}})
    } catch (e) { throw Error('Strict validation failed: '+e.stdout+e.stderr) }
  }}
}

// A destination may already contain the active proposal. Its disappearance
// is valid only when the file is present under the corresponding new archive.
function archivedMove(name, files, archives) {
  if (files.has(name) || !name.startsWith(prefix) || name.startsWith(archiveRoot)) return false
  return [...archives].some(folder => {
    const id = folder.slice(archiveRoot.length + 11)
    const active = prefix + id
    return name.startsWith(active+'/') && files.has(folder+name.slice(active.length))
  })
}

function verifyExisting(input, repo, files, baseline, tools, temp) {
  const {head, base, target, promotion, correction} = input
  if (input.changes?.length || (promotion && correction)) throw Error('Ambiguous consolidation scope')
  const changed = [...new Set([...files.keys(),...baseline.keys()])].filter(name =>
    baseline.get(name)?.oid !== files.get(name)?.oid)
  const specs = [], archives = new Set()
  let evidence
  if (correction) {
    const {path:name, requirement, regression} = correction
    if (changed.length || !files.has(name) || !name.startsWith('openspec/specs/') ||
        !name.endsWith('/spec.md') || !requirement?.trim() || !regression?.trim() ||
        !repo.blob(files.get(name).oid).toString().split(/\r?\n/).includes('### Requirement: '+requirement))
      throw Error('Correction requires unchanged specs, an existing requirement and regression evidence')
    specs.push(name)
    evidence = correction
  } else {
    const removed = []
    const covered = new Set()
    for (const name of changed) {
      if (name.startsWith(archiveRoot)) {
        const archive = name.split('/').slice(0,4).join('/')
        if ([...baseline.keys()].some(n => n.startsWith(archive+'/')))
          throw Error('Previously integrated archive changed: '+archive)
        archives.add(archive)
      } else if (name.startsWith('openspec/specs/') && name.endsWith('/spec.md') && files.has(name)) {
        specs.push(name)
      } else if (!files.has(name)) removed.push(name)
      else throw Error('Unresolved promotion change: '+name)
    }
    for (const name of removed) {
      if (!archivedMove(name, files, archives)) throw Error('Unresolved promotion change: '+name)
    }
    if (!specs.length && !archives.size) {
      if (!input.unchanged?.regression?.trim()) throw Error('Supply reviewed unchanged-behavior evidence')
      evidence = input.unchanged
    }
    for (const folder of archives) {
      if (!files.has(folder+'/proposal.md') ||
          !/^\d{4}-\d{2}-\d{2}-[a-z0-9][a-z0-9-]*$/.test(folder.slice(archiveRoot.length)))
        throw Error('Incomplete archive: '+folder)
      let count = 0
      for (const delta of files.keys()) {
        if (delta.startsWith(folder+'/specs/') && delta.endsWith('/spec.md')) {
          const canonical = 'openspec'+delta.slice(folder.length)
          if (!files.has(canonical)) throw Error('Missing canonical file: '+canonical)
          covered.add(canonical)
          count++
          if (!specs.includes(canonical)) specs.push(canonical)
        }
      }
      if (!count) throw Error('Missing delta history: '+folder)
    }
    for (const name of specs) {
      if (!covered.has(name)) throw Error('Missing promotion history for '+name)
    }
  }
  tools.validate(temp)
  checkInputs(input,repo.git)
  return {kind:promotion?'promotion':'correction',commit:head,base,target,
    tree:repo.git('rev-parse',head+'^{tree}'),specs,changes:[...archives],evidence,strict:true}
}

export async function consolidate(input) {
  const {root=process.cwd(), head,base,target,preview,beforeCommit} = input
  const temp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(),'workflow-specs-')))
  try {
    const repo = repository(root,temp)
    checkInputs(input,repo.git)
    const files = repo.files(head), baseline = repo.files(base)
    repo.materialize(files)
    const read = name => fs.readFileSync(path.join(temp,name),'utf8')
    const tools = await engine()
    if (input.promotion || input.correction)
      return verifyExisting(input,repo,files,baseline,tools,temp)
    const selected = select(input,files,baseline)
    const specs = new Map(), moves = [], changes = []
    for (const change of selected) {
      const {id,folder,archive,existing,paths,deltas,approval,purposes} = change
      if (revision(deltas.map(read).join('\n')) !== approval) throw Error('Refresh approval for '+id)
      const requirements = []
      for (const delta of deltas) {
        const cap = delta.slice(folder.length+7,-8)
        if (!/^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)*$/.test(cap)) throw Error('Invalid capability: '+cap)
        const name = 'openspec/specs/'+cap+'/spec.md'
        const dest = path.join(temp,name)
        if (!specs.has(name)) {
          const old = baseline.get(name)
          if (!old && [...baseline.keys()].some(n=>n.startsWith(prefix) && n.endsWith('/specs/'+cap+'/spec.md')))
            throw Error('Missing historical baseline for '+cap)
          const before = old ? repo.blob(old.oid).toString() : null
          fs.mkdirSync(path.dirname(dest),{recursive:true})
          if (before === null) {
            if (fs.existsSync(dest)) fs.unlinkSync(dest)
          } else fs.writeFileSync(dest,before)
          specs.set(name,{path:name,before})
        }
        const update = {id:cap,sourceRoot:path.dirname(path.join(temp,delta)),source:path.join(temp,delta),
          targetRoot:path.dirname(dest),target:dest,exists:fs.existsSync(dest)}
        const result = await tools.buildUpdatedSpec(update,id,{silent:true})
        if (result.warnings.length || result.noRequirementBlocks)
          throw Error('Reconcile '+delta+': '+(result.warnings.join('; ') || 'empty capability'))
        let after = result.rebuilt
        if (!update.exists && !/^## Purpose\s*$/m.test(read(delta))) {
          if (!purposes[cap]?.trim()) throw Error('Supply purpose for '+cap)
          after = after.replace(tools.buildSpecSkeleton(cap,id),()=>tools.buildSpecSkeleton(cap,id,purposes[cap]))
        }
        fs.writeFileSync(dest,after)
        specs.get(name).after = after
        requirements.push({cap,counts:result.counts,delta:read(delta)})
      }
      if (!existing) {
        for (const from of paths) moves.push({from,to:archive+from.slice(folder.length),...files.get(from)})
        fs.mkdirSync(path.join(temp,archiveRoot),{recursive:true})
        fs.renameSync(path.join(temp,folder),path.join(temp,archive))
      }
      changes.push({id,approval,archive,requirements})
    }
    const already = selected.every(c=>c.existing)
    if (already) {
      for (const [name,spec] of specs) {
        if (!files.has(name) || repo.blob(files.get(name).oid).toString() !== spec.after)
          throw Error('Missing or inconsistent canonical file: '+name)
      }
    }
    for (const name of new Set([...baseline.keys(),...files.keys()])) {
      if (files.get(name)?.oid === baseline.get(name)?.oid) continue
      if (selected.some(c=>name.startsWith(c.folder+'/'))) continue
      if (already && archivedMove(name, files, changes.map(c=>c.archive))) continue
      if (already && specs.has(name) && files.has(name) &&
          repo.blob(files.get(name).oid).toString() === specs.get(name).after) continue
      throw Error('Unselected OpenSpec edit: '+name)
    }
    const report = {head,base,target,changes,specs:[...specs.values()],moves,already}
    if (!preview) return report
    if (!isDeepStrictEqual(report,preview)) throw Error('Stale preview. Rebuild before applying.')
    tools.validate(temp)
    const tree = already ? repo.git('rev-parse',head+'^{tree}') : repo.tree(head,moves,report.specs)
    beforeCommit?.()
    checkInputs(input,repo.git)
    const commit = already ? head : repo.git('commit-tree',tree,'-p',head,'-m','Consolidate '+changes.map(c=>c.id).join(', '))
    return {commit,tree,base,target,kind:'feature',strict:true,approvals:changes.map(c=>c.approval),
      changes:changes.map(c=>c.archive),specs:report.specs.map(s=>s.path)}
  } finally {
    fs.rmSync(temp,{recursive:true,force:true})
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,''))
    if (!diagnose(runCommand,{openspec:true}).available.openspec)
      throw Error('Cannot verify locked OpenSpec toolchain. Check doctor output in the host environment.')
    const [option, file] = process.argv.slice(2)
    if (option && (option !== '--apply' || !file)) throw Error('Expected --apply PREVIEW.json')
    const preview = option ? JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')) : undefined
    if (option && !preview?.head) throw Error('Invalid preview')
    const result = await consolidate({...input,preview,root:process.cwd()})
    console.log(JSON.stringify(result,null,2))
  } catch (e) { console.error(e.message); process.exitCode = 1 }
}
