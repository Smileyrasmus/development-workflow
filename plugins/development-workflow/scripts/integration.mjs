import { execFileSync } from 'node:child_process'
import { isDeepStrictEqual } from 'node:util'
import fs from 'node:fs'
import path from 'node:path'

const git = (cwd, ...args) =>
  execFileSync('git', ['-c', 'core.fsmonitor=false', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
  }).trim()
export function candidate(refs) {
  const todo = new Map(refs.map((r) => [r.id, r]))
  if (todo.size !== refs.length || !refs.length) throw Error('Missing or duplicate feature')
  const order = new Map()
  while (todo.size) {
    const next = [...todo.values()].find((r) => (r.after ?? []).every((k) => order.has(k)))
    if (!next?.id) throw Error('Missing or cyclic feature dependency')
    todo.delete(next.id)
    order.set(next.id, next)
  }
  return [...order.values()]
}
export function affected(features, withdrawn) {
  const seen = new Set([withdrawn])
  for (const f of candidate(features)) if (f.after?.some((id) => seen.has(id))) seen.add(f.id)
  return [...seen]
}
const full = (s) => typeof s === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(s)
export function assemble(root, base, refs, folder) {
  if (!full(base) || !path.isAbsolute(folder) || fs.existsSync(folder))
    throw Error('Need pinned base and unused absolute destination')
  const revisions = candidate(refs).map((r) => r.sha)
  if (!revisions.every(full)) throw Error('Pin all feature commits')
  let tip = base
  for (const sha of revisions) {
    if (git(root, 'rev-parse', '--verify', sha + '^{commit}') !== sha) throw Error('Not a commit')
    const tree = git(root, 'merge-tree', '--write-tree', tip, sha).split('\n')[0]
    if (!full(tree)) throw Error('Review tree failed')
    tip = git(root, 'commit-tree', tree, '-p', tip, '-p', sha, '-m', 'Disposable integrated review')
  }
  git(root, 'worktree', 'add', '--detach', folder, tip)
  return { base, tip, revisions, folder }
}
export function inspectTree(root, target) {
  if (!full(target)) throw Error('Pin destination commit')
  const head = git(root, 'rev-parse', 'HEAD')
  const clean = !git(root, 'status', '--porcelain', '--ignored', '--untracked-files=all')
  const retained = git(root, 'merge-base', head, target) === head
  return { head, clean, retained }
}
export function integrationGate({
  destination,
  tip,
  revisions,
  approval,
  verified,
  dependenciesReady,
}) {
  return Boolean(
    verified === true &&
      dependenciesReady === true &&
      destination &&
      tip &&
      Array.isArray(revisions) &&
      revisions.length &&
      approval?.destination === destination &&
      approval.tip === tip &&
      isDeepStrictEqual(approval.revisions, revisions),
  )
}
export function historyPolicy({ fixup, dependent, shared, privateBranch }) {
  return fixup && privateBranch && !dependent && !shared ? 'fixup' : 'preserve'
}

export { consolidate } from './consolidate.mjs'
