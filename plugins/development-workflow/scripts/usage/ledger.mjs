import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { matchScope } from './scope.mjs'
import { digest } from './reader.mjs'

export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
export function openLedger(file) {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
    fs.closeSync(fs.openSync(file, 'a', 0o600))
  }
  const db = new DatabaseSync(file)
  try {
    db.exec('PRAGMA busy_timeout=3000; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON')
    transaction(db, () => {
      const v = db.prepare('PRAGMA user_version').get().user_version
      if (v === 0) db.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
      else if (v !== 1) throw Error('Unsupported ledger version')
      // Additive extension. Older v1 clients also cascade deletion via events.
      db.exec(`CREATE TABLE IF NOT EXISTS annotations (
        event INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        identity TEXT NOT NULL, data TEXT NOT NULL, UNIQUE(event,identity)
      )`)
    })
    return db
  } catch (e) {
    db.close()
    throw e
  }
}
export const listEvents = (db) =>
  db
    .prepare('SELECT data FROM events ORDER BY id')
    .all()
    .map((r) => JSON.parse(r.data))
export const eventFields = [
  'runId',
  'sessionId',
  'threadId',
  'turnId',
  'projectId',
  'agentId',
  'parentId',
  'phase',
  'stage',
  'at',
  'responseId',
  'taskId',
  'specId',
  'planId',
  'role',
  'round',
  'retries',
  'findings',
]
export function saveEvent(db, event) {
  const safe = Object.fromEntries(
    eventFields.filter((k) => event[k] != null).map((k) => [k, event[k]]),
  )
  if (
    !['start', 'resume', 'delegate', 'pause', 'stop'].includes(safe.phase) ||
    !['runId', 'sessionId', 'turnId', 'projectId', 'agentId'].every(
      (k) => typeof safe[k] === 'string' && safe[k],
    ) ||
    !Number.isFinite(Date.parse(safe.at)) ||
    Object.values(safe).some(
      (v) =>
        !['number', 'string'].includes(typeof v) || !/^[a-zA-Z0-9_.:+-]{1,160}$/.test(String(v)),
    )
  )
    throw Error('Invalid event')
  if (db.prepare('SELECT 1 FROM deleted WHERE id=?').get(digest(safe.runId)))
    throw Error('Deleted run')
  db.prepare('INSERT OR IGNORE INTO events(run,data) VALUES(?,?)').run(
    safe.runId,
    JSON.stringify(safe),
  )
  return safe
}
export function ingest(db, batch) {
  return transaction(db, () => {
    const registered = (batch.events ?? []).map((event) => saveEvent(db, event))
    const events = batch.historical ? registered : listEvents(db)
    const gaps = new Set(batch.gaps)
    let added = 0
    const insert = db.prepare('INSERT OR IGNORE INTO responses VALUES(?,?,?)')
    const bind = db.prepare('INSERT OR IGNORE INTO assignments VALUES(?,?,?,?)')
    for (const row of batch.rows) {
      const { status, event } = matchScope(events, row)
      if (status === 'ambiguous') gaps.add('ambiguous membership')
      if (!event) continue
      const { provider, responseId } = row
      if (db.prepare('SELECT 1 FROM deleted WHERE id=?').get(digest(provider + ':' + responseId)))
        continue
      added += Number(insert.run(provider, responseId, JSON.stringify(row)).changes)
      bind.run(provider, responseId, event.runId, JSON.stringify(event))
    }
    for (const s of batch.snapshots ?? []) {
      const { event } = matchScope(events, s)
      if (event)
        db.prepare('INSERT OR IGNORE INTO observations VALUES(?,?)').run(
          event.runId,
          JSON.stringify(s),
        )
    }
    for (const reason of gaps)
      db.prepare('INSERT OR IGNORE INTO gaps VALUES(?,?)').run(batch.runId ?? 'unknown', reason)
    if (!batch.historical)
      db.prepare('INSERT OR REPLACE INTO cursors VALUES(?,?)').run(
        batch.source,
        JSON.stringify(batch.next),
      )
    return { added, gaps: [...gaps] }
  })
}
export function deleteRun(db, runId) {
  transaction(db, () => {
    const tombstone = db.prepare('INSERT OR IGNORE INTO deleted VALUES(?)')
    tombstone.run(digest(runId))
    for (const row of db
      .prepare('SELECT provider,response FROM assignments WHERE run=?')
      .all(runId)) {
      tombstone.run(digest(row.provider + ':' + row.response))
      db.prepare('DELETE FROM responses WHERE provider=? AND response=?').run(
        row.provider,
        row.response,
      )
    }
    for (const table of ['events', 'gaps', 'observations'])
      db.prepare('DELETE FROM ' + table + ' WHERE run=?').run(runId)
    db.exec('DELETE FROM cursors')
  })
}
