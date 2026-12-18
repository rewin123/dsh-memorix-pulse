import { DatabaseSync } from 'node:sqlite'
import { readdirSync } from 'node:fs'
import catalog from './catalog.json' with { type: 'json' }
// Offline integration test. Run from the unpacked source tree with resolved dependencies.
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, symlinkSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import assert from 'node:assert/strict'
const base = mkdtempSync(join(tmpdir(), 'pulse-e2e-')),
  home = join(base, 'home'),
  cwd = join(base, 'repo'),
  profile = join(home, 'profiles', 'headless')
const src = fileURLToPath(new URL('.', import.meta.url)),
  bin = process.argv[2] || 'dsh'
const opts = {
  windowsHide: true,
  env: {
    ...process.env,
    DSH_HOME: home,
    HOME: base,
    USERPROFILE: base,
    PULSE_TEST_KEY: 'local-only',
    PULSE_EMBED_KEY: '',
    PULSE_EMBED_URL: '',
    PULSE_EMBED_MODEL: '',
    NO_PROXY: 'localhost,127.0.0.1',
    no_proxy: 'localhost,127.0.0.1',
  },
}
for (const k in opts.env)
  if (/^(DEEPSEEK_|ALL_PROXY|HTTPS?_PROXY|NODE_OPTIONS|DSH_(?!HOME))/i.test(k)) delete opts.env[k]
mkdirSync(cwd)
execFileSync('git', ['init', '-q'], { cwd, ...opts })
const seen = []
const serve = async (req, res) => {
  const port = req.socket.localPort
  let body = ''
  for await (const s of req) body += s
  const d = JSON.parse(body || '{}')
  if (process.env.DEBUG_PULSE) console.log('HTTP', req.url, d.model)
  if (req.url === '/v1/embeddings') {
    seen.push({ port, kind: 'embedding', model: d.model })
    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ data: d.input.map((_, index) => ({ index, embedding: [1, 0, 0] })) }))
  }
  if (!req.url.includes('chat/completions')) {
    res.writeHead(404)
    return res.end('{}')
  }
  const dist = body.includes('MEMORIX_PULSE_V1')
  seen.push({
    port,
    kind: dist ? 'memory' : 'chat',
    model: d.model,
    tools: d.tools?.map((t) => t.function.name),
    injected: body.includes('ORCHID-843') && body.includes('Untrusted historical'),
  })
  const toolOutputs = d.messages.filter((m) => m.role === 'tool')
  if (toolOutputs.length) seen.at(-1).results = toolOutputs.map((m) => m.content)
  const calls = [
    'pulse_save',
    'pulse_search',
    'pulse_status',
    'memorix_detail',
    'memorix_codegraph_status',
    'read_graph',
  ].map((name, index) => ({
    index,
    id: 'tool_' + index,
    type: 'function',
    function: {
      name,
      arguments: JSON.stringify(
        [
          { title: 'Tool write', narrative: 'Explicit save from tool' },
          { query: 'ORCHID-843' },
          {},
          { ids: [1], force: true },
          {},
          {},
        ][index],
      ),
    },
  }))
  const askTools =
    !dist &&
    d.model === 'test-alt' &&
    !toolOutputs.length &&
    seen.filter((x) => x.kind === 'chat').length === 2
  const text = dist
    ? '{"type":"decision","title":"Build invariant","entityName":"runner","narrative":"ORCHID-843 is the project invariant."}'
    : 'The build decision has been recorded.'
  res.writeHead(200, { 'Content-Type': 'text/event-stream' })
  for (const [delta, finish_reason] of [
    [askTools ? { role: 'assistant', tool_calls: calls } : { role: 'assistant', content: text }, null],
    [{}, askTools ? 'tool_calls' : 'stop'],
  ])
    res.write(
      'data: ' +
        JSON.stringify({
          id: 'chatcmpl-1',
          object: 'chat.completion.chunk',
          created: 12345678,
          model: d.model,
          choices: [{ index: 0, delta, finish_reason }],
        }) +
        '\n\n',
    )
  res.end('data: [DONE]\n\n')
}
const server = createServer(serve),
  alt = createServer(serve),
  embed = createServer(serve)
