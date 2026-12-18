import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, symlinkSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { wait } from './helpers.js'
const { chromium } = createRequire(import.meta.url)('playwright')
const base = mkdtempSync(join(tmpdir(), 'pulse-real-')),
  home = join(base, 'profile'),
  cwd = join(base, 'inference-lab')
if (!process.argv[2]) throw Error('Pass the absolute path to the DSH lib/bin.js as the first argument')
const cli = resolve(process.argv[2])
const src = fileURLToPath(new URL('../', import.meta.url))
const env = {
  ...process.env,
  DSH_HOME: home,
  HOME: base,
  USERPROFILE: base,
  NO_PROXY: '127.0.0.1,localhost',
  no_proxy: '127.0.0.1,localhost',
}
for (const k in env)
  if (/^(DEEPSEEK_|ALL_PROXY|HTTPS?_PROXY|NODE_OPTIONS|DSH_(?!HOME))/i.test(k)) delete env[k]
mkdirSync(cwd)
execFileSync('git', ['init', '-q'], { cwd, env })
const opts = { cwd, env, windowsHide: true }
const profile = join(home, 'profiles', 'web')
execFileSync(process.execPath, [cli, 'web', '--dump-config'], opts)
mkdirSync(join(profile, 'node_modules'), { recursive: true })
symlinkSync(src, join(profile, 'node_modules', 'dsh-memorix-pulse'), 'junction')
const file = join(profile, 'package.json'),
  pkg = JSON.parse(readFileSync(file))
