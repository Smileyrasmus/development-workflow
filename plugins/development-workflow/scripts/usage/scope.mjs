// Match only explicitly identified session/turn pairs. A pause closes delegated work too.
export function matchScope(events, row) {
  if (!row.sessionId || !row.turnId || !Number.isFinite(Date.parse(row.at)))
    return { status: 'ambiguous' }
  const active = new Map()
  for (const e of events) {
    if (Date.parse(e.at) > Date.parse(row.at)) continue
    const key = JSON.stringify([e.runId, e.agentId])
    switch (e.phase) {
      case 'stop':
      case 'pause':
        for (const [k, v] of active) if (v.runId === e.runId) active.delete(k)
        break
      case 'delegate':
        if (!active.has(JSON.stringify([e.runId, e.parentId]))) continue
        active.set(key, e)
        break
      case 'start':
      case 'resume':
        active.set(key, e)
        break
    }
  }
  const matches = [...active.values()].filter(
    (e) =>
      e.sessionId === row.sessionId &&
      (e.threadId == null || e.threadId === row.threadId) &&
      e.turnId === row.turnId &&
      (!e.responseId || e.responseId === row.responseId),
  )
  if (matches.length !== 1) return { status: matches.length ? 'ambiguous' : 'excluded' }
  return { status: 'included', event: matches[0] }
}
export const selectScope = (events, row) => matchScope(events, row).status
