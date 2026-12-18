// Never let test runs contact the user's configured server.
for (const k of ['PULSE_EMBED_URL', 'PULSE_EMBED_MODEL', 'PULSE_EMBED_KEY']) delete process.env[k]
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { execFileSync } from 'node:child_process'
import { runtime } from '../runtime.js'
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const answer = {
  title: 'Переиспользование префикса',
  type: 'decision',
  entityName: 'Router',
  narrative: 'KV affinity for repeated prompts',
  facts: ['select matching replica'],
}
export const decision = (q = 'Как ускорить декодирование?') => ({
  kind: 'enter',
  messages: [{ role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: q }] }],
})
export const response = (r, payload, answer) =>
  r.event(payload.agent.session, {
    type: 'assistant/message',
    data: { turn: payload.turn, message: { role: 'assistant', content: [{ type: 'text', text: answer }] } },
  })
export async function setup(t, cfg = {}, generate = async () => JSON.stringify(answer)) {
  const home = mkdtempSync(join(tmpdir(), 'memorix-test-'))
  function repo(name) {
    const dir = join(home, name)
    mkdirSync(dir, { recursive: true })
    execFileSync('git', ['init', '-q'], { cwd: dir })
    return dir
  }
  const cwd = repo('inference-lab')
  const host = { mode: 'ok', requests: [] }
  const server = createServer(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    const data = JSON.parse(body)
    host.requests.push({ path: req.url, data, key: req.headers.authorization })
    if (host.mode === 'timeout') return
    if (host.mode === 'redirect') {
      res.writeHead(302, { location: '/bad' })
      return res.end()
    }
    if (host.mode === 'fail') {
      res.writeHead(503)
      return res.end('secret stack')
    }
    res.setHeader('Content-Type', 'application/json')
    if (host.mode === 'malformed') return res.end('null!')
    const make = (text) =>
      host.mode === 'zero'
        ? [0, 0, 0]
        : host.mode === 'wide'
          ? [1, 0, 0, 0]
          : /омлет|recipe|кухн/i.test(text)
            ? [0, 1, 0]
            : [1, 0, 0]
    res.end(JSON.stringify({ data: data.input.map((s, index) => ({ index, embedding: make(s) })).reverse() }))
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  const options = {
    home: join(home, 'data'),
    dashboard: false,
    embedding: {
      baseUrl: 'http://127.0.0.1:' + server.address().port + '/v1',
      model: 'test-multilingual',
      timeoutMs: 350,
    },
    ...cfg,
  }
  const instances = []
  const start = () => {
    const r = runtime(options, generate)
    instances.push(r)
    return r
  }
  const r = start()
  const payload = (sid = 's1', turn = 1) => ({
    agent: { session: { id: sid, header: { cwd } }, options: { provider: 'fallback', model: 'model-b' } },
    turn,
    step: 1,
    modelSelection: { provider: 'local', model: 'model-a' },
  })
  const p = r.project(cwd)
  t.after(async () => {
    for (const x of instances) x.close()
    server.close()
    server.closeAllConnections()
    await wait(65)
    rmSync(home, { recursive: true, force: true, maxRetries: 5 })
  })
  await p.ready
  return { r, p, payload, cwd, repo, home, host, start }
}
