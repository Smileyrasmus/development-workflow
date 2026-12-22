import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { openLedger, deleteRun, ingest, saveEvent, listEvents, transaction } from './ledger.mjs'
import { readBatch, digest } from './reader.mjs'
import { annotate } from './annotations.mjs'
import { report } from './report.mjs'

const env = process.env
const home = path.resolve(
  env.WORKFLOW_DATA ||
    path.join(
      env.LOCALAPPDATA || env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'),
      'DevelopmentWorkflow',
    ),
)
const dbFile = path.join(home, 'usage.sqlite')
const flag = path.join(home, 'disabled')
const history = path.join(home, 'disabled-intervals.jsonl')
function disabledIntervals() {
  if (!fs.existsSync(history)) return []
  return fs
    .readFileSync(history, 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
}
const warning = (message) => ({ warning: message, workflowContinues: true })
function currentFile() {
  if (!env.CODEX_THREAD_ID || !env.CODEX_SESSION_ID) throw Error('host')
  const root = path.join(env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'sessions')
  const matches = fs
    .readdirSync(root, { recursive: true })
    .filter((x) => x.endsWith('-' + env.CODEX_THREAD_ID + '.jsonl'))
  if (matches.length !== 1) throw Error('session')
  return path.join(root, matches[0])
}

function run(cmd, args) {
  if (cmd === 'location') return { directory: home, disabled: fs.existsSync(flag) }
  if (cmd === 'disable') {
    fs.mkdirSync(home, { recursive: true, mode: 0o700 })
    if (!fs.existsSync(flag)) fs.writeFileSync(flag, 'disabled', { mode: 0o600, flag: 'wx' })
    return { disabled: true }
  }
  if (cmd === 'enable') {
    if (fs.existsSync(flag) && fs.existsSync(dbFile)) {
      const db = openLedger(dbFile)
      try {
        transaction(db, () => {
          for (const e of [...new Map(listEvents(db).map((e) => [e.runId, e])).values()])
            saveEvent(db, { ...e, phase: 'stop', at: fs.statSync(flag).mtime.toISOString() })
        })
      } finally {
        db.close()
      }
    }
    if (fs.existsSync(flag)) {
      const range = [fs.statSync(flag).mtimeMs, Date.now()]
      fs.appendFileSync(history, JSON.stringify(range) + '\n', { mode: 0o600 })
      fs.unlinkSync(flag)
    }
    return { disabled: false }
  }
  if (
    ![
      'report',
      'annotate',
      'delete',
      'import',
      'start',
      'resume',
      'delegate',
      'pause',
      'stop',
      'collect',
      'probe',
    ].includes(cmd)
  )
    return warning('Unknown operation')
  if (cmd === 'report' && !fs.existsSync(dbFile)) return report(null)
  if (!['report', 'delete'].includes(cmd) && fs.existsSync(flag)) return { disabled: true }
  if (cmd === 'delete' && (!args.runId || args.confirm !== args.runId))
    return warning('Confirm the exact run ID')
  if (cmd === 'probe') {
    const { next } = readBatch(currentFile())
    return {
      identified: Boolean(
        next.session === env.CODEX_SESSION_ID &&
          next.thread === env.CODEX_THREAD_ID &&
          next.active?.id === next.context?.id &&
          next.active?.id,
      ),
    }
  }
  if (cmd === 'import') {
    if (
      !args.file ||
      !args.runId ||
      args.confirm !== args.runId ||
      !(Date.parse(args.until) > Date.parse(args.at))
    )
      return warning('Confirm a run and a bounded interval for import')
  } else if (args.file && cmd !== 'collect')
    return warning('Use explicit import for historical files')
  const db = openLedger(dbFile)
  try {
    if (cmd === 'delete') {
      deleteRun(db, args.runId)
      return { deleted: true }
    }
    if (cmd === 'report') return report(db, args.filters, args.rates, args.includeText)
    if (cmd === 'annotate' && args.activityId !== undefined) return annotate(db, args)
    const file = args.file ?? currentFile()
    const source = digest(fs.realpathSync(file))
    const stored = db.prepare('SELECT data FROM cursors WHERE source=?').get(source)
    const cursor = cmd === 'import' || !stored ? null : JSON.parse(stored.data)
    const batch = readBatch(file, cursor, { snapshots: args.snapshots === true })
    const excluded = disabledIntervals()
    const permitted = (row) =>
      !excluded.some(([from, to]) => Date.parse(row.at) >= from && Date.parse(row.at) < to)
    batch.rows = batch.rows.filter(permitted)
    batch.snapshots = batch.snapshots.filter(permitted)
    const meta = batch.next
    const events = []
    if (cmd === 'import') {
      if (!args.turnId || !args.sessionId || args.sessionId !== meta.session)
        return warning('Unverified import scope')
      const base = { agentId: 'root', ...args }
      events.push({ ...base, phase: 'start' }, { ...base, phase: 'stop', at: args.until })
      const selected = (r) =>
        r.sessionId === args.sessionId &&
        r.turnId === args.turnId &&
        Date.parse(args.at) <= Date.parse(r.at) &&
        Date.parse(r.at) < Date.parse(args.until)
      batch.rows = batch.rows.filter(selected)
      batch.snapshots = batch.snapshots.filter(selected)
      if (!batch.rows.length) batch.gaps.push('no primary records in selected interval')
    } else if (cmd !== 'collect') {
      const at = new Date().toISOString()
      if (
        meta.session !== env.CODEX_SESSION_ID ||
        meta.thread !== env.CODEX_THREAD_ID ||
        !meta.active?.id ||
        meta.active.id !== meta.context?.id
      )
        return warning('No verified active turn')
      const sessionId = meta.session
      const turnId = meta.active.id
      if (!sessionId || !turnId || sessionId !== meta.session) return warning('Unverified session')
      if (cmd === 'annotate') return annotate(db, args, meta, batch.rows)
      const start = ['start', 'resume', 'delegate'].includes(cmd)
      const continuing = listEvents(db).some(
        (e) =>
          e.sessionId === sessionId &&
          e.turnId === turnId &&
          (e.threadId == null || e.threadId === meta.thread),
      )
      const event = {
        agentId: 'root',
        ...args,
        sessionId,
        threadId: meta.thread,
        turnId,
        phase: cmd,
        at:
          start && !continuing
            ? new Date(
                Math.max(Date.parse(meta.active.at), excluded.at(-1)?.[1] ?? 0),
              ).toISOString()
            : at,
      }
      events.push(event)
    }
    const result = ingest(db, {
      ...batch,
      source,
      events,
      runId: args.runId,
      historical: cmd === 'import',
    })
    if (result.gaps.length) return { ...result, ...warning('Partial accounting coverage') }
    return result
  } finally {
    db.close()
  }
}
try {
  const [, , cmd, json = '{}'] = process.argv
  if (cmd === 'annotate' && json !== '-')
    console.log(JSON.stringify(warning('Use annotate - with JSON on standard input')))
  else
    console.log(
      JSON.stringify(
        run(
          cmd,
          JSON.parse(cmd === 'annotate' ? fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '') : json),
        ),
      ),
    )
} catch {
  console.log(
    JSON.stringify(
      warning('Accounting unavailable. Check storage, session identity and event format.'),
    ),
  )
}
