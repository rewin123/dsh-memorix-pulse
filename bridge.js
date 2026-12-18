import { clean, hash } from './common.js'
import { basename } from 'node:path'

// Long polls use DSH's authenticated Connection, including its cancellation signal.
export function hub() {
  let revision = 0,
    closed = false
  const listeners = new Set()
  function ping() {
    revision++
    for (const wake of [...listeners]) wake()
  }
  return {
    get revision() {
      return revision
    },
    ping,
    wait(since, signal) {
      if (since !== revision || closed || signal.aborted) return Promise.resolve(revision)
      if (listeners.size >= 64) throw Error('Слишком много подписок')
      return new Promise((resolve) => {
        const timer = setTimeout(wake, 12000)
        function wake() {
          clearTimeout(timer)
          signal.removeEventListener('abort', wake)
          listeners.delete(wake)
          resolve(revision)
        }
        listeners.add(wake)
        signal.addEventListener('abort', wake, { once: true })
      })
    },
    close() {
      closed = true
      ping()
    },
  }
}

const error = (code, message) => ({ ok: false, error: { code: 'pulse/' + code, message, details: {} } })
export function handler(rt, workspaces = () => []) {
  const aliases = new Map()
  const select = (path) => {
    const project = rt.project(path)
    aliases.set(path, project.id)
    return project
  }
  return async (method, a, signal, peer) => {
    if (peer?.principal?.kind !== 'owner') return error('forbidden', 'Нужны права владельца DSH')
    if (!rt.ui || rt.closed) return error('disabled', 'Панель отключена в профиле DSH')
    try {
      signal.throwIfAborted()
      if (
        !a ||
        typeof a !== 'object' ||
        Array.isArray(a) ||
        JSON.stringify(a).length > (a.body?.op === 'tool' ? 8500000 : 24000)
      )
        throw Error('Некорректный запрос')
      if (method === 'wait') return { ok: true, value: await rt.ui.wait(a.since, signal) }
      if (method === 'state') {
        const list = workspaces().filter((x) => typeof x.path === 'string')
        const candidates = new Map(list.map((x) => ['ws-' + hash(x.path).slice(0, 20), x.path]))
        let p = rt.projects.get(a.id)
        if (!p && candidates.has(a.id)) p = select(candidates.get(a.id))
        if (!p && !a.id) {
          p = [...rt.projects.values()].find((x) => a.sid && x.runs.has(a.sid))
          const active = list.find((x) => a.sid && x.sessionIds?.includes(a.sid))
          if (!p && active) {
            try {
              p = select(active.path)
            } catch {}
          }
          if (!p && !a.sid) p = [...rt.projects.values()].at(-1)
          if (!p && !a.sid && list.length === 1) {
            try {
              p = select(list[0].path)
            } catch {}
          }
        }
        const projects = [...rt.projects.values()].map((x) => ({ id: x.id, name: x.name, root: x.root }))
        for (const [id, root] of candidates)
          if (!projects.some((x) => x.root === root || x.id === aliases.get(root)))
            projects.push({ id, name: basename(root), root })
        const revision = rt.ui.revision
        return { ok: true, value: { revision, projects, id: p?.id || '', data: p ? await p.state() : null } }
      }
      if (method === 'action') {
        const p = rt.projects.get(a.id)
        if (!p || !a.body || typeof a.body !== 'object') throw Error('Проект недоступен')
        const value = await p.action(a.body, signal)
        if (!['browse', 'history', 'graph'].includes(a.body.op) && a.body.name !== 'pulse_map') rt.ui.ping()
        return { ok: true, value }
      }
      return error('unknown', 'Неизвестная операция')
    } catch (e) {
      if (signal.aborted) throw e
      return error('failed', clean(e.message, 180))
    }
  }
}
export function connect(ctx, rt) {
  return ctx.connection.rpc.handle(
    '/memorix-pulse',
    handler(rt, () => ctx.get('workspaceRegistry')?.list?.() || []),
  )
}
