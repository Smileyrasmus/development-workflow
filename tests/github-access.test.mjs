import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as github from '../plugins/development-workflow/scripts/github.mjs'
import * as adoption from '../plugins/development-workflow/scripts/adopt.mjs'

const repo = 'owner/project'
const setup = (input, calls = []) => {
  const result = adoption.githubSetup?.({ interactive: true, ...input })
  if (result?.request) calls.push(result.request)
  return result?.action
}
const cli = { choice: 'cli', repo }
const connected = { choice: 'connector', connected: true, repo }

test('G2 G10 G17 ask once, offer reuse, never persist the account choice', () => {
  assert.equal(setup({}), 'ask-connect')
  assert.equal(setup({ connected: true }), 'ask-reuse')
  assert.equal(setup(cli), 'check-cli')
  const change = adoption.preview({ policy: {}, files: {'development-workflow.json':null} }, cli).changes
  assert.equal(change.length, 1)
  assert.doesNotMatch(JSON.stringify(change), /choice|owner\/project|cli"/)
})

test('G3 G4 G12 G13 G19 G20 respect local, preview, unavailable and cancelled access', () => {
  const calls = []
  for (const [input, expected] of [
    [{ ...cli, choice: 'skip' }, 'local'],
    [{ ...connected, preview: true }, 'describe'],
    [{ ...cli, interactive: false }, 'describe'],
    [{ ...connected, cancelled: true }, 'alternatives'],
    [{ ...connected, connected: false, flowAvailable: false }, 'plugins-help'],
    [{ ...cli, authenticated: false }, 'alternatives'],
    [{ ...connected, access: false }, 'alternatives'],
    [{ ...connected, repo: null }, 'local'],
    [{ ...connected, repo: 'https://other.invalid/o/p' }, 'local'],
  ]) assert.equal(setup(input, calls), expected)
  assert.deepEqual(calls, [])
})

test('G9 G11 G14 request only the next authorised host operation', () => {
  const calls = []
  assert.equal(setup({choice:'connector', flowAvailable:true}, calls), 'connect')
  assert.equal(setup(cli, calls), 'check-cli')
  assert.equal(setup(connected, calls), 'lookup')
  assert.equal(setup({...cli, authenticated:true}, calls), 'lookup')
  assert.deepEqual(calls, [
    { operation:'offer-connection', app:'github' },
    { operation:'status', argv:['gh','auth','status'] },
    { operation:'read-repository', tool:'connector', repo },
    { operation:'read-repository', tool:'cli', repo },
  ])
})

test('G5 G8 G18 separate review consent, branch configuration and publication', () => {
  const input = {...connected, access:true}
  assert.equal(setup(input), 'offer-review')
  assert.equal(setup({...input, review:true}), 'configure-review')
  assert.equal(setup({...input, review:false}), 'preserve')
  const policy = {provider:'todoist', review:'github', destination:'stable'}
  assert.deepEqual(adoption.preview({policy, files:{'development-workflow.json':JSON.stringify(policy)}}, {}).changes, [])
  const guide = fs.readFileSync('plugins/development-workflow/skills/setup-development-workflow/references/repository.md','utf8')
  for (const term of ['githubSetup','gh auth status','destination','development','promotion','merge','ready PR','local-only'])
    assert.ok(guide.includes(term), term)
})

test('G6 G15 G16 G21 no fallback across identity, scope, denial or uncertainty', () => {
  const original = {account:'dev',repo}
  const input = {choice:'connector', missing:true, authorised:true, original,
    cli:{...original, authenticated:true, access:true, available:true}}
  const tool = x => github.githubTool?.({...input,...x})
  assert.equal(tool({}), 'cli')
  assert.equal(tool({missing:false}), 'connector')
  assert.equal(tool({choice:'cli', missing:false}), 'cli')
  for (const patch of [{choice:'skip'}, {denied:true}, {authorised:false}, {cli:null},
    {cli:{...original,account:'someone'}}, {cli:{...original,repo:'other/project'}},
    {original:{},cli:{}}, {choice:'cli'}]) assert.equal(tool(patch), 'hold')
  assert.equal(tool({uncertain:true}), 'reconcile')
})

test('G3 G15 G16 G21 skip and denial override uncertain writes, fallback needs live access', () => {
  const original = {account:'dev',repo}
  const cli = {...original, authenticated:true, access:true, available:true}
  const input = {choice:'connector', missing:true, authorised:true, original, cli}
  for (const patch of [{choice:'skip'}, {denied:true}])
    assert.equal(github.githubTool({...input,uncertain:true,...patch}),'hold')
  for (const patch of [{authenticated:false},{available:false},{access:false},
    {repo:'elsewhere/repo'},{account:'other'},{access:undefined}])
    assert.equal(github.githubTool({...input,cli:{...cli,...patch}}),'hold')
})
