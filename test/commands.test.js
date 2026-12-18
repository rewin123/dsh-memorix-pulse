import test from 'node:test'
import assert from 'node:assert/strict'
import { command } from '../commands.js'
import { setup, answer, wait, decision, response } from './helpers.js'
import { observation, settings } from '../common.js'
test('/pulse, open, probe, switches and errors', async (t) => {
  const { r, p, payload } = await setup(t, { dashboard: true })
  const run = (rawInput) => command(r).handler({ ...payload(), rawInput })
  assert.match((await run('')).text, /model-b/)
  assert.equal((await run(' open')).kind, 'success')
  assert.equal((await run('open')).text, 'Memory system · ' + p.id)
  assert.equal((await run('probe')).text, 'Embeddings · 3d')
  assert.equal((await run('capture off')).kind, 'success')
  assert.equal(p.flags.capture, false)
  await run('recall off')
  assert.equal(p.flags.recall, false)
  assert.equal((await run('capture off && del')).kind, 'error')
  assert.equal(r.ui.url, undefined)
  assert.throws(() => settings({ dataDir: 'relative' }))
})
test('embedding write outage, lexical recovery, automatic backfill and dimension reset', async (t) => {
  const { p, host } = await setup(t)
  host.mode = 'fail'
  await p.save(observation(answer))
  assert.equal((await p.state()).rows[0].indexed, false)
  assert.equal((await p.find('affinity')).rows.length, 1)
  host.mode = 'ok'
  await p.find('missing')
  for (let i = 0; i < 50 && !(await p.state()).rows[0].indexed; i++) await wait(40)
  assert.equal((await p.find('перефразирование')).rows[0].cos, 1)
  host.mode = 'wide'
  await p.action({ op: 'rebuild' })
  for (let i = 0; i < 50 && (await p.state()).indexing; i++) await wait(40)
  assert.equal((await p.state()).dim, 4)
  assert.equal((await p.find('перефразирование')).rows[0].cos, 1)
})
test('provider allowlist blocks automatic reads and writes, final message route overrides initial selection', async (t) => {
  const calls = []
  const { p, r, payload } = await setup(t, { allowedProviders: ['local', 'local-b'] }, async (args) => {
    calls.push(args.model)
    return 'null'
  })
  await p.save(observation(answer))
  const a = payload(),
    d = decision()
  a.modelSelection.provider = 'remote'
  assert.equal(await r.before(a, d, (m) => m), d)
  response(r, a, 'reply')
  await r.after(a)
  assert.equal(p.stats.queries, 0)
  const b = payload('s2')
  await r.before(b, d, (x) => x)
  r.event(b.agent.session, {
    type: 'assistant/message',
    data: {
      message: {
        role: 'assistant',
        source: { provider: 'local-b', model: 'm-b' },
        content: [{ type: 'text', text: 'answer' }],
      },
    },
  })
  await r.after(b)
  assert.deepEqual(calls, ['m-b'])
})
