import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { selectScope } from '../plugins/development-workflow/scripts/usage/scope.mjs'
const fixture = 'tests/fixtures/usage/'
const events = fs
  .readFileSync(fixture + 'events.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))

test('exact membership and pauses include registered children only', () => {
  const r = { ...events[0], at: '2026-12-21T12:01:00Z' }
  assert.deepEqual(
    [{ ...r, turnId: 'old' }, r, { ...r, sessionId: 'child' }, { ...r, sessionId: 'sibling' }].map(
      (x) => selectScope(events, x),
    ),
    ['excluded', 'included', 'included', 'excluded'],
  )
  assert.equal(selectScope(events, { ...r, at: events[3].at, sessionId: 'child' }), 'excluded')
  assert.equal(selectScope(events, { ...r, at: events[3].at, sessionId: 's2' }), 'included')
  assert.equal(selectScope(events, { ...r, turnId: null }), 'ambiguous')
})
