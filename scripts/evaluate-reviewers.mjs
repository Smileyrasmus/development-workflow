import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { roleFor } from '../plugins/development-workflow/scripts/reviewer.mjs'

// Keep the rubric outside the packets given to reviewers.
export const expected = {
  S1: 'REOPEN_SPEC', S2: 'APPROVE', S3: 'REOPEN_SPEC', S4: 'APPROVE',
  P1: 'REOPEN_PLAN', P2: 'APPROVE', I1: 'REOPEN_IMPLEMENTATION', I2: 'APPROVE',
}

export function evaluate(rows) {
  if (rows === undefined) return {status:'unrun'}
  if (!Array.isArray(rows)) throw Error('Expected review results array')
  const failed = Object.keys(expected).filter(id => {
    const matches = rows.filter(r => r.id === id)
    const phase = {S:'spec',P:'plan',I:'code'}[id[0]]
    const [r] = matches
    return matches.length !== 1 || r.verdict !== expected[id] || r.reasonVerified !== true ||
      !r.location?.trim() || !r.evidence?.trim() || r.definitionVersion !== roleFor(phase).version
  })
  return { status: failed.length ? 'failed' : 'passed', failed }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2]
  const result = evaluate(file ? JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) : undefined)
  console.log(JSON.stringify(result))
  if (result.status === 'failed') process.exitCode = 1
}
