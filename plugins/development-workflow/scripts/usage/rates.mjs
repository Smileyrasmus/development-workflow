// Rates are credits per million tokens, with an exclusive end date.
export function estimate(row, plan, rates) {
  if (!row.model || !row.speed || !plan) return null
  const date = new Date(row.at).toISOString().slice(0, 10)
  const matching = rates.filter(
    (r) =>
      r.plan === plan &&
      r.provider === row.provider &&
      r.model === row.model &&
      r.speed === row.speed &&
      r.from <= date &&
      date < r.until,
  )
  if (matching.length !== 1) return null
  const [r] = matching
  if (![r.input, r.cached, r.output].every((x) => Number.isFinite(x) && x >= 0)) return null
  if (row.cacheWrite && !Number.isFinite(r.write)) return null
  return (
    (row.uncached * r.input +
      row.cached * r.cached +
      row.output * r.output +
      (row.cacheWrite ?? 0) * (r.write ?? 0)) /
    1e6
  )
}
