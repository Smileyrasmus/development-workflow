import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { reviewGate, reopen } from '../plugins/development-workflow/scripts/review.mjs'
const cycle = {
  criterion: 'AC1',
  revision: 'abc',
  test: 'duplicate',
  failure: 'accepted duplicate',
  expectedFailure: true,
  passed: true,
}
import { roleFor } from '../plugins/development-workflow/scripts/reviewer.mjs'
import { revision } from '../plugins/development-workflow/scripts/lifecycle.mjs'
const receipt = {
  phase: 'code', definitionVersion: roleFor('code').version, observations: {AC1:'db-test'},
  checkedCycles: true,
  revision: 'abc',
  role: 'db',
  reviewer: 'r',
  verdict: 'APPROVE',
  coverage: ['general', 'db'],
  evidence: 'db-test',
  criteria: ['AC1'],
}
const req = {
  phase: 'code',
  cycles: [cycle],
  meaningful: true,
  author: 'worker',
  required: ['db'],
  revision: 'abc',
  criteria: ['AC1'],
  checks: ['tests'],
  passed: ['tests'],
  receipts: [receipt],
}
test('one specialist may cover both roles but cannot self-review', () => {
  assert.ok(reviewGate(req).ready)
  for (const change of [
    { reviewer: 'worker' },
    { coverage: ['db'] },
    { revision: 'old' },
    { evidence: '' },
    { criteria: [] },
  ]) {
    assert.equal(reviewGate({ ...req, receipts: [{ ...receipt, ...change }] }).ready, false)
  }
  assert.ok(!reviewGate({ ...req, passed: [] }).ready)
  assert.equal(reopen('REOPEN_SPEC'), 'Next tasks')
  assert.equal(reopen('REOPEN_PLAN'), 'Spec approved')
  assert.equal(reopen('REOPEN_IMPLEMENTATION'), 'Implementing')
})
test('risk, targeted recheck and advisory', () => {
  const spec = '### Requirement: AC1\n#### Scenario: import\n- **WHEN** importing\n- **THEN** check duplicates'
  const draft = { ...req, phase: 'spec', risk: 'complex', receipts: [], spec, capability:'db', revision:revision(spec) }
  assert.equal(reviewGate(draft).ready, false)
  assert.ok(reviewGate({ ...draft, risk: 'routine', required: [], selfChecked: true }).ready)
  assert.equal(
    reviewGate({ ...req, receipts: [{ ...receipt, verdict: 'APPROVE_WITH_ADVISORY' }] }).ready,
    true,
  )
  const found = { ...receipt, verdict: 'REOPEN_PLAN', attempts: 2, criterion: 'AC1' }
  assert.equal(reviewGate({ ...req, receipts: [found] }).action, 'park')
  assert.equal(
    reviewGate({ ...req, receipts: [{ ...found, newEvidence: 'updated measurements' }] }).action,
    'Spec approved',
  )
  assert.equal(
    reviewGate({ ...req, receipts: [receipt, { ...found, coverage: ['db'] }] }).ready,
    false,
  )
})

test('unknown risk cannot self-approve', () => {
  for (const risk of ['HIGH', 'other', null]) {
    assert.ok(
      !reviewGate({ ...req, phase: 'plan', risk, required: [], receipts: [], selfChecked: true })
        .ready,
    )
  }
})

test('a mandatory check requires exact array membership', () => {
  assert.equal(reviewGate({ ...req, checks: ['test'], passed: 'tests' }).ready, false)
})

test('code evidence needs current expected red then green and independent confirmation', () => {
  for (const bad of [
    [],
    [{}],
    [{ ...cycle, revision: 'old' }],
    [{ ...cycle, criterion: 'B' }],
    [{ ...cycle, expectedFailure: false }],
    [{ ...cycle, passed: false }],
    [cycle, { ...cycle, failure: '' }],
  ]) {
    assert.equal(reviewGate({ ...req, cycles: bad }).ready, false)
  }
  assert.equal(
    reviewGate({ ...req, receipts: [{ ...receipt, checkedCycles: false }] }).ready,
    false,
  )
})
test('alternative checks require a rationale and appropriate evidence', () => {
  for (const [kind, detail] of Object.entries({
    refactor: { baseline: 'suite green' },
    visual: { visual: 'screenshots' },
    experiment: { baseline: 'dataset run', metric: 'error' },
    documentation: {},
  })) {
    const alternative = {
      criterion: 'AC1',
      revision: 'abc',
      reason: 'scope verified',
      result: 'verified',
      passed: true,
      ...detail,
    }
    const check = (c) => reviewGate({ ...req, validationKinds: { AC1: kind }, cycles: [c] }).ready
    assert.equal(check(alternative), true)
    for (const passed of [false, undefined])
      assert.equal(check({ ...alternative, passed, result: 'FAILED' }), false)
    assert.equal(check({ ...alternative, reason: '' }), false)
    assert.equal(reviewGate({ ...req, cycles: [alternative] }).ready, false)
    for (const field of Object.keys(detail))
      assert.equal(check({ ...alternative, [field]: '' }), false)
  }
})

test('invalid reviewer criteria cannot confer general coverage', () => {
  assert.equal(
    reviewGate({
      ...req,
      receipts: [
        { ...receipt, criteria: 'AC1' },
        { ...receipt, coverage: ['db'] },
      ],
    }).ready,
    false,
  )
})
