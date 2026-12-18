import './guard.js'
import { createRequire, registerHooks } from 'node:module'
import { AsyncLocalStorage } from 'node:async_hooks'
import { clean } from './common.js'
import catalog from './catalog.json' with { type: 'json' }
// In the pinned distribution both store paths otherwise take the last active
// session of the entire project. Bind these lookups to the caller before loading.
const entry = import.meta.resolve('memorix')
const binding = registerHooks({
  load(url, context, next) {
    const loaded = next(url, context)
    if (url !== entry) return loaded
    const source = String(loaded.source)
    const lookup = 'await getActiveSession2(ctx.projectDir, ctx.project.id)'
    if (source.split(lookup).length !== 3) throw Error('Несовместимая сборка Memorix. Требуется 2.0.2')
    return {
      ...loaded,
      source: source.replaceAll(
        lookup,
        '(process.env.PULSE_DSH_SID ? {id:process.env.PULSE_DSH_SID} : undefined)',
      ),
    }
  },
})
const ctx = new AsyncLocalStorage()
const base = 'http://127.0.0.1:1/v1'
const pending = new Map()
let counter = 0,
  client,
  queue = Promise.resolve()
function send(m) {
  if (process.connected) process.send(m)
}
globalThis.fetch = async (url, init = {}) => {
  const id = ctx.getStore()
  if (!id || ![base + '/chat/completions', base + '/embeddings'].includes(String(url)))
    throw Error('Direct network disabled')
  const data = JSON.parse(init.body)
  const job = ++counter
  const result = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(job)
      reject(Error('DSH timeout'))
    }, 91000)
    pending.set(job, (m) => {
      clearTimeout(timer)
      m.error ? reject(Error(m.error)) : resolve(m.result)
    })
    send({ id, job, kind: String(url).endsWith('/embeddings') ? 'vectors' : 'chat', data })
  })
  return Response.json(result)
}
async function start(projectId) {
  const { createMemorixServer } = await import('memorix')
  binding.deregister()
  const m = await createMemorixServer(process.cwd(), undefined, undefined, { toolProfile: 'full' })
  if (m.projectId !== projectId) throw Error('Несовпадение проекта SDK и MCP')
  const r = createRequire(import.meta.resolve('memorix'))
  const { Client } = r('@modelcontextprotocol/sdk/client/index.js')
  const { InMemoryTransport } = r('@modelcontextprotocol/sdk/inMemory.js')
  const c = new Client({ name: 'dsh-memorix-pulse', version: '2.0.0' })
  const [a, b] = InMemoryTransport.createLinkedPair()
  await m.server.connect(a)
  await c.connect(b)
  const names = (await c.listTools()).tools.map((t) => t.name)
  if (!catalog.profiles.full.every((n) => names.includes(n)))
    throw Error('Неполный набор инструментов Memorix')
  return { c, m }
}
process.on('message', (m) => {
  if (m.job) {
    pending.get(m.job)?.(m)
    pending.delete(m.job)
    return
  }
  queue = queue.then(() =>
    ctx.run(m.id, async () => {
      try {
        if (['pulse_map', 'pulse_maintenance'].includes(m.name)) {
          const { dashboard } = await import('./dashboard.js')
          return send({ id: m.id, result: JSON.stringify(await dashboard(m.name, m.projectId, m.args)) })
        }
        process.env.PULSE_DSH_SID = m.sid || ''
        client ??= await start(m.projectId)
        // v2.0.2 caches the entire graph and replaces its contents on write.
        // Invalidate that snapshot after acquiring the project queue.
        const graph = client.m.graphManager
        if (!('initialized' in graph)) throw Error('Unsupported graph store version')
        graph.initialized = false
        await graph.init()
        const response = await client.c.callTool({ name: m.name, arguments: m.args }, undefined, {
          timeout: 115000,
        })
        const result = response.content.map((x) => x.text ?? JSON.stringify(x)).join('\n')
        if (response.isError) throw Error(result)
        send({ id: m.id, result })
      } catch (e) {
        send({ id: m.id, error: clean(e.message, 850) })
      }
    }),
  )
})
process.on('disconnect', () => process.exit(0))
