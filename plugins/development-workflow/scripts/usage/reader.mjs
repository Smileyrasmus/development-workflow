import fs from 'node:fs'
import { createHash } from 'node:crypto'

export function splitTokens(u) {
  const cached = u.cached_input_tokens ?? 0
  return {
    uncached: u.input_tokens - cached,
    cached,
    output: u.output_tokens,
    reasoning: u.reasoning_output_tokens ?? null,
    total: u.input_tokens + u.output_tokens,
  }
}
export const digest = (value) => createHash('sha256').update(value).digest('hex')
const label = (v) => (typeof v === 'string' && /^[a-zA-Z0-9._:/-]{1,160}$/.test(v) ? v : null)
const timestamp = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(v) &&
  Number.isFinite(Date.parse(v))
const count = (v) => Number.isSafeInteger(v) && v >= 0

// Verify a small prefix and the previous boundary before reusing a byte offset.
function fingerprint(fd, end) {
  const bytes = Buffer.alloc(Math.min(end, 256))
  fs.readSync(fd, bytes, 0, bytes.length, end - bytes.length)
  return digest(bytes)
}
export function readBatch(source, cursor, options = {}) {
  const fd = fs.openSync(source, 'r')
  try {
    const { size, dev, ino } = fs.fstatSync(fd)
    const generation = dev + ':' + ino
    const reuse =
      cursor &&
      cursor.generation === generation &&
      cursor.offset <= size &&
      cursor.hash === fingerprint(fd, cursor.offset)
    const offset = reuse ? cursor.offset : 0
    const next = {
      generation,
      offset,
      session: reuse ? cursor.session : null,
      thread: reuse ? cursor.thread : null,
      context: reuse ? cursor.context : null,
    }
    const rows = [],
      gaps = [],
      snapshots = [],
      fallback = []
    if (cursor && !reuse) gaps.push('source rotated')
    let active = reuse ? cursor.active : null
    // A new task supersedes an interrupted turn only when turn_context confirms its identity.
    let fragment = Buffer.alloc(0)
    for (let position = offset; position < size; ) {
      const buf = Buffer.alloc(Math.min(size - position, 65536))
      const read = fs.readSync(fd, buf, 0, buf.length, position)
      if (!read) break
      position += read
      const data = Buffer.concat([fragment, buf.subarray(0, read)])
      let start = 0,
        end
      while ((end = data.indexOf(10, start)) !== -1) {
        const line = data.toString('utf8', start, end)
        start = end + 1
        next.offset = position - data.length + start
        let record
        try {
          record = JSON.parse(line)
        } catch {
          gaps.push('malformed row')
          continue
        }
        const p = record?.payload
        if (!p) {
          gaps.push('unknown format')
          continue
        }
        const at = record.timestamp
        if (!timestamp(at)) {
          gaps.push('invalid timestamp')
          continue
        }
        if (record.type === 'session_meta') {
          const session = label(p.session_id ?? p.id)
          if (session !== next.session || label(p.id) !== next.thread) {
            next.context = null
            active = null
          }
          next.session = session
          next.thread = label(p.id)
        } else if (record.type === 'turn_context') {
          if (p.session_id != null && p.session_id !== next.session) continue
          if (p.thread_id != null && p.thread_id !== next.thread) continue
          next.context = {
            id: label(p.turn_id),
            effort: label(p.effort) ?? label(p.reasoning_effort),
            speed: label(p.speed),
            model: label(p.model),
          }
        } else if (record.type === 'event_msg') {
          if (
            (p.thread_id != null && p.thread_id !== next.thread) ||
            (p.session_id != null && p.session_id !== next.session)
          )
            continue
          if (p.type === 'task_started') {
            active = { id: label(p.turn_id), at }
          }
          if (['task_complete', 'turn_aborted'].includes(p.type)) {
            if (active?.id === p.turn_id) active = null
          }
          if (p.type !== 'token_count') continue
          const cumulative = p.info?.total_token_usage?.total_tokens
          if (count(cumulative)) fallback.push({ at, cumulative })
          if (options.snapshots)
            for (const key of ['primary', 'secondary']) {
              const w = p.rate_limits?.[key]
              if (Number.isFinite(w?.used_percent) && count(w.window_minutes) && count(w.resets_at))
                snapshots.push({
                  at,
                  sessionId: next.session,
                  threadId: next.thread,
                  turnId: next.context?.id,
                  minutes: w.window_minutes,
                  reset: w.resets_at,
                  used: w.used_percent,
                })
            }
        } else if (record.type === 'token_usage_record') {
          const u = p.usage
          const sessionId = label(p.session_id ?? next.session)
          const ctx =
            sessionId === next.session &&
            (p.thread_id == null || p.thread_id === next.thread) &&
            next.context?.id === p.turn_id
              ? next.context
              : null
          if (
            !sessionId ||
            !label(p.turn_id) ||
            !label(p.response_id) ||
            !Number.isFinite(Date.parse(at)) ||
            !count(u?.input_tokens) ||
            !count(u?.output_tokens) ||
            !count(u.cached_input_tokens ?? 0) ||
            !count(u.reasoning_output_tokens ?? 0) ||
            !count(u.cache_write_input_tokens ?? 0) ||
            (u.reasoning_output_tokens ?? 0) > u.output_tokens ||
            !count(u.input_tokens + u.output_tokens) ||
            (u.cached_input_tokens ?? 0) > u.input_tokens
          ) {
            gaps.push('invalid usage')
            continue
          }
          rows.push({
            provider: 'codex',
            sessionId,
            turnId: p.turn_id,
            responseId: p.response_id,
            threadId: label(p.thread_id ?? (sessionId === next.session ? next.thread : null)),
            rootTurnId: label(p.root_turn_id),
            at,
            model: label(p.model) ?? ctx?.model ?? null,
            effort: label(p.effort) ?? label(p.reasoning_effort) ?? ctx?.effort ?? null,
            speed: label(p.speed) ?? ctx?.speed ?? null,
            input: u.input_tokens,
            cacheWrite: count(u.cache_write_input_tokens) ? u.cache_write_input_tokens : null,
            ...splitTokens(u),
          })
        }
      }
      fragment = data.subarray(start)
    }
    if (!cursor && !rows.length && fallback.length) gaps.push('cumulative usage only')
    next.active = active?.id === next.context?.id ? active : null
    next.hash = fingerprint(fd, next.offset)
    return { rows, next, gaps: [...new Set(gaps)], snapshots, fallback }
  } finally {
    fs.closeSync(fd)
  }
}
