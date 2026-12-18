const groups = [
  ['Память', 'book', [2, 0, 3, 4, 5, 1, 13, 15, 53, 54]],
  ['Граф знаний', 'graph', [51, 28, 29, 30, 22, 23, 24, 25, 26, 27]],
  ['Код и Git', 'code', [48, 49, 10, 9, 8, 11]],
  ['Знания', 'diamond', [12, 6, 7, 19, 33, 31, 32]],
  ['Сессии', 'session', [37, 38, 39, 35, 36]],
  ['Команда', 'live', [40, 42, 41, 43, 44, 45]],
  ['Медиа', 'stack', [46, 47]],
  ['Обслуживание', 'settings', [52, 14, 16, 17, 18, 20, 21, 50, 34]],
]
const titles = [
  'Записать наблюдение',
  'Ключ темы',
  'Найти в памяти',
  'Карточки записей',
  'Хронология',
  'Изменить статус',
  'Источники',
  'Обратная связь',
  'Связи по запросу',
  'Контекст проекта',
  'Состояние CodeGraph',
  'Собрать контекст',
  'База знаний и процессы',
  'Сохранить обоснование',
  'Проверить атрибуцию',
  'Поиск решений',
  'Дубликаты',
  'Срок хранения',
  'Метрики отбора',
  'Мини-навыки',
  'Объединение',
  'Перенос памяти',
  'Создать сущности',
  'Создать связи',
  'Добавить факты',
  'Удалить сущности',
  'Удалить факты',
  'Удалить связи',
  'Прочитать граф',
  'Поиск узлов',
  'Открыть узлы',
  'Правила',
  'Синхронизация',
  'Навыки',
  'Панель DSH',
  'Начать сессию',
  'Закрыть сессию',
  'Контекст сессии',
  'Контрольные точки',
  'Журнал задачи',
  'Участники и роли',
  'Блокировки файлов',
  'Задачи',
  'Сообщения',
  'Сводка команды',
  'Передать контекст',
  'Медиатека',
  'Загрузить изображение',
  'Индекс кода',
  'Импорт коммитов',
  'Очистка',
  'Memory Map',
  'План обслуживания',
  'Долговременная память',
  'Ревизии',
]
const defaults = {
  6: { action: 'list' },
  7: { action: 'show' },
  12: { action: 'status' },
  16: { dryRun: true },
  17: { action: 'report' },
  19: { action: 'list' },
  20: { action: 'preview' },
  21: { action: 'export', format: 'json' },
  31: { action: 'status' },
  32: { action: 'scan' },
  33: { action: 'list' },
  38: { action: 'list' },
  39: { action: 'list' },
  40: { action: 'status' },
  41: { action: 'status' },
  42: { action: 'list' },
  43: { action: 'inbox' },
  46: { action: 'list' },
  48: { action: 'refresh' },
  49: { count: 10 },
  50: { execute: false },
  52: { action: 'cleanup', execute: false },
  53: { action: 'list' },
  54: { action: 'history' },
}
const shortcuts = (entries) =>
  '<div class="actions">' +
  entries.map((i) => '<button data-tool="' + i + '">' + esc(titles[i]) + '</button>').join('') +
  '</div>'
const closeBtn = '<button type="button" data-act="close">Закрыть</button>'
let plan = null,
  category = 0,
  graph,
  focus = '',
  mapMode = 'map',
  revRows = [],
  editing,
  output = '',
  viewId = 0