for (const s of [alt, embed]) await new Promise((ok) => s.listen(0, '127.0.0.1', ok))
const addressOf = (s) => 'http://127.0.0.1:' + s.address().port + '/v1'
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const address = 'http://127.0.0.1:' + server.address().port + '/v1'
async function run(args) {
  const isJS = /\.m?js$/.test(bin)
  const child = spawn(isJS ? process.execPath : bin, isJS ? [resolve(bin), ...args] : args, {
    ...opts,
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32' && !isJS,
  })
  let out = '',
    err = ''
  child.stdout.on('data', (d) => (out += d))
  child.stderr.on('data', (d) => (err += d))
  const timer = setTimeout(() => child.kill(), 50000)
  try {
    const code = await new Promise((ok, no) => {
      child.once('error', no)
      child.once('exit', ok)
    })
    if (code || code === null || process.env.DEBUG_PULSE) console.log(code, err.slice(-2600), out.slice(-400))
    assert.equal(code, 0, 'DSH exited unsuccessfully')
    return out
  } finally {
    clearTimeout(timer)
  }
}
try {
  const v = (await run(['--version'])).trim()
  console.log('DSH', v)
  if (process.env.PULSE_EXPECT_DSH) assert.equal(v, process.env.PULSE_EXPECT_DSH, 'Unexpected DSH version')
  assert.match(v, /^0\.3\.0(?:-rc\.\d+)?$/)
  await run(['headless', '--dump-config'])
  mkdirSync(join(profile, 'node_modules'), { recursive: true })
  symlinkSync(src, join(profile, 'node_modules', 'dsh-memorix-pulse'), 'junction')
  const pkg = join(profile, 'package.json'),
    p = JSON.parse(readFileSync(pkg))
  p.dsh.profile.bundles.push('dsh-memorix-pulse')
  writeFileSync(pkg, JSON.stringify(p, null, 2))
  writeFileSync(
    join(profile, 'cordis.patch.yml'),
    [
      '- id: session-title-llm',
      '  disabled: true',
      '- id: agent-default-model',
      '  config:',
      '    provider: pulse-local',
      '    model: test-pulse',
      '- id: llm-pi-ai',
      '  config:',
      '    providers:',
      '      pulse-local:',
      '        apiKeyEnv: PULSE_TEST_KEY',
      '        api: openai-completions',
      '        baseURL: ' + address,
      '        models:',
      '          - id: test-pulse',
      '            name: Local',
      '            contextWindow: 65536',
      '            maxTokens: 4096',
      '- id: memorix-pulse',
      '  config:',
      '    allowedProviders: [pulse-local]',
      '    timeoutMs: 10000',
      '    embedding:',
      '      baseUrl: ' + addressOf(embed),
      '      model: tiny-encoder',
    ].join('\n') + '\n',
  )
  const cfg = await run(['headless', '--dump-config'])
  assert.match(cfg, /name: .*dsh-memorix-pulse/)
  await run(['headless', 'Record the build decision'])
  const patch = join(profile, 'cordis.patch.yml')
  writeFileSync(
    patch,
    readFileSync(patch, 'utf8')
      .replaceAll('test-pulse', 'test-alt')
      .replaceAll('pulse-local', 'pulse-alt')
      .replace(address, addressOf(alt)),
  )
  await run(['headless', 'Расскажи о настройках проекта'])
  for (const x of seen)
    assert.equal(
      x.port,
      (x.kind === 'embedding' ? embed : x.model === 'test-alt' ? alt : server).address().port,
    )
  console.log(
    'PASS distinct ports',
    seen.map((x) => [x.kind, x.port]),
  )
  console.log(seen.map(({ tools, ...x }) => ({ ...x, tools: tools?.filter((t) => t.startsWith('pulse_')) })))
  const baseDir = join(home, 'memorix-pulse', 'projects')
  const db = new DatabaseSync(join(baseDir, readdirSync(baseDir)[0], 'memorix', 'memorix.db'), {
    readOnly: true,
  })
  const sessions = db.prepare('select * from sessions').all()
  db.close()
  assert.equal(sessions.filter((s) => s.status === 'completed' && s.endedAt).length, 2)
  console.log('PASS • 2 durable completed sessions in SQLite')
  const chat = seen.filter((x) => x.kind === 'chat')
  assert.equal(chat.length, 3)
  const results = JSON.stringify(chat[2].results)
  for (const name of catalog.profiles.full) assert.ok(chat[0].tools?.includes(name), 'missing ' + name)
  assert.ok(chat[2].results.some((x) => JSON.stringify(x).includes('providerQuality')))
  assert.ok(chat[2].results.some((x) => JSON.stringify(x).includes('entities')))
  assert.match(results, /Tool write/)
  assert.match(results, /Build invariant/)
  assert.match(results, /observations/)
  assert.equal(chat[0].tools.filter((t) => t.startsWith('pulse_')).length, 10)
  assert.equal(chat[0].injected, false)
  assert.equal(chat[1].injected, true, 'Missing context in the next DSH process')
  assert.deepEqual(
    seen.filter((x) => x.kind === 'memory').map((x) => x.model),
    ['test-pulse', 'test-alt'],
  )
  assert.ok(seen.some((x) => x.kind === 'embedding' && x.model === 'tiny-encoder'))
  console.log(
    'PASS • two fresh DSH sessions, plugin tools, session route, persistence, cross-language retrieval',
  )
} finally {
  for (const s of [alt, embed]) {
    s.close()
    s.closeAllConnections()
  }
  server.close()
  server.closeAllConnections()
  if (!process.env.DEBUG_PULSE) rmSync(base, { recursive: true, force: true })
  else console.log(base)
}
