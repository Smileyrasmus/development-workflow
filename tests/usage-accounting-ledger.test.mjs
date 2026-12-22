import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { openLedger, ingest } from '../plugins/development-workflow/scripts/usage/ledger.mjs'
import { readBatch } from '../plugins/development-workflow/scripts/usage/reader.mjs'
const fixture = 'tests/fixtures/usage/'
const events = fs
  .readFileSync(fixture + 'events.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))

test('transaction rolls back both rows and source cursor', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const db = openLedger(path.join(dir, 'db'))
  const batch = { ...readBatch(fixture + 'records.jsonl'), events, source: 'one' }
  db.exec("CREATE TRIGGER fail BEFORE INSERT ON cursors BEGIN SELECT RAISE(ABORT,'test'); END;")
  assert.throws(() => ingest(db, batch), /test/)
  const count = () => db.prepare('SELECT count(*) n FROM responses').get().n
  assert.equal(count(), 0)
  db.exec('DROP TRIGGER fail')
  ingest(db, batch)
  ingest(db, { ...batch, source: 'two' })
  assert.equal(count(), 1)
  db.close()
  const reopened = openLedger(path.join(dir, 'db'))
  assert.equal(reopened.prepare('SELECT count(*) n FROM cursors').get().n, 2)
  reopened.close()
})

test('historical assignments exclude caller paths and unrecognised values', () => {
  const db = openLedger(':memory:')
  const batch = readBatch(fixture + 'records.jsonl')
  ingest(db, {
    ...batch,
    historical: true,
    source: 'one',
    events: [{ ...events[0], file: 'C:/private-local-source', secretMarker: 'secret' }],
  })
  for (const table of ['events', 'assignments']) {
    const { data } = db.prepare('SELECT data FROM ' + table).get()
    assert.doesNotMatch(data, /private-local-source|secretMarker/)
  }
  db.close()
})
