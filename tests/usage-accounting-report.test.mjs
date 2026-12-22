import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { openLedger, ingest } from '../plugins/development-workflow/scripts/usage/ledger.mjs'
import { readBatch } from '../plugins/development-workflow/scripts/usage/reader.mjs'
import { report } from '../plugins/development-workflow/scripts/usage/report.mjs'
const fixture = 'tests/fixtures/usage/'
const events = fs
  .readFileSync(fixture + 'events.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))

test('measured usage, missing rates and shared snapshots', () => {
  const db = openLedger(':memory:')
  const batch = readBatch(fixture + 'records.jsonl', null, { snapshots: true })
  ingest(db, { ...batch, events, source: 'one' })
  const result = report(db, { plan: 'test' }, JSON.parse(fs.readFileSync(fixture + 'rates.json')))
  assert.equal(result.measured.total, 1200)
  assert.equal(result.estimated.credits, 0.0104)
  assert.equal(report(db, {}, []).estimated.credits, null)
  assert.equal(result.observed.conclusive, false)
  assert.equal(result.groups[0].stage, 'plan')
  db.close()
})

test('credit and allowance windows remain independent', () => {
  const db = openLedger(':memory:')
  const batch = readBatch(fixture + 'records.jsonl', null, { snapshots: true })
  const s = batch.snapshots[0]
  batch.snapshots.push(
    { ...s, used: 34, at: '2026-12-21T12:00:10Z' },
    { ...s, reset: s.reset + 300, used: 1, at: '2026-12-21T12:00:20Z' },
  )
  ingest(db, { ...batch, source: 'one', events })
  assert.deepEqual(
    report(db).observed.windows.map((w) => w.changePercent),
    [4, null],
  )
  db.close()
})

test('unrelated filter cannot expose other activity, gaps or allowance readings', () => {
  const db = openLedger(':memory:')
  const batch = readBatch(fixture + 'records.jsonl', null, { snapshots: true })
  ingest(db, { ...batch, source: 'one', events, gaps: ['unknown format'], runId: 'r' })
  for (const filters of [{ projectId: 'other' }, { agentId: 'another' }, { taskId: 'unrelated' }]) {
    const result = report(db, filters)
    assert.deepEqual(result.activity, [])
    assert.deepEqual(result.coverage.gaps, [])
    assert.deepEqual(result.observed.windows, [])
  }
  db.close()
})
