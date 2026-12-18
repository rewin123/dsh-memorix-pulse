// User-run integration check. Only the synthetic corpus below leaves the process.
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { runtime } from './runtime.js'
import { observation } from './common.js'
const cases = [
  [
    'Affinity',
    'Route repeated prompts to the replica with the longest cached prefix.',
    'Куда отправить диалог для повторного использования KV-кеша?',
  ],
  [
    'Precision',
    'На Volta отключили bfloat16, для матричных операций используется половинная точность.',
    'How do we avoid unsupported bf16 kernels on V100?',
  ],
  [
    'Search',
    'After rotating the encoder checkpoint regenerate all stored document vectors.',
    'Что пересчитать после обновления эмбеддера?',
  ],
  [
    'Access',
    'Bind the admin console to loopback only and require bearer authentication.',
    'Какие меры ограничивают доступ к панели управления?',
  ],
  [
    'Storage',
    'Для восстановления состояния копируем SQLite через online backup API.',
    'How are database snapshots made without downtime?',
  ],
  [
    'Build',
    'Pin commit versions in the dependency lockfile for repeatable builds.',
    'Как добиться воспроизводимой сборки приложения?',
  ],
  [
    'Queue',
    'Ограничь число параллельных запросов к декодеру, чтобы не исчерпать память ускорителя.',
    'How can we prevent GPU OOM when serving multiple users?',
  ],
  [
    'Parallelism',
    'On PCIe without NVLink, deploy one independent model replica per board.',
    'Как распределять веса между видеокартами без быстрого интерконнекта?',
  ],
]
if (!process.env.PULSE_EMBED_URL || !process.env.PULSE_EMBED_MODEL)
  throw Error('Set PULSE_EMBED_URL and PULSE_EMBED_MODEL first')
const home = mkdtempSync(join(tmpdir(), 'pulse-recall-'))
let rt
try {
  execFileSync('git', ['init', '-q'], { cwd: home })
  for (const mode of ['lexical', 'hybrid']) {
    rt = runtime({ home: join(home, mode), dashboard: false, embedding: { timeoutMs: 10000 } })
    if (mode === 'lexical') rt.cfg.embedding = { ...rt.cfg.embedding, base: '', model: '', key: '' }
    const p = rt.project(home)
    if (mode === 'hybrid') console.log('Dimension', await p.action({ op: 'probe' }))
    for (const [title, narrative] of cases) await p.save(observation({ title, narrative, type: 'decision' }))
    const state = await p.state()
    if (state.rows.length !== cases.length || (mode === 'hybrid' && state.rows.some((x) => !x.indexed)))
      throw Error('Incomplete index. ' + state.lastError)
    const scores = []
    for (const [title, , q] of cases) {
      const r = await p.find(q, 5)
      if (r.mode !== mode) throw Error('Unexpected fallback. ' + (await p.state()).lastError)
      const rank = r.rows.findIndex((x) => x.title === title) + 1
      scores.push(rank)
      console.log(mode, title, 'rank', rank || 'miss', 'top', r.rows[0]?.title || '—', r.rows[0]?.cos ?? '')
    }
    console.log(mode, {
      hit1: scores.filter((x) => x === 1).length / cases.length,
      hit3: scores.filter((x) => x && x <= 3).length / cases.length,
      mrr5: scores.reduce((s, x) => s + (x ? 1 / x : 0), 0) / cases.length,
    })
    rt.close()
  }
} finally {
  rt?.close()
  rmSync(home, { recursive: true, force: true, maxRetries: 5 })
}
