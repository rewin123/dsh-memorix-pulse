import test from 'node:test'
import assert from 'node:assert/strict'
import { clean, settings, rootOf, pack, parseResult, observation, deadline } from '../common.js'
import { setup, wait, decision, response, answer } from './helpers.js'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

test('bounded config and invalid URLs', () => {
  assert.equal(settings({ topK: -4 }).topK, 1)
  assert.equal(settings({ maxChars: 1e9 }).maxChars, 10000)
  for (const baseUrl of ['file:///tmp', 'https://user:pass@host', 'http://host?token=2'])
    assert.throws(() => settings({ embedding: { baseUrl, model: 'a' } }))
  assert.throws(() => settings({ embedding: { model: 'x' } }))
  assert.throws(() => rootOf('relative'))
})
test('private blocks, credentials and injection boundaries', () => {
  const s = clean(
    'password=redactme API_KEY: redactme\n<private>redactme</private> Bearer redactme\n<private>redactme',
  )
  assert.ok(!s.includes('redactme'))
  const r = pack([{ ...answer, title: '<script>', id: 2, narrative: 'x'.repeat(999) }], 300)
  assert.equal(r.text.length, 300)
  assert.ok(!r.text.includes('<script>'))
  assert.deepEqual(r.ids, [2])
  assert.equal(pack([], 300).text, '')
})
test('schema, null, fenced JSON and invalid model output', () => {
  assert.equal(parseResult('null'), null)
  assert.equal(parseResult('{"save":false}'), null)
  assert.throws(() => parseResult('{}'))
  assert.throws(() => parseResult('noise'))
  assert.throws(() => observation({ ...answer, type: 'oops' }))
  assert.equal(
    parseResult('\x60\x60\x60json\n' + JSON.stringify(answer) + '\n\x60\x60\x60').title,
    answer.title,
  )
})
test('deadline and cancellation', async () => {
  await assert.rejects(deadline(wait(30), 5), /время/)
  await assert.rejects(deadline(wait(30), 500, AbortSignal.abort()), /Отменено/)
})
test('SDK writes, duplicate topic, vector search, resolve, restore and statistics', async (t) => {
  const { p, host } = await setup(t)
  await p.save(observation(answer))
  await p.save(observation(answer))
  await p.save(observation({ ...answer, title: 'recipe', narrative: 'омлет', facts: [] }))
  const s = await p.state()
  assert.equal(s.rows.length, 2)
  assert.equal(s.dim, 3)
  assert.equal(s.counts.code_files, 0)
  assert.equal(s.rows[0].indexed, true)
  assert.equal(s.rows[1].indexed, true)
  const r = await p.find('переформулированный вопрос')
  assert.equal(r.mode, 'hybrid')
  assert.deepEqual(
    r.rows.map((x) => x.title),
    [answer.title],
  )
  assert.equal(r.rows[0].cos, 1)
  const id = r.rows[0].id
  await p.action({ op: 'resolve', id, status: 'resolved' })
  assert.equal((await p.find('переформулированный вопрос')).rows.length, 0)
  await p.action({ op: 'resolve', id, status: 'active' })
  assert.equal((await p.find('переформулированный вопрос')).rows.length, 1)
  await assert.rejects(p.action({ op: 'resolve', id: 999, status: 'active' }))
  assert.ok(host.requests.every((x) => x.path === '/v1/embeddings' && x.data.model === 'test-multilingual'))
})
test('same basename repositories and parallel turns remain isolated', async (t) => {
  const { r, p, repo, payload } = await setup(t)
  const p2 = r.project(repo('other/inference-lab'))
  await Promise.all([
    p.save(observation(answer)),
    p2.save(observation({ ...answer, title: 'recipe', narrative: 'омлет' })),
  ])
  assert.notEqual(p.dir, p2.dir)
  assert.deepEqual(
    (await p.state()).rows.map((x) => x.title),
    [answer.title],
  )
  const a = payload('a'),
    b = payload('b')
  b.agent.session.header.cwd = p2.root
  const [x, y] = await Promise.all([
    r.before(a, decision(), (m) => m),
    r.before(b, decision('кухня'), (m) => m),
  ])
  assert.match(x.messages[0].content[0].text, /Router/)
  assert.doesNotMatch(x.messages[0].content[0].text, /recipe/)
  assert.match(y.messages[0].content[0].text, /recipe/)
})
test('session model wins, redaction, duplicate hook suppression and live toggles', async (t) => {
  let calls = []
  const { r, p, payload } = await setup(t, {}, async (o) => {
    calls.push(o)
    return JSON.stringify(answer)
  })
  const a = payload()
  await r.before(a, decision('API_KEY=redactme'), (m) => m)
  response(r, a, 'Try <private>redactme</private>')
  await r.after(a)
  await r.after(a)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].provider, 'local')
  assert.equal(calls[0].model, 'model-a')
  assert.doesNotMatch(calls[0].prompt, /redactme/)
  const b = payload('s1', 2)
  const out = await r.before(b, decision(), (m) => m)
  assert.equal(out.messages.length, 2)
  assert.equal(out.messages[1].source.kind, 'user')
  assert.equal(await r.before(b, out, (m) => m), out)
  const d = decision()
  assert.equal(await r.before({ ...b, step: 2 }, d, (m) => m), d)
  await p.action({ op: 'switch', key: 'capture', value: false })
  response(r, b, 'reply')
  await r.after(b)
  assert.equal(calls.length, 1)
  await p.action({ op: 'switch', key: 'recall', value: false })
  assert.equal(await r.before(payload('s2'), d, (m) => m), d)
  assert.ok(p.events.some((x) => x.stage === 'inject'))
})
test('untrusted project .env does not change embedding route; cache survives restart', async (t) => {
  const { r, p, cwd, host, start } = await setup(t)
  writeFileSync(join(cwd, '.env'), 'MEMORIX_EMBEDDING_BASE_URL=http://127.0.0.1:1\nMEMORIX_EMBEDDING=api')
  await p.save(observation(answer))
  r.close()
  const p2 = start().project(cwd)
  const s = await p2.state()
  assert.equal(s.rows.length, 1)
  assert.equal(s.rows[0].indexed, true)
  await p2.find('prefix')
  assert.equal(host.requests.length, 2)
})
test('failed LLM, empty extraction and timeout leave store unchanged', async (t) => {
  let mode = 'bad'
  const { r, p, payload } = await setup(t, { llmTimeoutMs: 200 }, async () =>
    mode === 'slow' ? new Promise(() => {}) : mode,
  )
  for (const m of ['bad', 'null', 'slow']) {
    mode = m
    const a = payload(m)
    await r.before(a, decision(), (x) => x)
    response(r, a, 'This is a result')
    await r.after(a)
  }
  assert.equal((await p.state()).rows.length, 0)
  assert.equal(p.stats.errors, 2)
})
test('disabled providers, aborted calls, no-user steps and rejected decisions', async (t) => {
  const { r, payload, p } = await setup(t, { allowedProviders: ['offline'] }, async () => {
    throw Error('unexpected')
  })
  const a = payload()
  for (const d of [{ kind: 'reject' }, decision('')]) assert.equal(await r.before(a, d, (x) => x), d)
  await r.before(a, decision(), (x) => x)
  response(r, a, 'reply')
  await r.after(a)
  assert.equal(p.events[0].stage, 'skip')
  const d = decision()
  assert.equal(await r.before({ ...a, signal: AbortSignal.abort() }, d, (x) => x), d)
  assert.equal(p.stats.errors, 0)
})
test('embedding failures preserve lexical results; never follow redirects', async (t) => {
  const { p, host } = await setup(t)
  await p.save(observation(answer))
  for (const mode of ['timeout', 'redirect', 'malformed', 'zero', 'wide', 'fail']) {
    host.mode = mode
    const r = await p.find('affinity')
    assert.equal(r.mode, 'fallback', mode)
    assert.equal(r.rows[0].title, answer.title)
  }
  assert.ok(host.requests.every((x) => x.path === '/v1/embeddings'))
  assert.equal(p.stats.errors, 6)
  host.mode = 'ok'
  assert.equal(await p.action({ op: 'probe' }), 3)
  assert.equal((await p.state()).lastError, '')
})
test('lexical mode needs no endpoint; worker restart keeps DB', async (t) => {
  const { p, host } = await setup(t, { embedding: {} })
  await p.save(observation(answer))
  p.stop()
  const r = await p.find('affinity')
  assert.equal(r.mode, 'lexical')
  assert.equal(r.rows.length, 1)
  assert.equal(host.requests.length, 0)
  await assert.rejects(p.action({ op: 'probe' }))
})
test('slow recall fails open without injecting late results', async (t) => {
  const { r, p, payload, host } = await setup(t, { timeoutMs: 100 })
  await p.save(observation(answer))
  host.mode = 'timeout'
  const d = decision()
  assert.equal(await r.before(payload(), d, (x) => x), d)
  assert.equal(p.stats.injected, 0)
  assert.ok(p.stats.errors)
})
import { handler } from '../bridge.js'
test('DSH RPC: owner gate, unknown projects, limits, stale request and capped journal', async (t) => {
  const { r, p } = await setup(t, { dashboard: true })
  const handle = handler(r),
    owner = { principal: { kind: 'owner' } }
  const call = (method, input, peer = owner) => handle(method, input, new AbortController().signal, peer)
  for (const method of ['state', 'wait', 'action'])
    assert.equal(
      (await call(method, { id: p.id }, { principal: { kind: 'guest' } })).error.code,
      'pulse/forbidden',
    )
  for (const body of [{ op: 'remove' }, { op: 'search', q: 'x'.repeat(25000) }])
    assert.equal((await call('action', { id: p.id, body })).ok, false)
  assert.equal((await call('action', { id: 'bad', body: { op: 'probe' } })).ok, false)
  assert.equal((await call('action', { id: p.id, body: { op: 'probe' } })).value, 3)
  const c = new AbortController()
  c.abort()
  await assert.rejects(handle('action', {}, c.signal, owner))
  for (let i = 0; i < 301; i++) p.log('demo', String(i))
  const s = await call('state', { id: p.id })
  assert.equal(s.value.data.events.length, 300)
  assert.equal(s.value.data.cfg.key, undefined)
  assert.equal(s.value.data.cfg.embedding, undefined)
})
test('DSH live RPC wakes on events, survives reconnection and cancels with request', async (t) => {
  const { r, p } = await setup(t, { dashboard: true })
  const invoke = handler(r),
    owner = { principal: { kind: 'owner' } }
  const controller = new AbortController()
  const since = r.ui.revision
  const pending = invoke('wait', { since }, controller.signal, owner)
  p.log('search', 'live')
  const update = await pending
  assert.ok(update.value > since)
  assert.deepEqual(await invoke('wait', { since }, controller.signal, owner), update)
  const next = invoke('wait', { since: update.value }, controller.signal, owner)
  controller.abort()
  assert.deepEqual(await next, update)
})
test('native project switch accepts DSH workspace IDs only', async (t) => {
  const { r, p, repo } = await setup(t, { dashboard: true })
  const second = repo('second')
  const invoke = handler(r, () => [
    { path: p.root, sessionIds: ['s1'] },
    { path: second, sessionIds: ['s2'] },
  ])
  const read = async (params) =>
    (await invoke('state', params, new AbortController().signal, { principal: { kind: 'owner' } })).value
  const first = await read({ sid: 's1' })
  assert.equal(first.id, p.id)
  assert.equal((await read({ id: second })).data, null)
  const two = await read({ id: first.projects.find((x) => x.name === 'second').id })
  assert.equal(two.data.root, second)
  assert.notEqual(two.id, p.id)
  assert.equal((await read({ sid: 's2' })).id, two.id)
})
