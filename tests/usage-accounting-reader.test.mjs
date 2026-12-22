import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { readBatch, splitTokens } from '../plugins/development-workflow/scripts/usage/reader.mjs'
const fixture = 'tests/fixtures/usage/'
const events = fs
  .readFileSync(fixture + 'events.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))

test('metadata, partial lines and rotation', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = path.join(dir, 'sample')
  const input = fs.readFileSync(fixture + 'records.jsonl')
  fs.writeFileSync(file, input.subarray(0, input.length - 4))
  const a = readBatch(file)
  assert.equal(a.rows.length, 1)
  assert.equal(JSON.stringify(a).includes('secretMarker'), false)
  assert.equal(a.rows[0].effort, 'low')
  assert.equal(a.snapshots.length, 0)
  fs.appendFileSync(file, input.subarray(input.length - 4))
  const b = readBatch(file, a.next)
  assert.equal(b.rows[0].effort, 'high')
  assert.equal(b.rows[0].speed, null)
  assert.equal(readBatch(file, b.next).rows.length, 0)
  fs.writeFileSync(file, 'bad json\n')
  assert.ok(readBatch(file, b.next).gaps.length)
  assert.deepEqual(
    splitTokens({
      input_tokens: 1000,
      cached_input_tokens: 400,
      output_tokens: 200,
      reasoning_output_tokens: 50,
      total_tokens: 1200,
    }),
    { uncached: 600, cached: 400, output: 200, reasoning: 50, total: 1200 },
  )
})

test('a cumulative-only stream exposes a coverage gap, not an exact measurement', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow-legacy-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = path.join(dir, 'legacy')
  fs.writeFileSync(
    file,
    JSON.stringify({
      type: 'event_msg',
      timestamp: events[0].at,
      payload: { type: 'token_count', info: { total_token_usage: { total_tokens: 12 } } },
    }) + '\n',
  )
  const result = readBatch(file)
  assert.equal(result.fallback[0].cumulative, 12)
  assert.ok(result.gaps.length)
  assert.deepEqual(result.rows, [])
})

test('reject structured counts and non-scalar timestamps', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metadata-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = path.join(dir, 'sample')
  const sample = JSON.parse(fs.readFileSync(fixture + 'records.jsonl', 'utf8').split('\n')[3])
  const invalid = [
    { ...sample, timestamp: [sample.timestamp] },
    ...['reasoning_output_tokens', 'cache_write_input_tokens'].map((key) => ({
      ...sample,
      payload: {
        ...sample.payload,
        usage: { ...sample.payload.usage, [key]: { secretMarker: true } },
      },
    })),
  ]
  fs.writeFileSync(file, invalid.map((v) => JSON.stringify(v) + '\n').join(''))
  assert.equal(readBatch(file).rows.length, 0)
  assert.ok(!JSON.stringify(readBatch(file)).includes('secretMarker'))
})
