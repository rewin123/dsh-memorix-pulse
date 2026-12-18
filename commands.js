import { clean } from './common.js'
export function command(rt) {
  const hint = '[open | probe | recall on/off | capture on/off]'
  return {
    name: 'pulse',
    description: 'Memorix · состояние памяти и панель проекта',
    input: { hint },
    async handler({ agent, rawInput }) {
      try {
        const p = rt.project(agent.session.header.cwd)
        const arg = rawInput.trim().toLowerCase()
        const ok = (text) => ({ kind: 'success', text })
        if (arg === 'open') {
          if (!rt.ui) throw Error('Панель отключена')
          return ok('Memory system · ' + p.id)
        }
        if (arg === 'probe') return ok('Embeddings · ' + (await p.action({ op: 'probe' })) + 'd')
        if (/^(recall|capture) (on|off)$/.test(arg)) {
          const [key, v] = arg.split(' ')
          await p.action({ op: 'switch', key, value: v === 'on' })
        } else if (arg) throw Error('/pulse ' + hint)
        const s = await p.state(),
          active = s.rows.filter((x) => x.active)
        const route = p.runs.get(agent.session.id) || agent.options || {}
        return ok(
          [
            '◈ Memorix Pulse  ·  ' + s.projectId,
            active.length +
              ' активных  ·  ' +
              s.rows.length +
              ' всего  ·  ' +
              active.filter((x) => x.indexed).length +
              ' с вектором',
            'LLM  ' + [route.provider, route.model].filter(Boolean).join(' / '),
            'Индекс  ' + (s.cfg.model ? s.cfg.model + ' · ' + (s.dim || '?') + 'd' : 'лексический'),
            'Recall ' +
              (s.flags.recall ? '●' : '○') +
              '   Capture ' +
              (s.flags.capture ? '●' : '○') +
              '   В контексте ' +
              s.stats.injected,
            s.lastError,
            rt.ui ? '/pulse open  ·  Live hooks' : '',
          ]
            .filter(Boolean)
            .join('\n'),
        )
      } catch (e) {
        return { kind: 'error', text: clean(e.message, 180) }
      }
    },
  }
}
