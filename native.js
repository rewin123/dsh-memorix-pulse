import { fork, execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { realpathSync, existsSync } from 'node:fs'
import { resolve, relative, isAbsolute, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { clean, deadline, observation } from './common.js'
import catalog from './catalog.json' with { type: 'json' }

export const operations = [
  {
    name: 'pulse_codegraph',
    title: 'CodeGraph',
    description: 'Refresh local repository index, inspect changes or show impact of an indexed path.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['refresh', 'diff', 'impact', 'status'] },
        path: { type: 'string' },
      },
      required: ['action'],
    },
  },
  {
    name: 'pulse_git',
    title: 'Git → Memorix',
    description: 'Import recent local Git commits as project memories, deduplicating hashes.',
    inputSchema: {
      type: 'object',
      properties: { count: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
    },
  },
  {
    name: 'pulse_cleanup',
    title: 'Cleanup',
    description: 'Preview or explicitly execute cleanup for this project.',
    inputSchema: {
      type: 'object',
      properties: {
        execute: { type: 'boolean', default: false },
        noise: { type: 'boolean', default: false },
      },
    },
  },
  {
    name: 'pulse_map',
    title: 'Memory Map',
    description: 'Get source-backed Memory Map nodes, citations and edges.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'pulse_maintenance',
    title: 'Maintenance workbench',
    description:
      'Get a signed preview, then apply that specific plan with payload JSON and token after review.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['cleanup', 'retention', 'consolidate', 'deduplicate'] },
        noise: { type: 'boolean' },
        execute: { type: 'boolean' },
        payload: { type: 'string' },
        token: { type: 'string' },
      },
      required: ['action'],
    },
  },
  {
    name: 'pulse_long_term',
    title: 'Long-term memory',
    description:
      'Review durable project facts. Promote by observation ID, qualify/approve/archive with id and reason.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'show', 'add', 'promote', 'qualify', 'approve', 'archive', 'supersede'],
        },
        kind: { type: 'string', enum: ['semantic', 'procedural', 'episodic'] },
        id: { type: 'string' },
        title: { type: 'string' },
        text: { type: 'string' },
        reason: { type: 'string' },
        applicability: { type: 'string' },
        supersededBy: { type: 'string' },
        all: { type: 'boolean' },
      },
      required: ['action'],
    },
  },
  {
    name: 'pulse_revision',
    title: 'Revision history',
    description:
      'Inspect history or explicitly restore a revision, reopen a record or mark it superseded by another ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        action: { type: 'string', enum: ['history', 'restore', 'reopen', 'replace'] },
        revision: { type: 'integer' },
        supersededBy: { type: 'integer' },
      },
      required: ['id', 'action'],
    },
  },
]
export const all = [...catalog.tools, ...operations]
export function risky(name, a = {}) {
  return (
    (name === 'pulse_long_term' && !['list', 'show'].includes(a.action)) ||
    (name === 'pulse_revision' && a.action !== 'history') ||
    (name === 'pulse_maintenance' && a.execute) ||
    a.scope === 'global' ||
    a.overrideReadOnly ||
    a.write === true ||
    name === 'memorix_session_start' ||
    name === 'memorix_session_end' ||
    name.startsWith('delete_') ||
    ['memorix_resolve', 'pulse_git', 'memorix_handoff'].includes(name) ||
    (name === 'pulse_cleanup' && a.execute) ||
    (name === 'memorix_deduplicate' && a.dryRun !== true) ||
    [
      'archive',
      'execute',
      'delete',
      'import',
      'generate',
      'inject',
      'apply',
      'migrate',
      'removeRole',
      'workflow_run',
      'workflow_apply',
      'proposal_apply',
      'workflow_import',
      'claim_review',
      'workspace_init',
      'send',
      'broadcast',
      'unlock',
    ].includes(a.action)
  )
}
function anchored(root, path) {
  if (!path || typeof path !== 'string') throw Error('Укажите путь внутри проекта')
  const target = resolve(root, path)
  let existing = target
  while (!existsSync(existing) && dirname(existing) !== existing) existing = dirname(existing)
  for (const p of [target, realpathSync.native(existing)]) {
    const rel = relative(root, p)
    if (isAbsolute(rel) || /^\.\.(?:[\\/]|$)/.test(rel)) throw Error('Путь вне проекта')
  }
  return target
}
// A Memorix runtime carries coordination identity. Never reuse it for another DSH session.
export class Engine {
  constructor(p) {
    this.p = p
    this.sessions = new Map()
    this.tail = Promise.resolve()
  }
  get jobs() {
    return { size: [...this.sessions.values()].reduce((n, t) => n + t.count, 0) }
  }
  async invoke(name, args, sid, signal) {
    const key = sid || ''
    let runtime = this.sessions.get(key)
    if (!runtime) {
      if (this.sessions.size >= 4) {
        const idle = [...this.sessions].find(([, t]) => !t.count)
        if (!idle) throw Error('Все процессы MCP заняты')
        this.release(idle[0])
      }
      runtime = new SessionEngine(this.p)
      this.sessions.set(key, runtime)
    }
    this.sessions.delete(key)
    this.sessions.set(key, runtime)
    if (this.jobs.size >= 24) throw Error('Очередь заполнена')
    runtime.count++
    const task = this.tail.then(() => {
      if (this.sessions.get(key) !== runtime) throw Error('Сессия закрыта')
      return runtime.invoke(name, args, sid, signal)
    })
    this.tail = task.catch(() => {})
    try {
      return await task
    } finally {
      runtime.count--
    }
  }
  release(sid) {
    this.sessions.get(sid)?.stop()
    this.sessions.delete(sid)
  }
  stop() {
    for (const session of this.sessions.values()) session.stop()
    this.sessions.clear()
  }
}
class SessionEngine {
  count = 0
  constructor(p) {
    this.p = p
    this.jobs = new Map()
    this.ctrl = new AbortController()
    this.seq = 0
  }
  stop() {
    this.ctrl.abort()
    this.ctrl = new AbortController()
    this.child?.kill()
    this.child = null
    for (const { finish } of [...this.jobs.values()]) finish(Error('Движок Memorix остановлен'))
  }
  start() {
    const p = this.p
    const env = {
      ...p.env,
      MEMORIX_LLM_PROVIDER: 'openai',
      MEMORIX_LLM_API_KEY: 'via-dsh',
      MEMORIX_LLM_MODEL: 'session',
      MEMORIX_LLM_TIMEOUT_MS: String(p.rt.cfg.llmTimeoutMs),
    }
    if (p.embedding.base)
      Object.assign(env, {
        MEMORIX_EMBEDDING: 'api',
        MEMORIX_EMBEDDING_BASE_URL: env.MEMORIX_LLM_BASE_URL,
        MEMORIX_EMBEDDING_API_KEY: 'via-pulse',
        MEMORIX_EMBEDDING_MODEL: p.embedding.model,
      })
    const child = (this.child = fork(new URL('./engine.js', import.meta.url), [], {
      cwd: p.root,
      env,
      execArgv: [],
      windowsHide: true,
      stdio: ['ignore', 'ignore', process.env.PULSE_DEBUG ? 'inherit' : 'ignore', 'ipc'],
    }))
    child.unref()
    child.channel?.unref()
    child.on('message', async (m) => {
      const j = this.jobs.get(m.id)
      if (this.child !== child) return
      if (!j && !m.job) return
      if (!m.job) return j.finish(m.error ? Error(m.error) : null, m.result)
      try {
        let result
        if (m.kind === 'vectors') {
          const input = Array.isArray(m.data.input) ? m.data.input : [m.data.input]
          result = await p.rpc('vectors', { input })
        } else {
          if (!j) throw Error('DSH request completed')
          const { route, sid, signal } = j
          if (!route?.model || !route.provider || !p.rt.allowed(route.provider))
            throw Error('Нет разрешённой модели сессии DSH')
          const messages = m.data.messages
          const images = []
          for (const m of messages)
            if (Array.isArray(m.content)) {
              for (const part of m.content)
                if (part.type === 'image_url') {
                  const match = /^data:(image\/[\w+.-]+);base64,([a-zA-Z0-9+/=]+)$/.exec(part.image_url.url)
                  if (!match) throw Error('Нужно локальное изображение')
                  images.push({ mediaType: match[1], data: Buffer.from(match[2], 'base64') })
                }
              m.content = m.content
                .filter((x) => x.type === 'text')
                .map((x) => x.text)
                .join('\n')
            }
          const system = messages
            .filter((x) => x.role === 'system')
            .map((x) => x.content)
            .join('\n')
          const prompt = messages
            .filter((x) => x.role !== 'system')
            .map((x) => clean(x.content, 60000))
            .join('\n')
          p.log('mcp/llm', route.provider + ' / ' + route.model, 'ok', { sid })
          const stop = AbortSignal.any([signal, AbortSignal.timeout(p.rt.cfg.llmTimeoutMs)])
          const content = await deadline(
            p.rt.generate({
              provider: route.provider,
              model: route.model,
              sessionId: sid,
              system,
              prompt,
              images,
              signal: stop,
            }),
            p.rt.cfg.llmTimeoutMs,
            stop,
          )
          result = {
            choices: [{ message: { role: 'assistant', content }, finish_reason: 'stop' }],
            model: route.model,
          }
        }
        if (child.connected) child.send({ job: m.job, result })
      } catch (e) {
        if (child.connected) child.send({ job: m.job, error: clean(e.message, 170) })
      }
    })
    const fail = () => {
      if (this.child === child) this.stop()
    }
    child.once('exit', fail)
    child.once('error', fail)
  }
  async cli(name, a, signal) {
    const p = this.p
    let args
    if (name === 'pulse_git') {
      const count = a.count ?? 10
      if (!Number.isInteger(count) || count < 1 || count > 100) throw Error('От 1 до 100 коммитов')
      return p.rpc('git', { count, root: p.root })
    } else if (name === 'pulse_long_term') {
      if (!operations.find((x) => x.name === name).inputSchema.properties.action.enum.includes(a.action))
        throw Error('Неизвестное действие')
      args = ['memory', 'long-term', a.action, '--json']
      for (const k of ['kind', 'id', 'title', 'text', 'reason', 'applicability', 'supersededBy'])
        if (a[k]) args.push('--' + k + '=' + clean(a[k], 5000))
      if (a.all) args.push('--all')
    } else if (name === 'pulse_cleanup')
      args = ['cleanup', a.execute === true ? '--force' : '--dry', ...(a.noise ? ['--noise'] : [])]
    else {
      if (!['refresh', 'status', 'impact', 'diff'].includes(a.action))
        throw Error('Неизвестный режим CodeGraph')
      args = ['codegraph', a.action, '--json']
      if (a.action === 'impact') args.push('--path=' + relative(p.root, anchored(p.root, a.path)))
    }
    const cli = fileURLToPath(new URL('./cli/index.js', import.meta.resolve('memorix')))
    const command = promisify(execFile)(
      process.execPath,
      ['--import', new URL('./guard.js', import.meta.url).href, cli, ...args],
      { env: p.env, cwd: p.root, timeout: 115000, maxBuffer: 4194304, signal, windowsHide: true },
    )
    const { stdout, stderr } = await command
    return clean(stdout || stderr, 200000)
  }
  async invoke(name, input = {}, sid, abort) {
    const p = this.p
    if (!all.some((x) => x.name === name) || !input || typeof input !== 'object' || Array.isArray(input))
      throw Error('Неизвестный инструмент или аргументы')
    if (p.rt.closed) throw Error('Плагин остановлен')
    await p.rpc('ready')
    const signal = AbortSignal.any([this.ctrl.signal, ...(abort ? [abort] : [])])
    signal.throwIfAborted()
    const turn = p.rt.turns.get(sid)
    const route = turn?.p === p ? turn.route : p.runs.get(sid)
    const args = { ...input }
    if (name === 'memorix_session_start') {
      if (args.projectRoot && realpathSync.native(args.projectRoot) !== p.root)
        throw Error('Смена проекта запрещена')
      delete args.projectRoot
      if (args.sessionId && p.life.open.has(args.sessionId))
        throw Error('ID уже занят сессией DSH. Укажите отдельный ID или оставьте пустым.')
    }
    if (args.path && ['memorix_media', 'memorix_knowledge'].includes(name))
      args.path = anchored(p.root, args.path)
    if (name === 'memorix_session_end') {
      if (p.life.open.has(args.sessionId) && args.sessionId !== sid)
        throw Error('Нельзя закрыть чужую сессию DSH')
      const entry = p.life.db.prepare('SELECT projectId FROM sessions WHERE id=?').get(args.sessionId)
      if (!entry || entry.projectId !== p.projectId) throw Error('Сессия из другого проекта или отсутствует')
    }
    if (name === 'memorix_store') {
      for (const k of ['title', 'narrative', 'entityName'])
        if (typeof args[k] === 'string') args[k] = clean(args[k], 30000)
      if (!args.topicKey && (!args.visibility || args.visibility === 'project'))
        args.topicKey = observation(args).topicKey
    }
    if (name === 'memorix_dashboard')
      return JSON.stringify({
        panel: 'Memory system',
        command: '/pulse open',
        project: p.projectId,
        enabled: !!p.rt.ui,
        standalone: false,
      })
    const start = Date.now()
    if (name !== 'pulse_map') p.log('tool/start', name, 'ok', { sid })
    try {
      let result
      if (name === 'pulse_revision') {
        const { id, action } = args
        if (!Number.isSafeInteger(id)) throw Error('Нужен ID записи')
        const history = await p.rpc('history', { id })
        if (action === 'history') result = JSON.stringify(history)
        else if (action === 'restore') {
          const item = history.find((x) => (x.revisionCount || 1) === args.revision)
          if (!item) throw Error('Ревизия не найдена')
          result = JSON.stringify(
            await p.action({ op: 'edit', item, id, revision: history[0].revisionCount || 1 }),
          )
        } else if (action === 'replace')
          result = JSON.stringify(await p.action({ op: 'replace', id, value: args.supersededBy }))
        else if (action === 'reopen')
          result = JSON.stringify(await p.action({ op: 'resolve', id, status: 'active' }))
        else throw Error('Неизвестная операция')
      } else if (['pulse_git', 'pulse_long_term', 'pulse_codegraph', 'pulse_cleanup'].includes(name))
        result = await this.cli(name, args, signal)
      else {
        if (this.jobs.size >= 24) throw Error('Очередь MCP заполнена')
        if (!this.child) this.start()
        const id = ++this.seq
        result = await new Promise((ok, no) => {
          const cancel = () => this.stop()
          const timer = setTimeout(cancel, 120000)
          const finish = (error, value) => {
            clearTimeout(timer)
            signal.removeEventListener('abort', cancel)
            this.jobs.delete(id)
            error ? no(error) : ok(value)
          }
          this.jobs.set(id, { route, sid, signal, finish })
          signal.addEventListener('abort', cancel, { once: true })
          this.child.send({ id, projectId: p.projectId, name, args, sid: route ? sid : null }, (err) => {
            if (err) finish(err)
          })
        })
      }
      if (
        /maintenance|store|resolve|deduplicate|consolidate|transfer|ingest|retention|pulse_git|pulse_cleanup|handoff|media|promote/.test(
          name,
        )
      )
        await p.rpc('refresh')
      if (name === 'memorix_session_start') p.life.resumeOpen()
      if (name === 'memorix_session_end') p.life.open.delete(args.sessionId)
      if (name !== 'pulse_map') p.log('tool/done', name, 'ok', { sid, ms: Date.now() - start })
      return result
    } catch (e) {
      if (name !== 'pulse_map') p.log('tool/error', name + ' · ' + e.message, 'error', { sid })
      throw e
    }
  }
}
export function register(ctx, rt) {
  const selected = all.filter(
    (t) => catalog.profiles[rt.cfg.profile].includes(t.name) || t.name.startsWith('pulse_'),
  )
  ctx.on('tools/pre-execute', async (exec, next) => {
    const policy = await next()
    return policy.kind === 'allow' &&
      selected.some((t) => t.name === exec.name) &&
      risky(exec.name, exec.arguments || {})
      ? {
          kind: 'ask',
          reason: 'Memorix · ' + exec.name + ' · ' + (exec.arguments?.action || 'изменение проекта'),
        }
      : policy
  })
  for (const t of selected) {
    const { name, inputSchema: parameters } = t
    ctx.tools.register({
      name,
      description:
        name === 'memorix_dashboard' ? 'Locate native Memory system panel inside DSH.' : t.description,
      parameters,
      output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: value }] },
      async execute(args, exec) {
        const s = exec.agent?.session
        if (!rt.allowed(rt.turns.get(s?.id)?.route?.provider || exec.agent?.options?.provider))
          throw Error('Memorix: provider disabled')
        const p = rt.project(s?.header?.cwd)
        const result = await p.engine.invoke(name, args, s.id, exec.signal)
        return result.length > 32000 ? result.slice(0, 32000) + '\n[Full output in Memory system]' : result
      },
    })
  }
}