pkg.dsh.profile.bundles.push('dsh-memorix-pulse')
writeFileSync(file, JSON.stringify(pkg, null, 2))
const server = createServer(async (req, res) => {
  let raw = ''
  for await (const chunk of req) raw += chunk
  const body = JSON.parse(raw || '{}')
  if (req.url === '/v1/embeddings') {
    res.writeHead(200, { 'content-type': 'application/json' })
    return res.end(
      JSON.stringify({
        data: body.input.map((s, index) => ({
          index,
          embedding: [1, Number(/очеред/i.test(s)), Number(/префикс/i.test(s))],
        })),
      }),
    )
  }
  if (!req.url.includes('chat/completions')) {
    res.writeHead(404)
    return res.end('{}')
  }
  const text = raw.includes('MEMORIX_PULSE_V1')
    ? '{"type":"decision","title":"Маршрутизация по истории префикса","entityName":"Router","narrative":"Повторные запросы отправляем на реплику с самым длинным совпадающим префиксом."}'
    : 'Используем реплику с самым длинным совпадающим префиксом.'
  res.writeHead(200, { 'Content-Type': 'text/event-stream' })
  for (const [delta, finish_reason] of [
    [{ role: 'assistant', content: text }, null],
    [{}, 'stop'],
  ])
    res.write(
      'data: ' +
        JSON.stringify({
          id: 'chatcmpl-1',
          object: 'chat.completion.chunk',
          created: 12345678,
          model: body.model,
          choices: [{ index: 0, delta, finish_reason }],
        }) +
        '\n\n',
    )
  res.end('data: [DONE]\n\n')
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const address = 'http://127.0.0.1:' + server.address().port + '/v1'
Object.assign(env, {
  PULSE_TEST_KEY: 'local-only',
  PULSE_EMBED_MODEL: '',
  PULSE_EMBED_URL: '',
  PULSE_EMBED_KEY: '',
})
writeFileSync(
  join(profile, 'cordis.patch.yml'),
  [
    '- id: workspace-controller',
    '  config:',
    '    documentsDirectory: ' + JSON.stringify(cwd),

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
    '      baseUrl: ' + address,
    '      model: tiny-encoder',
  ].join('\n') + '\n',
)
const child = spawn(process.execPath, [cli, 'web', '--no-open', '--host', '127.0.0.1', '--port', '0'], opts)
let log = '',
  browser,
  page
for (const stream of [child.stdout, child.stderr])
  stream.on('data', (s) => {
    log += s
  })
try {
  for (let i = 0; i < 180 && !log.includes('?token=') && child.exitCode === null; i++) await wait(120)
  const url = log.match(/http:\/\/127\.0\.0\.1:\d+\/\?token=[^\s]+/)?.[0]
  if (!url) throw Error(log.slice(-1800))
  const origin = new URL(url).origin
  const guest = await fetch(origin + '/memorix-pulse/state', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId: 'guest', method: 'state', payload: {} }),
  })
  assert.ok([401, 403].includes(guest.status), 'DSH should require an authenticated connection')
  console.log('PASS • unauthenticated request blocked', guest.status)
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] })
  page = await browser.newPage({
    viewport: { width: 1480, height: 1150 },
    locale: 'en-US',
    timezoneId: 'Europe/Moscow',
    colorScheme: 'dark',
  })
  page.setDefaultTimeout(16000)
  const outside = [],
    errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log('JS', e.message.slice(0, 350))
  })
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type()))
      console.log(
        m.type(),
        m
          .text()
          .replace(/token=[^\s]+/g, 'token=...')
          .slice(0, 480),
      )
  })
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === origin) return route.continue()
    outside.push(new URL(route.request().url()).origin)
    return route.abort()
  })
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
  const snap = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: join(process.env.SHOTS, name + '.png'), animations: 'disabled' })
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await wait(1600)
  await page.keyboard.press('Escape')
  await wait(300)
  await snap('dsh')
  const button = page.getByRole('button', { name: 'Memory system', exact: true })
  const panel = page.locator('[data-memorix="pulse"]')
  const click = (sel) => panel.locator(sel).first().click()
  const nav = (k) => click('nav [data-page="' + k + '"]')
  const editor = page.locator('[contenteditable=true]:visible,textarea:visible').first()
  const draft = 'Проверка черновика · KV cache'
  await editor.click()
  await page.keyboard.insertText(draft)
  await wait(450)
  await button.click()
  await panel.locator('#live.up').waitFor()
  assert.equal(await button.getAttribute('aria-current'), 'page')
  assert.equal(await panel.locator('iframe').count(), 0)
  const add = async (title, entity, type, narrative) => {
    await click('#new')
    await panel.locator('[name=title]').fill(title)
    await panel.locator('[name=entityName]').fill(entity)
    await panel.locator('[name=type]').selectOption(type)
    await panel.locator('[name=narrative]').fill(narrative)
    await click('#save button')
    await panel.locator('dialog').waitFor({ state: 'hidden' })
    await panel.getByText(title, { exact: true }).first().waitFor()
  }
  await add(
    'Границы чанков при смене токенизатора',
    'Tokenizer',
    'gotcha',
    'После смены словаря заново вычислить смещения для каждого чанка.',
  )
  await add(
    'Квантизация снижает задержку',
    'Inference',
    'discovery',
    'При сравнении фиксируем длину контекста и размер батча.',
  )
  await add(
    'Сигнатура блока вычисляется при записи',
    'Cache',
    'how-it-works',
    'Хеш зависит от токенов и хеша предыдущего блока.',
  )
  await add(
    'Отдельный пул запросов на каждый GPU',
    'Scheduler',
    'decision',
    'У каждой реплики собственная очередь.',
  )
  await add(
    'Исправлен сброс очереди при отмене',
    'Worker',
    'problem-solution',
    'Отменяем только запрос с совпадающим идентификатором.',
  )
  await click('#back')
  await editor.waitFor()
  assert.ok(await editor.evaluate((e, s) => (e.innerText || e.value || '').includes(s), draft), 'lost draft')
  console.log('PASS • native navigation, create, return and draft retained')
  await editor.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText('Как маршрутизируем повторные запросы?')
  await page.keyboard.press('Enter')
  await page
    .getByText(/Используем реплику/)
    .first()
    .waitFor()
  await page
    .getByText(/Completed in|Finished in/)
    .first()
    .waitFor()
  await wait(1500)
  await snap('chat')
  await button.click()
  await panel.locator('#live.up').waitFor()
  await wait(550)
  await page.mouse.move(20, 850)
  await snap('open')
  await panel.getByText('Маршрутизация по истории префикса', { exact: true }).first().waitFor()
  assert.equal(await panel.locator('#project option').count(), 1)
  assert.equal((await panel.locator('.chart circle').count()) >= 2, true)
  console.log('PASS • real DSH chat turn, recall and capture')
  await nav('live')
  await wait(280)
  await snap('live')
  await panel.getByText('inject', { exact: true }).first().waitFor()
  await click('[data-trace]')
  await click('dialog .rec')
  await panel.getByText('Источник', { exact: true }).waitFor()
  await snap('record')
  await click('dialog [data-act=close]')
  await nav('book')
  await panel.locator('#input').fill('очередь')
  await click('#query button')
  await panel
    .getByText(/Результаты/)
    .first()
    .waitFor()
  await snap('search')
  await click('#clear')
  await click('.rec')
  await click('[data-resolve]')
  await panel.locator('dialog').waitFor({ state: 'hidden' })
  await panel.locator('#filter').selectOption('resolved')
  await click('.rec')
  await click('[data-resolve]')
  await panel.locator('dialog').waitFor({ state: 'hidden' })
  await click('#clear')
  await nav('stack')
  await wait(180)
  await snap('index')
  await click('[data-act=probe]')
  await panel
    .getByText(/Подключено/)
    .first()
    .waitFor()
  page.once('dialog', (d) => d.accept())
  await click('[data-act=rebuild]')
  await wait(500)
  await nav('settings')
  await wait(230)
  await snap('settings')
  await click('[data-prefs]')
  await panel.locator('#prefs [name=topK]').fill('4')
  await click('#prefs .primary')
  await panel.locator('dialog').waitFor({ state: 'hidden' })
  await panel.getByText('Настройки проекта', { exact: true }).first().waitFor()
  await click('[data-prefs]')
  assert.equal(await panel.locator('#prefs [name=topK]').inputValue(), '4')
  await click('[data-act=close]')
  await click('[data-switch=recall]')
  await panel.locator('[data-switch=recall]:not(.yes)').waitFor()
  await click('[data-switch=recall]')
  await panel.locator('[data-switch=recall].yes').waitFor()
  await nav('session')
  await wait(220)
  await snap('sessions')
  await nav('tools')
  await panel.locator('[data-group]').first().waitFor()
  await snap('tools')
  const seen = new Set()
  for (let index = 0; index < 8; index++) {
    await click('[data-group="' + index + '"]')
    for (const n of await panel.locator('.tool').evaluateAll((xs) => xs.map((x) => x.dataset.tool))) {
      await click('.tool[data-tool="' + n + '"]')
      await panel.locator('form#invoke[data-index="' + n + '"]').waitFor()
      seen.add(n)
      await click('dialog [data-act=close]')
    }
  }
  assert.equal(seen.size, 55)
  console.log('PASS • 55 unique tool forms')
  const invoke = async (idx, fields, expected) => {
    await click('[data-tool="' + idx + '"]')
    for (const [k, v] of Object.entries(fields)) await panel.locator('#invoke [name="' + k + '"]').fill(v)
    await click('#invoke .primary')
    await panel.locator('#invoke pre:visible').waitFor({ timeout: 30000 })
    assert.match(await panel.locator('#invoke pre').textContent(), expected)
    await click('dialog [data-act=close]')
  }
  await nav('graph')
  await panel.locator('.net g').first().waitFor()
  await snap('map')
  await click('[data-map=entities]')
  const entities = ['Router', 'Scheduler', 'Worker', 'KV Cache', 'Encoder', 'Model', 'GPU 0', 'GPU 1'].map(
    (name) => ({ name, entityType: 'service', observations: ['Локальный контур вывода'] }),
  )
  const relations = entities
    .slice(1)
    .map((e, i) => ({
      from: i < 5 ? 'Router' : 'Worker',
      to: e.name,
      relationType: ['dispatch', 'routes', 'reuse', 'embeds', 'calls', 'runs', 'runs'][i],
    }))
  await invoke(22, { entities: JSON.stringify(entities) }, /Router/)
  await invoke(23, { relations: JSON.stringify(relations) }, /Router/)
  await panel.locator('#node').selectOption({ label: 'Router' })
  await wait(500)
  await snap('graph')
  await panel.locator('.net g').nth(1).click()
  assert.notEqual(await panel.locator('#node option:checked').textContent(), 'Router')
  await nav('stack')
  await click('[data-browse="graph_entities"]')
  await panel.locator('dialog details').first().waitFor()
  await click('dialog [data-act=close]')
  await invoke(21, {}, /observations/)
  await click('[data-tool="52"]')
  await click('#invoke .primary')
  await panel.locator('[data-apply-plan]:visible').waitFor()
  await snap('plan')
  page.once('dialog', (d) => d.accept())
  await click('[data-apply-plan]')
  await panel.getByText('План применён').waitFor()
  await click('dialog [data-act=close]')
  await nav('book')
  await click('.rec')
  await click('[data-edit]')
  await panel.locator('#save textarea[name=narrative]').fill('Изменённая версия решения')
  await click('#save button')
  await panel.locator('dialog').waitFor({ state: 'hidden' })
  await click('.rec')
  await click('[data-history]')
  await panel.locator('[data-restore]').first().waitFor()
  await snap('history')
  await click('[data-restore]')
  await click('#save button')
  await panel.locator('dialog').waitFor({ state: 'hidden' })
  console.log('PASS • graph write/read, inspect, export, revision and restoration')
  await click('#back')
  await editor.click()
  await page.keyboard.insertText('/pulse open')
  await wait(350)
  await page.keyboard.press('Enter')
  await wait(1400)
  await snap('command')
  await panel.locator('#live.up').waitFor()
  assert.equal(browser.contexts()[0].pages().length, 1)
  console.log('PASS • /pulse open in same window')
  await page.getByRole('button', { name: 'Plugins', exact: true }).click()
  await panel.locator('#pulse').waitFor({ state: 'hidden' })
  await button.click()
  await panel.locator('#live.up').waitFor()
  assert.equal(await button.count(), 1)
  await nav('book')
  await snap('memory')
  const hostile = '<img src=x onerror=alert(1)> Тест'
  await add(hostile, 'Test', 'gotcha', 'Текст, а не HTML')
  assert.equal(await panel.locator('img').count(), 0)
  await nav('home')
  await page.setViewportSize({ width: 390, height: 844 })
  await wait(500)
  await snap('mobile')
  for (const k of ['home', 'settings', 'live', 'book', 'session', 'stack', 'graph', 'tools']) {
    await nav(k)
    assert.ok(
      await panel.locator('#pulse').evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      'overflow ' + k,
    )
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(outside, [])
  console.log('PASS • eight tabs, hybrid search, resolve, restore, probe, rebuild, toggles, 390px')
} catch (e) {
  if (process.env.SHOTS && page)
    await page.screenshot({ path: join(process.env.SHOTS, 'failure.png') }).catch(() => {})
  throw e
} finally {
  if (browser) await browser.close()
  server.close()
  server.closeAllConnections()
  child.kill()
  await wait(450)
  console.log('log', log.replace(/token=[^\s]+/g, 'token=...').slice(-950))
  rmSync(base, { recursive: true, force: true, maxRetries: 5 })
}