function toolbox() {
  const indices = groups[category][2]
  return (
    '<div class="tools"><aside class="card">' +
    groups
      .map(
        ([title, ico, items], n) =>
          '<button data-group="' +
          n +
          '" class="' +
          (category === n ? 'selected' : '') +
          '">' +
          icon(ico) +
          title +
          '<small>' +
          items.length +
          '</small></button>',
      )
      .join('') +
    '</aside><div><div class="group-title">' +
    head(groups[category][0], chip('48 MCP · 7 Pulse')) +
    '</div>' +
    domains() +
    quickActions(indices) +
    '<div class="tool-grid">' +
    indices
      .map(
        (i) =>
          '<button class="tool" data-tool="' +
          i +
          '">' +
          tile(groups[category][1], colors[category % 5]) +
          '<span>' +
          titles[i] +
          '<small>' +
          tools[i].name +
          '</small></span><span class="arr">↗</span></button>',
      )
      .join('') +
    '</div><div class="hint">Профиль агента · ' +
    esc(data.cfg.profile) +
    ' · Владелец DSH может вызвать любой инструмент из панели.</div></div></div>'
  )
}
const examples = {
  entities: [{ name: 'Router', entityType: 'service', observations: ['KV affinity'] }],
  relations: [{ from: 'Router', to: 'Worker', relationType: 'routes' }],
  observations: [{ entityName: 'Router', contents: ['KV affinity'] }],
  deletions: [{ entityName: 'Router', observations: ['KV affinity'] }],
}
function toolForm(i, preset = {}) {
  plan = null
  const tool = tools[i],
    schema = tool.inputSchema,
    initial = { ...defaults[i], ...preset }
  const required = schema.required || []
  const inputs = Object.entries(schema.properties)
    .filter(([k]) => i !== 52 || !['token', 'payload', 'execute'].includes(k))
    .sort(([a], [b]) => Number(required.includes(b)) - Number(required.includes(a)))
    .map(([k, x]) => {
      const req = required.includes(k),
        attr = ' name="' + k + '" ' + (req ? 'required' : '')
      const value = initial[k] ?? ''
      const select = x.enum || (x.type === 'boolean' ? [true, false] : null)
      const complex =
        x.type === 'object' ||
        (x.type === 'array' && !['string', 'integer', 'number'].includes(x.items?.type))
      const placeholder = complex
        ? JSON.stringify(examples[k] ?? (x.type === 'array' ? [{}] : {}))
        : x.type === 'array'
          ? 'Через запятую'
          : x.default !== undefined
            ? 'По умолчанию · ' + x.default
            : ''
      let field
      if (select)
        field =
          '<select' +
          attr +
          '><option value="">Выбрать…</option>' +
          select
            .map(
              (opt) =>
                '<option ' +
                (String(opt) === String(value) ? 'selected' : '') +
                ' value="' +
                esc(opt) +
                '">' +
                esc(opt) +
                '</option>',
            )
            .join('') +
          '</select>'
      else if (
        complex ||
        ['data', 'base64', 'narrative', 'context', 'summary', 'content', 'rationale', 'task'].includes(k)
      )
        field =
          '<textarea' +
          attr +
          ' placeholder="' +
          esc(placeholder) +
          '">' +
          esc(complex && value ? JSON.stringify(value) : value) +
          '</textarea>'
      else
        field =
          '<input' +
          attr +
          ' type="' +
          (['integer', 'number'].includes(x.type) ? 'number" step="any' : 'text') +
          '" placeholder="' +
          esc(placeholder) +
          '" value="' +
          esc(value) +
          '">'
      if (k === 'base64' || (k === 'data' && i === 21))
        field +=
          '<input type="file" data-upload="' +
          k +
          '" accept="' +
          (i === 21 ? 'application/json,.json' : 'image/*') +
          '">'
      return (
        '<label>' +
        esc(k) +
        (req ? ' *' : '') +
        (complex ? ' · JSON' : '') +
        field +
        '<small>' +
        esc(x.description) +
        '</small></label>'
      )
    })
    .join('')
  const model = data.runs.find((x) => x.sid === session)
  show(
    head(titles[i], closeBtn) +
      '<code class="mint">' +
      tool.name +
      '</code><details><summary>Описание</summary><p>' +
      esc(i === 34 ? 'Открывается через Memory system в DSH.' : tool.description) +
      '</p></details><form id="invoke" data-index="' +
      i +
      '">' +
      inputs +
      '<div class="hint">' +
      (model
        ? 'DSH · ' + esc(model.provider) + ' / ' + esc(model.model)
        : 'Для функций с LLM откройте панель из активной сессии этого проекта.') +
      '</div><button class="primary">' +
      (i === 52 ? 'Показать план' : 'Выполнить') +
      '</button><button type="button" data-apply-plan="1" hidden>Применить план</button> <button type="button" data-download="1" hidden>Скачать</button><p role="alert"></p><pre hidden></pre></form>',
  )
  modal.scrollTop = 0
}
root.addEventListener(
  'change',
  async (e) => {
    if (e.target.form?.dataset.index === '52') {
      plan = null
      e.target.form.querySelector('[data-apply-plan]').hidden = true
    }
    const k = e.target.dataset.upload
    if (!k || !e.target.files.length) return
    const file = e.target.files[0],
      form = e.target.form
    try {
      if (file.size > 6000000) throw Error('Максимум 6 МБ')
      if (k === 'data') form.elements.namedItem(k).value = await file.text()
      else {
        const reader = new FileReader()
        reader.onload = () => {
          form.elements.namedItem(k).value = reader.result.split(',')[1]
          form.elements.namedItem('filename').value = file.name
        }
        reader.readAsDataURL(file)
      }
    } catch (err) {
      form.querySelector('p').textContent = err.message
    }
  },
  { signal },
)
async function executeForm(form) {
  const i = +form.dataset.index,
    t = tools[i],
    args = {},
    project = id
  const alert = form.querySelector('p'),
    result = form.querySelector('pre'),
    download = form.querySelector('[data-download]')
  result.hidden = true
  download.hidden = true
  alert.textContent = ''
  for (const [k, v] of new FormData(form)) {
    if (v === '') continue
    const x = t.inputSchema.properties[k]
    if (x.type === 'array' && ['string', 'integer', 'number'].includes(x.items?.type))
      args[k] = v.split(',').map((s) => (x.items.type === 'string' ? s.trim() : Number(s)))
    else if (x.type === 'array' || x.type === 'object') args[k] = JSON.parse(v)
    else if (x.type === 'boolean') args[k] = v === 'true'
    else if (['integer', 'number'].includes(x.type)) args[k] = Number(v)
    else args[k] = v
  }
  if (
    risky(t.name, args) &&
    !confirm('Подтвердить действие «' + titles[i] + '» в проекте ' + data.projectId + '?')
  )
    return
  alert.textContent = 'Выполняется…'
  const res = await api('action', { op: 'tool', name: t.name, args, sid: session })
  if (project !== id || !form.isConnected) return
  output = res
  try {
    output = JSON.stringify(JSON.parse(res), null, 2)
  } catch {}
  if (i === 21 && args.action === 'export' && args.format !== 'markdown')
    output = res.match(/\x60{3}json\n([\s\S]*)\n\x60{3}/)?.[1] || res
  if (i === 52) {
    const preview = JSON.parse(res)
    const { token, payload, ...report } = preview
    plan = token ? { action: args.action, execute: true, payload: JSON.stringify(payload), token } : null
    form.querySelector('[data-apply-plan]').hidden = !plan
    output = JSON.stringify({ ...report, payload }, null, 2)
  }
  result.textContent = output
  result.hidden = false
  alert.textContent = 'Результат · ' + t.name
  download.hidden = false
  result.scrollIntoView({ block: 'nearest' })
  found = null
  await sync()
}
function downloadResult() {
  let ext = 'txt'
  try {
    JSON.parse(output)
    ext = 'json'
  } catch {}
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }))
  a.download = 'memorix-' + Date.now() + '.' + ext
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
async function browse(table, offset = 0) {
  const project = id,
    result = await api('action', { op: 'browse', table, offset })
  if (project !== id) return
  const body = result.rows
    .map(
      (x, n) =>
        '<details><summary>' +
        esc(
          x.name ||
            x.title ||
            x.path ||
            x.description ||
            x.task ||
            x.summary?.slice(0, 70) ||
            x.id ||
            x.task_id ||
            x.asset_id ||
            '#' + (offset + n + 1),
        ) +
        '</summary>' +
        Object.entries(x)
          .map(([k, v]) => line(k, v))
          .join('') +
        '</details>',
    )
    .join('')
  const pager = (label, n) =>
    '<button data-browse="' + table + '" data-offset="' + n + '">' + label + '</button>'
  show(
    head(esc(counts[table] || table), closeBtn) +
      chip(table) +
      '<div class="actions">' +
      (offset ? pager('←', offset - 50) : '') +
      chip(
        (result.rows.length ? offset + 1 : 0) +
          '–' +
          (offset + result.rows.length) +
          ' / ' +
          data.counts[table],
        colors[2],
      ) +
      (result.next ? pager('→', offset + 50) : '') +
      '</div>' +
      (body || empty('Здесь пока нет данных')),
  )
  modal.scrollTop = 0
}
function graphView() {
  const slot = $('#map')
  if (!slot || !graph) return
  const nodes = graph.entities,
    edges = graph.relations
  const chosen = nodes.find((n) => n.name === focus) || nodes[0]
  if (!chosen) {
    slot.innerHTML = empty(
      mapMode === 'map'
        ? 'В Memory Map пока нет подходящих активных записей.'
        : 'Граф пуст. Создайте сущности и добавьте связь.',
    )
    return
  }
  focus = chosen.name
  const linked = edges.filter((e) => e.src === focus || e.dst === focus)
  const neighbors = [...new Set(linked.map((e) => (e.src === focus ? e.dst : e.src)))]
  const ordered = [
    chosen,
    ...neighbors.map((k) => nodes.find((n) => n.name === k)).filter(Boolean),
    ...nodes.filter((n) => !neighbors.includes(n.name) && n.name !== focus),
  ].slice(0, 13)
  const positions = ordered.map((n, i) => {
    const angle = (2 * Math.PI * (i - 1)) / Math.max(1, ordered.length - 1) - Math.PI / 2
    return { x: i ? 340 + 242 * Math.cos(angle) : 340, y: i ? 220 + 161 * Math.sin(angle) : 220, n }
  })
  const lines = edges
    .map((e) => {
      const a = positions.find((p) => p.n.name === e.src),
        b = positions.find((p) => p.n.name === e.dst)
      if (!a || !b) return ''
      const active = e.src === focus || e.dst === focus
      return (
        '<path d="M' +
        a.x +
        ' ' +
        a.y +
        'L' +
        b.x +
        ' ' +
        b.y +
        '" stroke="' +
        (active ? colors[0] : colors[5]) +
        '" stroke-width="1.6" opacity="' +
        (active ? 0.68 : 0.22) +
        '"/>'
      )
    })
    .join('')
  const circles = positions
    .map(({ x, y, n }, i) => {
      const color = i === 0 ? colors[0] : neighbors.includes(n.name) ? colors[1] : colors[2]
      const idx = nodes.indexOf(n),
        r = i ? 15 : 26
      return (
        '<g tabindex="0" role="button" data-node="' +
        idx +
        '" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><title>' +
        esc(n.name) +
        '</title><circle r="' +
        (r + 10) +
        '" fill="' +
        color +
        '" opacity=".08"/><circle r="' +
        r +
        '" fill="#18202a" stroke="' +
        color +
        '" stroke-width="2"/><circle r="' +
        (i ? 5 : 9) +
        '" fill="' +
        color +
        '"/><text y="' +
        (r + 22) +
        '" text-anchor="middle">' +
        esc((n.label || n.name).length > 16 ? (n.label || n.name).slice(0, 15) + '…' : n.label || n.name) +
        '</text></g>'
      )
    })
    .join('')
  const list = nodes
    .map(
      (n, i) =>
        '<option value="' +
        i +
        '" ' +
        (n === chosen ? 'selected' : '') +
        '>' +
        esc(n.label || n.name) +
        '</option>',
    )
    .join('')
  let facts = []
  try {
    facts = JSON.parse(chosen.observations)
  } catch {}
  slot.innerHTML =
    '<div class="grid">' +
    box(
      'Связи',
      '<svg class="net" viewBox="0 0 680 440">' + lines + circles + '</svg>',
      chip(positions.length + ' / ' + nodes.length + ' узлов'),
    ) +
    pad(
      'Инспектор',
      '<select id="node" aria-label="Узел">' +
        list +
        '</select><br><br>' +
        chip(chosen.entityType || 'entity', colors[1]) +
        '<h2>' +
        esc(chosen.label || focus) +
        '</h2>' +
        linked.map((e) => line(e.kind, e.src === focus ? '→ ' + e.dst : '← ' + e.src)).join('') +
        facts.map((f) => '<p>' + esc(f) + '</p>').join('') +
        (mapMode === 'map'
          ? chosen.refs
              .filter((r) => /^obs:\d+$/.test(r.id))
              .map(
                (r) =>
                  '<button data-record="' +
                  Number(r.id.slice(4)) +
                  '">Запись #' +
                  Number(r.id.slice(4)) +
                  '</button>',
              )
              .join('')
          : shortcuts([24, 30])),
    ) +
    '</div>'
  $('#node').onchange = (e) => {
    focus = nodes[+e.target.value].name
    graphView()
  }
  const choose = (e) => {
    const n = e.target.closest('[data-node]')
    if (n) {
      focus = nodes[+n.dataset.node].name
      graphView()
    }
  }
  slot.onclick = choose
  slot.onkeydown = (e) => {
    if (e.key === 'Enter') choose(e)
  }
}
async function loadGraph(seq) {
  try {
    let res
    if (mapMode === 'map') {
      const raw = JSON.parse(await api('action', { op: 'tool', name: 'pulse_map', sid: session, args: {} }))
      res = {
        entities: raw.nodes.map((n) => ({
          name: n.id,
          label: n.label,
          refs: n.refs,
          entityType: n.nodeType,
          observations: JSON.stringify([n.summary, n.sectionId, ...n.refs.map((r) => r.id)]),
        })),
        relations: raw.edges.map((e) => ({ src: e.source, dst: e.target, kind: e.edgeType })),
      }
    } else res = await api('action', { op: 'graph' })
    if (viewId !== seq || page !== 'graph') return
    graph = res
    graphView()
  } catch (e) {
    if (!signal.aborted && viewId === seq && $('#map')) $('#map').textContent = e.message
  }
}
function editRow(x, current = x) {
  $('#new').click()
  editing = { id: current.id, revision: current.revision || 1 }
  $('#modal h2').textContent = 'Изменить запись #' + current.id
  for (const k of ['type', 'title', 'entityName', 'narrative', 'facts'])
    $('#save').elements.namedItem(k).value = k === 'facts' ? (x.facts || []).join('\n') : x[k]
}
async function history(idNum) {
  const project = id,
    rows = await api('action', { op: 'history', id: idNum })
  if (project !== id) return
  revRows = rows
  show(
    head('История #' + idNum, closeBtn) +
      rows
        .map(
          (r, i) =>
            '<div class="ver">' +
            chip('v' + (r.revisionCount || 1)) +
            ' · ' +
            date(r.updatedAt || r.createdAt) +
            '<h2>' +
            esc(r.title) +
            '</h2><p>' +
            esc(r.narrative) +
            '</p>' +
            (i ? '<button data-restore="' + i + '">Восстановить как новую ревизию</button>' : '') +
            '</div>',
        )
        .join(''),
  )
}
function preferences() {
  const cfg = data.cfg,
    lock = cfg.fixed ? ' readonly' : ''
  const numeric = (k, title, min, max, step) =>
    '<label>' +
    title +
    '<input required name="' +
    k +
    '" type="number" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    cfg[k] +
    '"></label>'
  show(
    head('Параметры проекта', closeBtn) +
      '<form id="prefs"><label>Embedding API · базовый URL<input name="baseUrl" type="url" placeholder="http://127.0.0.1:8081/v1" value="' +
      esc(cfg.endpoint) +
      '"' +
      lock +
      '></label><label>Embedding model<input name="model" value="' +
      esc(cfg.model) +
      '"' +
      lock +
      '></label><small>' +
      (cfg.fixed
        ? 'Адрес и модель заданы переменными окружения DSH.'
        : 'Оставьте оба поля пустыми для лексического поиска. Ключ профиля доступен только исходному адресу.') +
      '</small>' +
      numeric('floor', 'Минимальный cosine', 0, 1, 0.01) +
      numeric('topK', 'Максимум записей', 1, 15, 1) +
      numeric('maxChars', 'Лимит контекста в символах', 300, 10000, 1) +
      '<div class="actions"><button class="primary">Сохранить</button><button type="button" data-reset="yes">Сбросить к профилю</button></div><p role="alert"></p></form>',
  )
}
async function savePrefs(form) {
  const item = Object.fromEntries(new FormData(form))
  for (const k of ['floor', 'topK', 'maxChars']) item[k] = Number(item[k])
  if (
    item.baseUrl &&
    item.baseUrl !== data.cfg.endpoint &&
    !confirm('Отправлять текст записей и запросов на ' + item.baseUrl + ' для индексации проекта?')
  )
    return
  await api('action', { op: 'preferences', item })
  modal.close()
  await sync()
  note('Настройки проекта сохранены')
}
const sets = [
  ['evidence_cards', 'memory_feedback_events', 'long_term_memories'],
  ['graph_entities', 'graph_relations'],
  ['code_files', 'code_symbols', 'code_edges', 'code_state_snapshots'],
  [
    'knowledge_claims',
    'knowledge_pages',
    'knowledge_proposals',
    'knowledge_workflows',
    'knowledge_workflow_runs',
    'mini_skills',
  ],
  ['sessions', 'compaction_checkpoints', 'task_continuity_events'],
  ['team_agents', 'team_tasks', 'team_messages', 'team_locks', 'team_roles'],
  ['media_assets', 'media_derivations', 'media_jobs'],
  ['maintenance_jobs', 'memory_outcome_signals'],
]
function domains() {
  return (
    '<div class="datasets">' +
    sets[category]
      .map(
        (table) =>
          '<button data-browse="' +
          table +
          '"><b>' +
          esc(data.counts[table] ?? '—') +
          '</b>' +
          esc(counts[table] || table) +
          '<span>↗</span></button>',
      )
      .join('') +
    '</div>'
  )
}
const presets = [
  [52, 'cleanup', 'План очистки'],
  [52, 'deduplicate', 'План дедупликации'],
  [52, 'consolidate', 'План объединения'],
  [52, 'retention', 'План архивации'],
  [12, 'workspace_init', 'Создать базу знаний'],
  [12, 'claim_list', 'Проверить факты'],
  [12, 'compile', 'Собрать страницы'],
  [12, 'workflow_list', 'Процессы'],
  [40, 'join', 'Войти в команду'],
  [42, 'create', 'Создать задачу'],
  [42, 'claim', 'Взять задачу'],
  [42, 'complete', 'Завершить задачу'],
  [43, 'send', 'Написать'],
  [46, 'import', 'Добавить файл'],
  [46, 'attach', 'Связать с памятью'],
  [46, 'derive-pdf', 'Извлечь PDF'],
  [48, 'impact', 'Влияние изменений'],
  [48, 'diff', 'Сравнить снимки'],
  [21, 'export', 'Экспорт JSON'],
  [21, 'import', 'Импорт JSON'],
  [20, 'preview', 'План объединения'],
  [39, 'start', 'Начать задачу'],
  [39, 'record', 'Добавить событие'],
]
function quickActions(indices) {
  return (
    '<div class="actions">' +
    presets
      .filter(([i]) => indices.includes(i))
      .map(
        ([i, mode, text]) => '<button data-tool="' + i + '" data-mode="' + mode + '">' + text + '</button>',
      )
      .join('') +
    '</div>'
  )
}
