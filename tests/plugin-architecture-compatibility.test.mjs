import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { checkCompanion } from '../plugins/development-workflow/scripts/compatibility.mjs'
test('rehearsal fails closed for drift or duplicate work', () => {
  const contract = JSON.parse(fs.readFileSync('tests/fixtures/companions.json'))
  for (const delta of [
    { version: 'unknown' },
    { plans: 2 },
    { specs: 2 },
    { approvals: 2 },
    { worktree: false },
    { evidence: '' },
  ]) {
    assert.equal(
      checkCompanion({ ...contract, evidence: 'dry run', ...delta }, contract).compatible,
      false,
    )
  }
  assert.equal(checkCompanion(null, contract).compatible, false)
  assert.deepEqual(checkCompanion({ ...contract, evidence: 'dry run' }, contract), {
    version: contract.version,
    compatible: true,
    reason: 'verified',
  })
})
