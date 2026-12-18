// A separate process per repo keeps Memorix's process-global SDK state isolated.
import { DatabaseSync } from 'node:sqlite'
import { join } from 'node:path'
import { statSync } from 'node:fs'
import { clean, hash } from './common.js'
const send = (x) => {
  if (process.connected) process.send(x)
}
const network = globalThis.fetch
globalThis.fetch = async () => {
  throw Error('SDK networking disabled')
}
let client,
  db,
  vdb,
  embed,
  namespace,
  dim = 0,
  indexing = false,
  lastError = '',
  queue = Promise.resolve()
const cols = {
  sessions: 'projectId',
  compaction_checkpoints: 'project_id',
  team_agents: 'project_id',
  team_messages: 'project_id',
  team_locks: 'project_id',
  team_roles: 'project_id',
  media_jobs: 'project_id',
  media_derivations: 'project_id',
  memory_feedback_events: 'project_id',
  evidence_cards: 'project_id',
  task_continuity_events: 'project_id',
  observation_code_refs: 'projectId',
  knowledge_pages: 'projectId',
  knowledge_workflows: 'projectId',
  knowledge_proposals: 'projectId',
  knowledge_workflow_runs: 'projectId',
  code_state_snapshots: 'projectId',
  mini_skills: 'projectId',
  graph_entities: 'projectId',
  graph_relations: 'projectId',
  code_files: 'projectId',
  code_symbols: 'projectId',
  code_edges: 'projectId',
  knowledge_claims: 'projectId',
  long_term_memories: 'originProjectId',
  maintenance_jobs: 'project_id',
  team_tasks: 'project_id',
  media_assets: 'project_id',
  memory_outcome_signals: 'projectId',
}
function condition(name) {
  return ['knowledge_pages', 'knowledge_proposals', 'knowledge_workflows'].includes(name)
    ? 'workspaceId IN (SELECT id FROM knowledge_workspaces WHERE projectId=?)'
    : cols[name] + '=?'
}
const active = (x) =>
  x.status === 'active' &&
  !x.supersededBy &&
  (!x.validUntil || Date.parse(x.validUntil) > Date.now()) &&
  (!x.validFrom || Date.parse(x.validFrom) <= Date.now())
function text(x) {
  return clean([x.title, x.narrative, ...(x.facts || [])].join(' '), 3700)
}
function digest(x) {
  return hash(text(x))
}
function valid(x) {
  return x.projectId === client.projectId && (!x.visibility || x.visibility === 'project')
}
function notify(stage, detail, level = 'ok') {
  send({ stage, detail, level })
}
function unit(a) {
  if (!Array.isArray(a) || !a.length || a.length > 32768 || !a.every(Number.isFinite))
    throw Error('Некорректный вектор')
  const norm = Math.sqrt(a.reduce((s, x) => s + x * x, 0))
  if (!norm || !Number.isFinite(norm)) throw Error('Нулевая норма вектора')
  return Float32Array.from(a, (x) => x / norm)
}
async function vectors(input) {
  const t = Date.now()
  let r
  try {
    r = await network(embed.base + '/embeddings', {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        ...(embed.key ? { Authorization: 'Bearer ' + embed.key } : {}),
      },
      body: JSON.stringify({ model: embed.model, input }),
      signal: AbortSignal.timeout(embed.timeout),
    })
  } catch (e) {
    throw Error(e.name === 'TimeoutError' ? 'Таймаут embeddings' : 'Сервер embeddings недоступен')
  }
  if (!r.ok) throw Error('Embeddings HTTP ' + r.status)
  const data = (await r.json().catch(() => ({}))).data
  if (!Array.isArray(data) || data.length !== input.length) throw Error('Неверное число векторов')
  const xs = data
    .sort((a, b) => a.index - b.index)
    .map((x, i) => {
      if (x.index !== undefined && x.index !== i) throw Error('Неверный индекс вектора')
      return unit(x.embedding)
    })
  if (xs.some((v) => v.length !== (dim || xs[0].length)))
    throw Error('Изменилась размерность, перестройте индекс')
  dim = xs[0].length
  lastError = ''
  notify('embedding', input.length + ' × ' + dim + 'd · ' + (Date.now() - t) + ' мс')
  return xs
}
const known = () =>
  new Map(
    vdb
      .prepare('select id,digest from vectors where ns=?')
      .all(namespace)
      .map((x) => [x.id, x.digest]),
  )
