import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'

export const defaults = Object.freeze({ warning: 80, cutoff: 90 })
const valid = (p) =>
  Number.isFinite(p?.warning) &&
  Number.isFinite(p?.cutoff) &&
  0 < p.warning &&
  p.warning < p.cutoff &&
  p.cutoff <= 100
const invalid = 'Choose percentages with 0 < warning < cutoff <= 100'
function location() {
  const home =
    process.env.WORKFLOW_DATA ||
    path.join(
      process.env.LOCALAPPDATA ||
        process.env.XDG_DATA_HOME ||
        path.join(os.homedir(), '.local', 'share'),
      'DevelopmentWorkflow',
    )
  if (!path.isAbsolute(home)) throw Error('Use an absolute local data directory')
  return path.join(home, 'continuity.json')
}
export function machine(cmd = 'show', input = {}) {
  const file = location()
  if (cmd === 'skip' && !fs.existsSync(file)) return machine('set', defaults)
  if (cmd === 'reset') fs.rmSync(file, { force: true })
  if (cmd === 'set' && valid(input)) {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
    const tmp = file + '.' + randomUUID()
    const { warning, cutoff } = input
    try {
      fs.writeFileSync(tmp, JSON.stringify({ warning, cutoff }), { mode: 0o600, flag: 'wx' })
      fs.renameSync(tmp, file)
    } finally {
      fs.rmSync(tmp, { force: true })
    }
  }
  let settings = defaults,
    configured = false,
    error
  if (fs.existsSync(file)) {
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (valid(saved)) {
        settings = { warning: saved.warning, cutoff: saved.cutoff }
        configured = true
      } else error = invalid
    } catch {
      error = 'Unreadable machine preferences. Check or reset the local file.'
    }
  }
  if (cmd === 'set' && !valid(input)) error = invalid
  return { settings, configured, prompt: !configured, error }
}
const epoch = () => Math.floor(Date.now() / 1000)
export function assess(input = {}, local = defaults, now = epoch()) {
  const { live, override, binding } = input
  const chosen = override === undefined ? local : override
  const bad = !valid(chosen) || (binding !== undefined && !valid(binding))
  const settings = bad
    ? defaults
    : {
        warning: Math.min(chosen.warning, binding?.warning ?? 100),
        cutoff: Math.min(chosen.cutoff, binding?.cutoff ?? 100),
      }
  const conflict = bad || settings.warning !== chosen.warning || settings.cutoff !== chosen.cutoff
  const previous = input.state?.warnings ?? {}
  const warnings = { ...previous },
    notify = [],
    blockers = [],
    cautions = []
  const state = { warnings }
  const result = (action, reason) => ({
    action,
    reason,
    settings,
    conflict,
    notify,
    state,
    blockers,
    cautions,
  })
  if (bad) return result('stop', invalid)
  if (
    !Number.isSafeInteger(live?.at) ||
    now < live.at ||
    now - live.at > 60 ||
    !Array.isArray(live.windows)
  )
    return result('stop', 'fresh allowance required')
  const seen = new Set()
  let unknown = false
  for (const w of live.windows) {
    if (
      !Number.isSafeInteger(w?.minutes) ||
      w.minutes <= 0 ||
      seen.has(w.minutes) ||
      !Number.isFinite(w.used) ||
      w.used < 0 ||
      w.used > 100 ||
      (w.reset != null && (!Number.isSafeInteger(w.reset) || w.reset <= now))
    ) {
      unknown = true
      continue
    }
    seen.add(w.minutes)
    const window = { minutes: w.minutes, used: w.used, reset: w.reset ?? null }

    if (w.used >= settings.cutoff) blockers.push(window)
    else if (w.used >= settings.warning) cautions.push(window)
    // Record a warning only when it is actually offered for delivery.
  }
  if (!seen.has(300) || !seen.has(10080) || typeof live.allowed !== 'boolean') unknown = true
  if (blockers.length || unknown || live.allowed !== true) {
    notify.push(...blockers)
    return result(
      'stop',
      unknown ? 'incomplete allowance' : live.allowed !== true ? 'host denied' : 'cutoff',
    )
  }
  for (const w of cautions) {
    const cycle = String(w.reset ?? 'unknown')
    if (previous[w.minutes] !== cycle) notify.push(w)
    warnings[w.minutes] = cycle
  }
  return result(cautions.length ? 'warn' : 'proceed')
}
function wakePlan(input, d) {
  const { wake, chat, authorized, state } = input
  const manual = { action: 'manual' }
  const none = { action: 'none' }
  const terminal = input.completed || input.cancelled || input.paused
  const blocked = d.action === 'stop' && !terminal
  const prior = state?.wake
  if (prior) d.state.wake = prior
  // A missing receipt after an attempted write is not evidence that no schedule exists.
  if (!wake && prior) return manual
  if (wake) {
    if (
      !chat ||
      wake.chat !== chat ||
      !wake.id ||
      wake.verified !== true ||
      wake.owned !== true ||
      (prior?.id && prior.id !== wake.id) ||
      (prior?.chat && prior.chat !== chat)
    )
      return manual
    if (wake.active === false) {
      delete d.state.wake
      if (!blocked) return none
      if (
        wake.fired !== true ||
        wake.once !== true ||
        !Number.isSafeInteger(wake.at) ||
        wake.at > input.live?.at
      )
        return manual
    } else if (wake.active !== true) return manual
    d.state.wake = { id: wake.id, chat }
  }
  if (!blocked) return wake ? { action: 'cancel', id: wake.id } : none
  const ready =
    authorized === true &&
    typeof chat === 'string' &&
    chat.trim() &&
    ['cutoff', 'reserve'].includes(d.reason) &&
    d.blockers.length &&
    d.blockers.every((w) => w.reset != null)
  if (!ready) return wake ? { action: 'suspend', id: wake.id, manual: true } : manual
  const at = Math.max(...d.blockers.map((w) => w.reset)) + 1
  const action = !wake ? 'create' : wake.once === true && wake.at === at ? 'keep' : 'replace'
  d.state.wake = { id: wake?.id, chat, at, pending: action !== 'keep' }
  return { action, id: wake?.id, chat, at }
}
export function coordinate(input = {}) {
  const d = check(input)
  if (input.paused || input.completed || input.cancelled) {
    d.action = 'stop'
    d.reason = input.paused ? 'paused' : input.completed ? 'completed' : 'cancelled'
    d.notify = []
    d.state.warnings = { ...input.state?.warnings }
  } else if (d.action === 'warn' && input.defer?.length) {
    const affected = d.cautions.filter((w) => input.defer.includes(w.minutes))
    if (affected.length) {
      d.action = 'stop'
      d.reason = 'reserve'
      d.blockers = affected
    }
  }
  d.wake = wakePlan(input, d)
  return d
}
export function check(input) {
  const current = machine()
  const decision = assess(input, current.settings)
  if (current.error) decision.preferenceError = current.error
  return decision
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cmd = process.argv[2]
  const input = ['set', 'check'].includes(cmd)
    ? JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''))
    : {}
  if (!['show', 'set', 'reset', 'skip', 'check'].includes(cmd)) throw Error('Unknown command')
  console.log(JSON.stringify(cmd === 'check' ? coordinate(input) : machine(cmd, input)))
}
