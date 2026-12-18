import { test } from 'node:test'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { setup, answer, decision, response } from './helpers.js'
import catalog from '../catalog.json' with { type: 'json' }
import { observation } from '../common.js'
import { register, risky } from '../native.js'

test('profiles, DSH approval policy and full catalog', async (t) => {
  const { r } = await setup(t)
  for (const [profile, names] of Object.entries(catalog.profiles)) {
    const seen = []
    let gate
    r.cfg.profile = profile
    register({ tools: { register: (x) => seen.push(x.name) }, on: (_, fn) => (gate = fn) }, r)
    assert.deepEqual(seen.filter((n) => !n.startsWith('pulse_')).sort(), [...names].sort())
    if (profile === 'full') {
      assert.equal(
        (await gate({ name: 'delete_entities', arguments: {} }, () => ({ kind: 'allow' }))).kind,
        'ask',
      )
      assert.equal(
        (await gate({ name: 'delete_entities', arguments: {} }, () => ({ kind: 'deny' }))).kind,
        'deny',
      )
    }
  }
  assert.ok(risky('memorix_consolidate', { action: 'execute' }))
})
test('stable topics, edit conflict, history, supersession, archived and closed search', async (t) => {
  const { p } = await setup(t)
  const save = (x) => p.save(observation({ ...answer, ...x }, true))
  const a = await save({}),
    b = await save({ entityName: 'Worker' }),
    c = await save({ type: 'gotcha' })
  assert.equal(new Set([a.id, b.id, c.id]).size, 3)
  const d = await save({ narrative: 'new version' })
  assert.equal(a.id, d.id)
  const history = await p.action({ op: 'history', id: a.id })
  assert.equal(history.length, 2)
  assert.equal(history[1].narrative, answer.narrative)
  const edit = { op: 'edit', id: a.id, revision: 2, item: history[1] }
  await p.action(edit)
  await assert.rejects(p.action(edit))
  await p.action({ op: 'replace', id: a.id, value: b.id })
  await p.action({ op: 'resolve', id: c.id, status: 'archived' })
  const s = await p.state()
  assert.equal(s.rows.filter((x) => x.indexed).length, 1)
  for (const [status, id] of [
    ['resolved', a.id],
    ['archived', c.id],
    ['active', b.id],
  ]) {
    assert.deepEqual(
      (await p.action({ op: 'search', q: answer.title, status })).rows.map((x) => x.id),
      [id],
    )
  }
  await p.action({ op: 'resolve', id: a.id, status: 'active' })
  assert.equal((await p.state()).rows.find((x) => x.id === a.id).active, true)
})
test('nine lifecycle stages, isolated checkpoint delivery, redaction and reopen', async (t) => {
  const prompts = []
  const { p, r, payload, start, cwd } = await setup(t, {}, async (o) => {
    prompts.push(o.prompt)
    return JSON.stringify(answer)
  })
  const a = payload(),
    session = a.agent.session
  await r.before(a, decision(), (x) => x)
  const emit = (type, data) => r.event(session, { type, data })
  for (const name of ['write_file', 'bash', 'inspect']) {
    emit('tool/call', { name, callId: name, arguments: '{"command":"sk-secretkey123","path":"src/a.ts"}' })
    emit('tool/result', {
      message: { toolCallId: name, content: [{ type: 'text', text: 'password=private123' }] },
    })
  }
  response(r, a, 'Ready')
  await r.after(a)
  for (const type of ['start', 'summary', 'end'])
    emit('compaction/' + type, {
      turn: null,
      compactionId: 'c1',
      summary: [{ type: 'text', text: 'checkpoint-621' }],
    })
  r.dispose(session)
  for (const stage of [
    'session_start',
    'user_prompt',
    'post_edit',
    'post_command',
    'post_tool',
    'post_response',
    'pre_compact',
    'post_compact',
    'session_end',
  ])
    assert.ok(
      p.events.some((e) => e.stage === stage),
      stage,
    )
  assert.doesNotMatch(prompts[0], /secretkey|private123/)
  assert.match(prompts[0], /src\/a.ts/)
  r.close()
  const r2 = start(),
    p2 = r2.project(cwd)
  const s = await p2.state()
  assert.equal(s.sessions[0].status, 'completed')
  assert.equal(s.counts.compaction_checkpoints, 1)
  assert.match(
    await p2.engine.invoke('memorix_compaction_checkpoint', { action: 'list' }),
    /checkpoint-621|pulse-/,
  )
  for (const [sid, turn, expected] of [
    ['s2', 1, false],
    ['s1', 2, true],
    ['s1', 3, false],
  ]) {
    const x = await r2.before(payload(sid, turn), decision(), (x) => x)
    assert.equal(JSON.stringify(x).includes('checkpoint-621'), expected)
  }
})
test('full upstream invocation suite and CLI, isolated Git repository', async (t) => {
  const { r, p, payload, cwd, host } = await setup(t)
  const git = (...a) => execFileSync('git', a, { cwd })
  writeFileSync(
    join(cwd, 'router.ts'),
    'export function chooseReplica(prefix:string){return prefix.length}\n',
  )
  git('add', 'router.ts')
  git(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '-qm',
    'feat: route requests by prefix',
  )
  await r.before(payload(), decision(), (x) => x)
  const names = new Set(),
    fail = []
  const run = async (name, args = {}) => {
    try {
      const result = await p.engine.invoke(name, args, 's1')
      assert.ok(result.trim().length)
      assert.doesNotMatch(result, /^(\[ERROR\]|Cannot |Error:|Invalid |Failed to |Tool execution failed)/i)
      if (process.env.PULSE_DEBUG) console.log(name, result.slice(0, 180))
      names.add(name)
      return result
    } catch (e) {
      fail.push(name + ' ' + e.message.slice(0, 220))
      return ''
    }
  }
  const mx = (name, a) => run('memorix_' + name, a)
  const query = 'affinity',
    task = 'choose a replica'
  await mx('session_start', { sessionId: 'fixture', agent: 'dsh' })
  await mx('store', answer)
  assert.equal((await p.state()).rows[0].title, answer.title)
  await mx('suggest_topic_key', { title: answer.title, type: answer.type })
  await mx('search', { query, force: true })
  await mx('detail', { ids: [1], force: true })
  await mx('timeline', { anchorId: 1 })
  await mx('evidence', { action: 'list' })
  await mx('feedback', {
    action: 'record',
    candidateId: '1',
    candidateKind: 'observation',
    signal: 'used',
    sourceRef: 'dsh:test',
    note: 'fixture',
  })
  await mx('graph_context', { query })
  await mx('project_context', { task, refresh: 'always' })
  await mx('codegraph_status')
  await mx('context_pack', { task })
  await mx('knowledge', { action: 'workspace_init', mode: 'local' })
  await mx('knowledge', { action: 'status' })
  await mx('store_reasoning', {
    entityName: 'Router',
    decision: 'Use affinity',
    rationale: 'Reusing prefixes reduces latency.',
  })
  await mx('audit_project')
  await mx('search_reasoning', { query })
  await mx('deduplicate', { dryRun: true })
  await mx('retention', { action: 'report' })
  await mx('formation_metrics')
  await mx('promote', { action: 'list' })
  await mx('consolidate', { action: 'preview' })
  await mx('transfer', { action: 'export', format: 'json' })
  const names2 = ['Alpha', 'Beta'],
    relations = [{ from: 'Alpha', to: 'Beta', relationType: 'routes' }]
  await run('create_entities', {
    entities: names2.map((name) => ({ name, entityType: 'service', observations: ['demo'] })),
  })
  await run('create_relations', { relations })
  await run('add_observations', { observations: [{ entityName: 'Alpha', contents: ['fast'] }] })
  await run('read_graph')
  await run('search_nodes', { query: 'Alpha' })
  await run('open_nodes', { names: names2 })
  assert.ok((await p.action({ op: 'graph' })).relations.some((x) => x.src === 'Alpha' && x.dst === 'Beta'))
  await run('delete_observations', { deletions: [{ entityName: 'Alpha', observations: ['fast'] }] })
  await run('delete_relations', { relations })
  await run('delete_entities', { entityNames: names2 })
  await mx('rules_sync', { action: 'status' })
  await mx('workspace_sync', { action: 'scan' })
  await mx('skills', { action: 'list' })
  await mx('dashboard')
  await mx('session_context')
  await mx('compaction_checkpoint', { action: 'list' })
  await mx('continuity', { action: 'start', taskId: 'test-task', task })
  await run('team_manage', { action: 'join', name: 'fixture', agentType: 'dsh', instanceId: 'dsh-pulse' })
  const agentId = (await p.action({ op: 'browse', table: 'team_agents' })).rows[0]?.agent_id
  await run('team_file_lock', { action: 'status' })
  await run('team_task', { action: 'create', description: task, agentId })
  await run('team_message', { action: 'inbox', agentId })
  await mx('poll', { agentId })
  await mx('handoff', { fromAgentId: agentId, summary: task, context: 'router.ts' })
  await mx('media', { action: 'list' })
  await mx('ingest_image', {
    filename: 'fixture.png',
    base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  })
  await mx('resolve', { ids: [1], status: 'resolved' })
  await mx('session_end', { sessionId: 'fixture', summary: 'Done' })
  await run('pulse_codegraph', { action: 'refresh' })
  await run('pulse_git', { count: 1 })
  assert.equal(JSON.parse(await run('pulse_git', { count: 1 })).duplicates.length, 1)
  await run('pulse_cleanup', { execute: false })
  await assert.rejects(p.engine.invoke('memorix_session_start', { projectRoot: p.dir }))
  await assert.rejects(p.engine.invoke('memorix_media', { action: 'import', path: '../sample.png' }))
  await assert.rejects(p.action({ op: 'browse', table: 'sqlite_master' }))
  const s = await p.state()
  if (process.env.PULSE_DEBUG)
    console.log(
      s.counts,
      s.rows.map((x) => x.title),
    )
  assert.deepEqual(fail, [])
  assert.equal(names.size, 51)
  assert.ok(s.counts.code_files > 0)
  assert.ok(s.counts.media_assets > 0)
  assert.ok(s.counts.team_tasks > 0)
  assert.ok(s.rows.some((x) => x.source === 'git'))
  assert.ok(host.requests.length && host.requests.every((x) => x.path === '/v1/embeddings'))
  for (const table of Object.keys(s.counts))
    assert.ok(Array.isArray((await p.action({ op: 'browse', table })).rows), table)
})
test('project preferences survive restart, reset and cannot forward a profile key', async (t) => {
  const { p, r, cwd, start } = await setup(t)
  const base = p.embedding.base,
    model = p.embedding.model
  r.cfg.embedding.key = 'private-key'
  await assert.rejects(p.action({ op: 'preferences', item: { baseUrl: 'file:///tmp', model } }))
  await p.action({ op: 'preferences', item: { baseUrl: base + '/test', model, topK: 12, floor: 0.35 } })
  assert.equal(p.embedding.key, '')
  r.close()
  const next = start().project(cwd)
  const s = await next.state()
  assert.equal(s.cfg.topK, 12)
  assert.equal(s.cfg.floor, 0.35)
  assert.equal(s.cfg.endpoint, base + '/test')
  await next.action({ op: 'preferences', reset: true })
  assert.equal((await next.state()).cfg.endpoint, base)
})
test('two DSH sessions get independent MCP identity, live sessions and model routes', async (t) => {
  const calls = []
  const { r, p, payload } = await setup(t, {}, async (options) => {
    calls.push([options.sessionId, options.model, options.images?.length])
    return '{"description":"pixel","tags":["fixture"],"entities":[]}'
  })
  for (const sid of ['one', 'two']) {
    const a = payload(sid)
    a.modelSelection.model = sid + 'model'
    await r.before(a, decision(), (x) => x)
  }
  await p.engine.invoke('memorix_session_start', { agent: 'dsh', sessionId: 'separate' }, 'one')
  assert.equal((await p.state()).sessions.filter((x) => x.status === 'active').length, 3)
  await Promise.all(
    ['one', 'two'].map((sid) =>
      p.engine.invoke(
        'memorix_ingest_image',
        {
          filename: sid + '.png',
          base64:
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        },
        sid,
      ),
    ),
  )
  assert.equal(p.engine.sessions.size, 2)
  assert.deepEqual(calls.filter((x) => x[2]).sort(), [
    ['one', 'onemodel', 1],
    ['two', 'twomodel', 1],
  ])
  r.dispose(payload('one').agent.session)
  assert.equal(p.engine.sessions.size, 1)
})
test('dashboard Memory Map, signed plans, project long-term and revision tools', async (t) => {
  const { p } = await setup(t)
  await p.save(observation(answer, true))
  const call = async (name, args) => JSON.parse(await p.engine.invoke('pulse_' + name, args))
  const map = await call('map', {})
  assert.equal(map.kind, 'deterministic-memory-map')
  assert.ok(map.nodes.length)
  for (const action of ['cleanup', 'retention', 'consolidate', 'deduplicate']) {
    const plan = await call('maintenance', { action })
    assert.ok(plan.token && plan.payload)
    const args = { action, execute: true, payload: JSON.stringify(plan.payload) }
    await assert.rejects(call('maintenance', { ...args, token: 'wrong' }))
    const r = await call('maintenance', { ...args, token: plan.token })
    assert.equal(r.action, plan.action)
  }
  await call('long_term', {
    action: 'add',
    text: 'Use sticky routing to preserve cache affinity.',
    title: 'Sticky routing',
  })
  const entries = await call('long_term', { action: 'list', all: true })
  assert.match(JSON.stringify(entries), /Sticky routing/)
  await p.save(observation({ ...answer, narrative: 'Another version' }, true))
  assert.equal((await call('revision', { action: 'history', id: 1 })).length, 2)
  await call('revision', { action: 'restore', id: 1, revision: 1 })
  assert.equal((await p.state()).rows[0].narrative, answer.narrative)
})
test('two live agents cannot overwrite a stale graph or close each other', async (t) => {
  const { r, p, payload } = await setup(t)
  const call = (sid, name, args = {}) => p.engine.invoke(name, args, sid)
  for (const sid of ['a', 'b']) {
    await r.before(payload(sid), decision(), (x) => x)
    await call(sid, 'read_graph')
    await p.save(observation({ ...answer, entityName: sid }))
  }
  await Promise.all(
    ['a', 'b'].map((name) =>
      call(name, 'create_entities', {
        entities: [{ name, entityType: 'service', observations: ['verified'] }],
      }),
    ),
  )
  await call('b', 'create_relations', { relations: [{ from: 'a', to: 'b', relationType: 'routes' }] })
  for (const sid of ['a', 'b']) {
    const g = JSON.parse(await call(sid, 'read_graph'))
    assert.deepEqual(g.entities.map((x) => x.name).sort(), ['a', 'b'])
    assert.equal(g.relations[0].from, 'a')
  }
  await call('a', 'memorix_store', { ...answer, title: 'DSH attribution' })
  assert.equal((await p.state()).rows.find((x) => x.title === 'DSH attribution').sessionId, 'a')
  await assert.rejects(call('a', 'memorix_session_end', { sessionId: 'b' }))
})
test('multiple checkpoints keep tails, resume by budget and never double-count partial delivery', async (t) => {
  const { r, p, payload } = await setup(t, { maxChars: 1100 })
  const session = payload().agent.session
  await r.before(payload(), decision(), (x) => x)
  for (const id of ['a', 'b'])
    for (const type of ['start', 'summary', 'end']) {
      r.event(session, {
        type: 'compaction/' + type,
        data: {
          turn: null,
          compactionId: id,
          summary: [{ type: 'text', text: id + '-start' + 'x'.repeat(745) + id + '-end' }],
        },
      })
    }
  const attempt = async (turn) =>
    (await r.before(payload('s1', turn), decision(), (x) => x)).messages[0].content[0].text
  const delivered = () =>
    p.life.db.prepare('select sum(delivery_count) n from compaction_checkpoints').get().n
  const first = await attempt(2)
  assert.ok(first.length <= 1100)
  assert.equal(delivered(), 1)
  const both = first + (await attempt(3))
  assert.match(both, /a-end/)
  assert.match(both, /b-end/)
  assert.equal(delivered(), 2)
  await attempt(4)
  assert.equal(delivered(), 2)
})