async function index(rows, limit = 16) {
  if (!embed.base) return 0
  const have = known(),
    todo = rows.filter((x) => active(x) && have.get(x.id) !== digest(x)).slice(0, limit)
  if (!todo.length) return 0
  const vec = await vectors(todo.map(text))
  const save = vdb.prepare('insert or replace into vectors(ns,id,digest,v) values(?,?,?,?)')
  todo.forEach((x, i) => save.run(namespace, x.id, digest(x), Buffer.from(vec[i].buffer)))
  return todo.length
}
function failure(e) {
  lastError = clean(e.message, 130)
  notify('embedding', lastError, 'error')
}
function rebuild(reset = false) {
  if (indexing || !embed.base) return
  if (reset) {
    vdb.prepare('delete from vectors where ns=?').run(namespace)
    dim = 0
  }
  indexing = true
  let total = 0
  const pump = async () => {
    try {
      const n = await index((await client.getAll()).filter(valid))
      total += n
      if (n === 16) {
        setImmediate(() => {
          queue = queue.then(pump)
        })
        return
      }
      notify('index', 'Обработано записей · ' + total)
    } catch (e) {
      failure(e)
    }
    indexing = false
  }
  setImmediate(() => {
    queue = queue.then(pump)
  })
}
async function search({ q, limit = 5, status = 'active' }) {
  q = clean(q, 1200)
  if (!q) return { rows: [], mode: 'empty' }
  const rows = (await client.getAll()).filter(
    (x) =>
      valid(x) &&
      (status === 'all' || (status === 'active' || status === 'indexed' ? active(x) : x.status === status)),
  )
  if (!rows.length) return { rows: [], mode: 'empty' }
  const map = new Map(rows.map((x) => [x.id, { ...x, score: 0 }]))
  let lex = []
  try {
    lex = await client.search({
      query: q,
      quality: 'fast',
      limit: 80,
      status: status === 'indexed' ? 'active' : status,
    })
  } catch {
    notify('search', 'Ошибка индекса SDK', 'error')
  }
  lex.forEach((h, i) => {
    const x = map.get(h.id)
    if (x) {
      x.lex = i + 1
      x.score = 1 / (10 + i)
    }
  })
  // Keep exact identifiers and Cyrillic searchable even with an ASCII tokenizer.
  for (const x of map.values())
    if (text(x).toLowerCase().includes(q.toLowerCase())) {
      x.exact = true
      x.score += 0.14
    }
  let mode = 'lexical'
  if (embed.base) {
    try {
      const [query] = await vectors([q])
      let covered = 0
      const ranked = []
      for (const r of vdb.prepare('select id,digest,v from vectors where ns=?').iterate(namespace)) {
        const x = map.get(r.id)
        if (!x || digest(x) !== r.digest || r.v.byteLength !== 4 * query.length) continue
        covered++
        const v = new Float32Array(r.v.slice().buffer)
        let cos = 0
        for (let j = 0; j < v.length; j++) cos += query[j] * v[j]
        if (cos >= embed.floor) ranked.push([x, cos])
      }
      ranked
        .sort((a, b) => b[1] - a[1])
        .slice(0, 40)
        .forEach(([x, cos], i) => {
          x.cos = +cos.toFixed(4)
          x.score += 1.12 / (10 + i)
        })
      mode = 'hybrid'
      if (!indexing && covered < rows.filter(active).length) rebuild()
    } catch (e) {
      failure(e)
      mode = 'fallback'
    }
  }
  return {
    mode,
    rows: [...map.values()]
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit),
  }
}
function snapshot(x) {
  if (x && valid(x)) {
    vdb
      .prepare("DELETE FROM revisions WHERE project=? AND id=? AND json_extract(item,'$.createdAt') IS NOT ?")
      .run(client.projectId, x.id, x.createdAt ?? null)
    vdb
      .prepare('INSERT OR IGNORE INTO revisions VALUES(?,?,?,?)')
      .run(client.projectId, x.id, x.revisionCount || 1, JSON.stringify(x))
  }
}
async function run(op, a) {
  if (op === 'git') {
    const { getRecentCommits, ingestCommit } = await import('./git-extractor.js')
    const { filterCommits } = await import('./git-noise-filter.js')
    const { kept, skipped } = filterCommits(getRecentCommits(a.root, a.count))
    const known = new Set((await client.getAll()).map((x) => x.commitHash))
    const added = [],
      duplicates = []
    for (const commit of kept) {
      if (known.has(commit.hash)) {
        duplicates.push(commit.shortHash)
        continue
      }
      const { commit: meta, ...item } = ingestCommit(commit)
      const { observation } = await client.store({
        ...item,
        narrative: clean(item.narrative),
        title: clean(item.title),
        facts: item.facts.map((x) => clean(x)),
        source: 'git',
        sourceDetail: 'git-ingest',
        topicKey: 'git/' + commit.hash,
        commitHash: commit.hash,
      })
      added.push({ id: observation.id, title: observation.title, hash: commit.shortHash })
    }
    return JSON.stringify({ added, duplicates, filtered: skipped.map((x) => x.commit.shortHash) }, null, 2)
  }
  if (op === 'configure') {
    embed = a.embedding
    namespace = hash(JSON.stringify([client.projectId, embed.base, embed.model]))
    dim = vdb.prepare('select length(v)/4 as d from vectors where ns=? limit 1').get(namespace)?.d || 0
    lastError = ''
    rebuild()
    return true
  }
  if (op === 'ready') return true
  if (op === 'refresh') {
    const rows = (await client.getAll()).filter(valid)
    vdb.exec('BEGIN IMMEDIATE')
    try {
      const latest = new Map(
        vdb
          .prepare('SELECT id,max(rev) rev FROM revisions WHERE project=? GROUP BY id')
          .all(client.projectId)
          .map((x) => [x.id, x.rev]),
      )
      for (const x of rows) if (latest.get(x.id) !== (x.revisionCount || 1)) snapshot(x)
      vdb.exec('COMMIT')
    } catch (e) {
      vdb.exec('ROLLBACK')
      throw e
    }
    try {
      if ((await index(rows)) === 16) rebuild()
    } catch (e) {
      failure(e)
    }
    return true
  }
  if (op === 'vectors') {
    if (!embed.base || !a.input.length || a.input.length > 256) throw Error('Embeddings недоступны')
    const data = await vectors(a.input.map((s) => clean(s, 16000)))
    return { model: embed.model, data: data.map((v, index) => ({ index, embedding: Array.from(v) })) }
  }
  if (op === 'graph') {
    const entities = db
      .prepare(
        'select name,entityType,observations from graph_entities where projectId=? order by name limit 5000',
      )
      .all(client.projectId)
    const relations = db
      .prepare(
        'select from_entity as src,to_entity as dst,relationType as kind from graph_relations where projectId=? limit 12000',
      )
      .all(client.projectId)
    return { entities, relations }
  }
  if (op === 'browse') {
    if (!Object.hasOwn(cols, a.table)) throw Error('Нет доступа к таблице')
    const offset = Number.isSafeInteger(a.offset) && a.offset >= 0 ? a.offset : 0
    const rows = db
      .prepare('SELECT * FROM ' + a.table + ' WHERE ' + condition(a.table) + ' LIMIT 51 OFFSET ?')
      .all(client.projectId, offset)
    return {
      next: rows.length > 50,
      rows: rows
        .slice(0, 50)
        .map((x) =>
          Object.fromEntries(
            Object.entries(x).map(([k, v]) => [
              k,
              typeof v === 'string' ? clean(v, 5000) : typeof v === 'object' && v ? '[binary]' : v,
            ]),
          ),
        ),
    }
  }
  if (op === 'history') {
    const x = await client.get(a.id)
    if (!x || !valid(x)) throw Error('Запись недоступна')
    snapshot(x)
    return vdb
      .prepare('SELECT item FROM revisions WHERE project=? AND id=? ORDER BY rev DESC')
      .all(client.projectId, a.id)
      .map((row) => JSON.parse(row.item))
  }
  if (op === 'replace') {
    const x = await client.get(a.id),
      y = await client.get(a.value)
    if (!x || !y || x.id === y.id || !valid(x) || !valid(y) || !active(y))
      throw Error('Нужна другая активная запись')
    await client.resolve([a.id], 'resolved', { supersededBy: y.id })
    return true
  }
  if (op === 'init') {
    embed = a.embedding
    const { createMemoryClient } = await import('memorix/sdk')
    client = await createMemoryClient({ projectRoot: a.root, dataDir: a.dir, silent: true })
    db = new DatabaseSync(join(a.dir, 'memorix.db'), { readOnly: true })
    vdb = new DatabaseSync(join(a.cache, 'pulse.db'))
    vdb.exec(
      'PRAGMA busy_timeout=3000;CREATE TABLE IF NOT EXISTS vectors(ns TEXT,id INTEGER,digest TEXT,v BLOB,PRIMARY KEY(ns,id))',
    )
    vdb.exec(
      'CREATE TABLE IF NOT EXISTS revisions(project TEXT,id INTEGER,rev INTEGER,item TEXT,PRIMARY KEY(project,id,rev))',
    )
    for (const name of Object.keys(cols)) {
      const key = db
        .prepare('pragma table_info(' + name + ')')
        .all()
        .map((x) => x.name)
        .find((n) => ['project_id', 'projectId', 'originProjectId'].includes(n))
      if (key) cols[name] = key
    }
    namespace = hash(JSON.stringify([client.projectId, embed.base, embed.model]))
    dim = vdb.prepare('select length(v)/4 as d from vectors where ns=? limit 1').get(namespace)?.d || 0
    rebuild()
    return { projectId: client.projectId }
  }
  if (op === 'search') return search(a)
  if (op === 'store') {
    const matches = a.editId
      ? []
      : (await client.getAll()).filter(
          (x) =>
            valid(x) &&
            (x.topicKey === a.topicKey ||
              (x.topicKey?.startsWith('pulse/') &&
                x.type === a.type &&
                x.entityName === a.entityName &&
                x.title === a.title)),
        )
    if (matches.filter((x) => active(x)).length > 1)
      throw Error('Найдено несколько версий темы. Выберите конкретную запись в панели.')
    const old = a.editId
      ? await client.get(a.editId)
      : matches.find((x) => x.topicKey === a.topicKey) || matches.find(active) || matches.at(-1)
    if (a.editId && (!old || !valid(old) || a.expectedRevision !== (old.revisionCount || 1)))
      throw Error('Запись изменилась. Обновите страницу')
    if (old) {
      snapshot(old)
      if (old.topicKey) a.topicKey = old.topicKey
      else if ((await client.getAll()).some((x) => x.topicKey === a.topicKey && x.id !== old.id))
        throw Error('Конфликт темы')
      for (const k of ['attachments', 'concepts', 'filesModified', 'sessionId'])
        if (!a[k] && old[k]) a[k] = old[k]
    }
    delete a.editId
    delete a.expectedRevision
    const result = await client.store(a)
    snapshot(result.observation)
    if (old && !old.topicKey && old.id !== result.observation.id)
      await client.resolve([old.id], 'resolved', { supersededBy: result.observation.id })
    const row = result.observation
    if (!valid(row)) throw Error('Нарушена изоляция')
    try {
      await index([row])
    } catch (e) {
      failure(e)
    }
    return { id: row.id, upserted: result.upserted, title: row.title }
  }
  if (op === 'resolve') {
    const item = await client.get(a.id)
    if (!item || !valid(item) || !['active', 'resolved', 'archived'].includes(a.status))
      throw Error('Запись недоступна')
    await client.resolve([a.id], a.status)
    rebuild()
    return true
  }
  if (op === 'probe') {
    if (!embed.base) throw Error('Embeddings выключены')
    try {
      await vectors(['pulse health check'])
      return dim
    } catch (e) {
      failure(e)
      throw e
    }
  }
  if (op === 'rebuild') {
    if (!embed.base || indexing) throw Error('Индекс занят или выключен')
    rebuild(true)
    return true
  }
  if (op === 'state') {
    const rows = (await client.getAll()).filter(valid).sort((a, b) => b.id - a.id)
    const counts = {}
    for (const [table, key] of Object.entries(cols)) {
      try {
        counts[table] = db
          .prepare('select count(*) n from ' + table + ' where ' + condition(table))
          .get(client.projectId).n
      } catch {
        counts[table] = null
      }
    }
    const have = known()
    const sessions = db
      .prepare(
        'select id,agent,status,startedAt,endedAt,summary from sessions where projectId=? order by startedAt desc limit 80',
      )
      .all(client.projectId)
    return {
      projectId: client.projectId,
      counts,
      sessions,
      dim,
      lastError,
      indexing,
      dbSize: statSync(join(client.dataDir, 'memorix.db')).size,
      rows: rows.map((x) => ({
        id: x.id,
        title: x.title,
        narrative: x.narrative,
        type: x.type,
        entityName: x.entityName,
        status: x.status,
        active: active(x),
        createdAt: x.createdAt,
        updatedAt: x.updatedAt,
        validUntil: x.validUntil,
        files: x.filesModified,
        facts: x.facts,
        concepts: x.concepts,
        source: x.source,
        sessionId: x.sessionId,
        revision: x.revisionCount,
        indexed: active(x) && have.get(x.id) === digest(x),
        supersededBy: x.supersededBy,
      })),
    }
  }
  throw Error('Неизвестная операция')
}
process.on('message', ({ id, op, args }) => {
  queue = queue.then(async () => {
    try {
      send({ id, result: await run(op, args) })
    } catch (e) {
      send({ id, error: clean(e.message, 240) })
    }
  })
})
process.on('disconnect', () => process.exit(0))
