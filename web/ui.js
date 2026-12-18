function mount(root, connection, back, session, initial) {
  const $ = (s) => root.querySelector(s),
    esc = (s) =>
      String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
      )
  const controller = new AbortController()
  const { signal } = controller
  let revision = -1
  $('#back').onclick = back
  let data,
    id = initial,
    page = 'home',
    found,
    refresh,
    timer,
    seq = 0,
    paused = false,
    take = 60
  const paths = {
    graph:
      'M7 7l10 10M7 7l11-1M6 8l-1 10M5 5a2 2 0 1 0 .1 0M18 4a2 2 0 1 0 .1 0M18 16a2 2 0 1 0 .1 0M5 16a2 2 0 1 0 .1 0',
    tools: 'M4 5h16M4 12h16M4 19h16M9 3v4m6 3v4m-8 3v4',
    home: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    book: 'M4 4v16m5-16v16m5-16 5 16',
    stack: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    live: 'M2 12h5l3-9 4 18 3-9h5',
    session: 'M21 11a9 9 0 0 1-12 9l-6 1 1-6A9 9 0 1 1 21 11ZM8 10h8m-8 4h4',
    settings: 'M4 7h5m4 0h7M4 17h9m4 0h3M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    folder: 'M3 5h7l2 3h9v12H3z',
    refresh: 'M20 11a8 8 0 1 0-2 7M20 4v7h-7',
    bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
    time: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
    diamond: 'M4 9l4-5h8l4 5-8 11zM4 9h16M9 9l3 11 3-11',
    warn: 'M12 3 2 20h20zM12 9v4m0 3v.1',
    code: 'm8 6-6 6 6 6m8-12 6 6-6 6',
    check: 'm4 13 5 5L20 6',
  }
  function icon(k) {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      paths[k] +
      '"/></svg>'
    )
  }
  const pages = {
    home: 'Обзор',
    book: 'Память',
    graph: 'Граф',
    tools: 'Инструменты',
    live: 'Live hooks',
    session: 'Сессии',
    stack: 'Индексы',
    settings: 'Настройки',
  }
  const colors = ['#65dfba', '#ab98ff', '#7db9ff', '#ffb87f', '#eb90c8', '#9ca9bc']
  const labels = {
    decision: 'Решение',
    gotcha: 'Нюанс',
    'problem-solution': 'Исправление',
    discovery: 'Наблюдение',
    'how-it-works': 'Механизм',
    'what-changed': 'Изменение',
    'trade-off': 'Компромисс',
    'why-it-exists': 'Причина',
    reasoning: 'Анализ',
    probe: 'Проверка',
    'session-request': 'Запрос',
  }
  const counts = {
    compaction_checkpoints: 'Контрольные точки',
    team_agents: 'Агенты',
    team_messages: 'Сообщения',
    team_locks: 'Блокировки',
    team_roles: 'Роли',
    media_jobs: 'Обработка медиа',
    media_derivations: 'Производные медиа',
    memory_feedback_events: 'Обратная связь',
    evidence_cards: 'Источники',
    task_continuity_events: 'История задач',
    observation_code_refs: 'Ссылки на код',
    knowledge_pages: 'Страницы знаний',
    knowledge_workflows: 'Процессы',
    knowledge_proposals: 'Предложения',
    knowledge_workflow_runs: 'Запуски процессов',
    code_state_snapshots: 'Снимки кода',
    sessions: 'Сессии SDK',
    mini_skills: 'Мини-навыки',
    graph_entities: 'Сущности',
    graph_relations: 'Связи',
    code_files: 'Файлы',
    code_symbols: 'Символы',
    code_edges: 'Рёбра графа',
    knowledge_claims: 'Утверждения',
    long_term_memories: 'Долгосрочные записи',
    maintenance_jobs: 'Задания обслуживания',
    team_tasks: 'Задачи команды',
    media_assets: 'Медиа',
    memory_outcome_signals: 'Сигналы результата',
  }
  const date = (x) =>
    x
      ? new Date(x).toLocaleString('ru-RU', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—'
  const clock = (x) => new Date(x).toLocaleTimeString('ru-RU')
  const dot = (c) => '<i class="dot" style="color:' + c + '"></i>'
  const chip = (s, c = colors[0]) => '<span class="chip" style="--accent:' + c + '">' + esc(s) + '</span>'
  const tile = (k, c) => '<span class="tile" style="color:' + c + '">' + icon(k) + '</span>'
  const empty = (s) => '<div class="empty">' + s + '</div>'
  const line = (k, v) =>
    '<div class="line"><span class="muted">' + esc(k) + '</span><code>' + esc(v ?? '—') + '</code></div>'
  const head = (s, extra = '') => '<div class="head"><h2>' + s + '</h2>' + extra + '</div>'
  const go = (s, p) => '<button class="link" data-page="' + p + '">' + s + ' ↗</button>'
  const metric = (k, i, label, num, sub) =>
    '<div class="card metric"><div class="row">' +
    tile(k, colors[i]) +
    label +
    '</div><div class="num">' +
    num +
    '</div><small>' +
    esc(sub) +
    '</small></div>'
  const box = (s, body, extra = '') => '<section class="card">' + head(s, extra) + body + '</section>'
  const pad = (s, body) => '<section class="card pad">' + head(s) + body + '</section>'
  const modal = $('dialog')
  $('nav').innerHTML = Object.entries(pages)
    .map(([k, s]) => '<button data-page="' + k + '">' + icon(k) + s + '</button>')
    .join('')
  $('#folder').innerHTML = icon('folder')
  $('#refresh').innerHTML = icon('refresh')
  // FEATURES
  function note(s) {
    const el = $('#toast')
    el.textContent = s
    el.hidden = false
    clearTimeout(timer)
    timer = setTimeout(() => (el.hidden = true), 3200)
  }
  async function rpc(method, params) {
    const reply = await connection.rpc.call('/memorix-pulse', method, params, signal)
    signal.throwIfAborted()
    if (!reply.ok) throw Error(reply.error.message || 'Нет связи с DSH')
    return reply.value
  }
  async function api(method, body) {
    const params = { id }
    if (body) params.body = body
    if (!id && session) params.sid = session
    return rpc(method, params)
  }
  async function sync() {
    const n = ++seq
    try {
      const x = await api('state')
      if (signal.aborted || n !== seq) return
      revision = x.revision
      $('#error').hidden = true
      if (id && !x.id) {
        modal.close()
        paused = false
        data = null
        id = ''
        found = null
        return sync()
      }
      id = x.id || ''
      data = x.data
      const opts = x.projects
        .map(
          (p) =>
            '<option title="' +
            esc(p.root) +
            '" value="' +
            p.id +
            '">' +
            esc(p.name) +
            ' · ' +
            p.id.slice(0, 5) +
            '</option>',
        )
        .join('')
      if ($('#project').innerHTML !== opts || !id)
        $('#project').innerHTML = (id ? '' : '<option value="">Выбрать проект</option>') + opts
      $('#project').value = id
      render()
    } catch (e) {
      if (signal.aborted || n !== seq) return
      if (!data) render()
      $('#error').hidden = false
      $('#error').textContent = e.message
    }
  }
  async function live() {
    await sync()
    while (!signal.aborted) {
      try {
        if (revision === -1) throw Error()
        $('#live').textContent = 'В эфире'
        $('#live').className = 'up'
        const seen = revision
        const changed = await rpc('wait', { since: seen })
        if (changed !== seen) await delay(130)
        if (!signal.aborted) await sync()
      } catch {
        if (signal.aborted) return
        $('#live').className = ''
        $('#live').textContent = 'Нет связи'
        await delay(2400)
        if (!signal.aborted) await sync()
      }
    }
  }
  let wake
  function delay(ms) {
    return new Promise((resolve) => {
      wake = resolve
      refresh = setTimeout(resolve, ms)
    })
  }
  function record(x) {
    const i = Object.keys(labels).indexOf(x.type)
    return (
      '<button class="rec" data-record="' +
      x.id +
      '">' +
      tile(
        ['diamond', 'warn', 'code', 'bolt', 'stack', 'check'][i % 6] || 'book',
        colors[i % 6] || colors[0],
      ) +
      '<div class="body"><strong>' +
      esc(x.title) +
      '</strong><small>#' +
      x.id +
      ' · ' +
      esc(x.entityName) +
      ' · ' +
      esc(labels[x.type] || x.type) +
      '</small></div>' +
      (x.cos != null
        ? chip(x.cos.toFixed(3), colors[1])
        : x.status !== 'active'
          ? chip(x.status, colors[5])
          : '') +
      '<time>' +
      date(x.createdAt) +
      '</time></button>'
    )
  }
  function event(x) {
    const c =
      x.level === 'error'
        ? '#ff9689'
        : x.level === 'warn'
          ? colors[3]
          : /distill|formation|assistant/.test(x.stage)
            ? colors[1]
            : x.stage === 'embedding'
              ? colors[2]
              : colors[0]
    return (
      '<div class="event">' +
      dot(c) +
      '<div class="body"><strong>' +
      esc(x.stage) +
      '</strong><small title="' +
      esc(x.detail) +
      '">' +
      esc(x.detail) +
      (x.sid ? ' · ' + esc(x.sid.slice(-6)) : '') +
      '</small></div>' +
      (page === 'live' && x.ids?.length
        ? '<button data-trace="' + x.ids.join(',') + '">Записи</button>'
        : '') +
      (x.ms != null ? chip(x.ms + ' мс', c) : '') +
      '<time>' +
      clock(x.at) +
      '</time></div>'
    )
  }
  function chart(events, compact) {
    const bin = compact ? 2000 : 60000
    const now = Math.floor(Date.now() / bin) * bin
    const a = Array(30).fill(0),
      b = a.slice()
    for (const x of events) {
      const j = 29 - Math.ceil((now - x.at) / bin)
      if (j >= 0 && j < 30) {
        if (x.stage === 'search') a[j]++
        if (x.stage === 'store') b[j]++
      }
    }
    const max = Math.max(2, ...a, ...b)
    let s = '<div class="chart"><svg viewBox="0 0 600 170" preserveAspectRatio="none">'
    for (let i = 0; i < 5; i++)
      s += '<path stroke="#2b303d" stroke-dasharray="4 5" d="M0 ' + (10 + i * 37) + 'h600"/>'
    for (const [i, arr] of [a, b].entries()) {
      const pts = arr.map((v, j) => [5 + (j * 590) / 29, 158 - (v / max) * 143])
      const path =
        'M' +
        pts[0] +
        pts
          .slice(1)
          .map(
            ([x, y], j) => ' C' + (x - 11) + ',' + pts[j][1] + ' ' + (x - 10) + ',' + y + ' ' + x + ',' + y,
          )
          .join('')
      s +=
        '<defs><linearGradient id="gr' +
        i +
        '" x2="0" y2="1"><stop stop-color="' +
        colors[i] +
        '" stop-opacity=".23"/><stop offset="1" stop-color="' +
        colors[i] +
        '" stop-opacity="0"/></linearGradient></defs><path fill="url(#gr' +
        i +
        ')" d="' +
        path +
        ' L600,162 L0,162 Z"/><path fill="none" stroke="' +
        colors[i] +
        '" stroke-width="2.4" vector-effect="non-scaling-stroke" d="' +
        path +
        '"/>'
      pts.forEach(([x, y], j) => {
        if (arr[j])
          s +=
            '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="3.5" fill="' +
            colors[i] +
            '"><title>' +
            clock(now - (29 - j) * bin).slice(0, compact ? 8 : 5) +
            ' · ' +
            arr[j] +
            '</title></circle>'
      })
    }
    return (
      s +
      '</svg></div><div class="axis">' +
      [29, 22, 15, 7, 0]
        .map((m) => '<span>' + clock(now - m * bin).slice(compact ? 3 : 0, compact ? 8 : 5) + '</span>')
        .join('') +
      '</div>'
    )
  }
  function donut(rows) {
    let parts = [],
      html = '',
      n = 0
    const entries = Object.entries(
      rows.reduce((v, x) => {
        v[x.type] = (v[x.type] || 0) + 1
        return v
      }, Object.create(null)),
    ).sort((a, b) => b[1] - a[1])
    if (entries.length > 5)
      entries.splice(4, entries.length - 4, ['Прочее', entries.slice(4).reduce((s, x) => s + x[1], 0)])
    entries.forEach(([type, count], i) => {
      const a = (n / rows.length) * 360
      n += count
      parts.push(
        colors[i] + ' ' + a + 'deg ' + ((n / rows.length) * 360 - 0.5) + 'deg',
        '#14171f 0 ' + (n / rows.length) * 360 + 'deg',
      )
      html +=
        '<div class="line"><span>' +
        dot(colors[i]) +
        esc(labels[type] || type) +
        '</span><b>' +
        count +
        '</b></div>'
    })
    return (
      '<div class="ring"><div class="donut" style="background:' +
      (n ? 'conic-gradient(' + parts.join(',') + ')' : '#303542') +
      '"><div class="hole"><b>' +
      n +
      '</b><small>активных</small></div></div><div>' +
      (html || 'Нет записей') +
      '</div></div>'
    )
  }
  function render() {
    root.querySelectorAll('nav button').forEach((x) => x.classList.toggle('on', x.dataset.page === page))
    $('#title').textContent = page === 'home' ? 'Обзор памяти' : pages[page]
    $('#kicker').textContent = data?.projectId || 'MEMORIX / PULSE'
    $('#controls').hidden = page !== 'book' || !data
    $('#new').disabled = !data
    const v = $('#view')
    if (!data) {
      v.innerHTML =
        '<div class="card">' +
        empty(
          '<strong>Выбери Git-проект</strong>Открой рабочую папку с Git в DSH или выбери её в списке проектов вверху.',
        ) +
        '</div>'
      return
    }
    const { rows, events, stats, runs, cfg, flags, counts: cc } = data,
      active = rows.filter((x) => x.active),
      indexed = active.filter((x) => x.indexed).length
    const p95 = stats.latencies.slice().sort((a, b) => a - b)[Math.ceil(stats.latencies.length * 0.95) - 1]
    const compact = events.length > 0 && Date.now() - events.at(-1).at < 60000
    const current = runs.find((x) => x.sid === session) || runs[0]
    const serial = ++viewId
    let html = ''
    if (page === 'tools') html = toolbox()
    if (page === 'graph') {
      html =
        '<div class="actions"><button data-map="map" class="' +
        (mapMode === 'map' ? 'primary' : '') +
        '">Memory Map</button><button data-map="entities" class="' +
        (mapMode === 'entities' ? 'primary' : '') +
        '">Граф сущностей</button></div>' +
        (mapMode === 'entities'
          ? shortcuts([22, 23, 29, 28])
          : '<p class="muted">Связи по источникам, общим сущностям и навыкам. Выберите узел для перехода к записи.</p>') +
        '<div id="map">' +
        empty('Читаю граф…') +
        '</div>'
      queueMicrotask(() => loadGraph(serial))
    }
    if (page === 'home') {
      html =
        '<div class="metrics">' +
        metric('stack', 0, 'Записи', rows.length, active.length + ' активных') +
        metric('bolt', 1, 'Поиск', stats.queries, stats.injected + ' записей в контексте') +
        metric(
          'diamond',
          2,
          'Векторы',
          indexed + ' <small>/ ' + active.length + '</small>',
          cfg.model || 'Только текст',
        ) +
        metric(
          'time',
          3,
          'Задержка p95',
          p95 == null ? '—' : p95 + ' <small>мс</small>',
          stats.errors + ' ошибок за запуск',
        ) +
        '</div>'
      html +=
        '<div class="grid">' +
        box(
          compact ? 'Активность · 60 с' : 'Активность · 30 мин',
          chart(events, compact),
          '<div class="legend"><span>' +
            dot(colors[0]) +
            'Поиск</span><span>' +
            dot(colors[1]) +
            'Запись</span></div>',
        ) +
        box('Состав памяти', donut(active)) +
        '</div>'
      html +=
        '<div class="grid">' +
        box(
          'Последние записи',
          rows.slice(0, 5).map(record).join('') || empty('Память пока пуста'),
          go('Все записи', 'book'),
        ) +
        box(
          'Live hooks',
          events.slice(0, 5).map(event).join('') || empty('Жду события'),
          go('Журнал', 'live'),
        ) +
        '</div>'
    }
    if (page === 'book') {
      const f = $('#filter').value
      const xs = (found?.rows || rows).filter(
        (x) =>
          f === 'all' ||
          (f === 'indexed'
            ? rows.find((r) => r.id === x.id)?.indexed
            : f === 'git'
              ? x.source === 'git'
              : x.status === f),
      )
      html = box(
        (found ? 'Результаты' : 'Все записи') + ' · ' + xs.length,
        xs.slice(0, take).map(record).join('') || empty('Записей не найдено'),
        chip(found?.mode || 'Memorix SDK'),
      )
      if (take < xs.length) html += '<button data-act="more">Ещё 60</button>'
    }
    if (page === 'live') {
      if (paused && $('#pause')) return
      html = box(
        'События · ' + events.length + ' / 300',
        events.map(event).join('') || empty('Нет событий'),
        '<button id="pause" data-act="pause">' + (paused ? 'Продолжить' : 'Пауза') + '</button>',
      )
    }
    if (page === 'session') {
      html = box(
        'DeepSeek Harness · ' + runs.length,
        runs
          .map(
            (x) =>
              '<div class="card pad">' +
              line('ID', x.sid) +
              line('Маршрут', x.provider + ' / ' + x.model) +
              line('Ходы · в контексте · записано', [x.turns, x.used, x.saved].join('  /  ')) +
              line('Последний ход', date(x.at)) +
              '</div>',
          )
          .join('') || empty('Нет активных сессий DSH'),
      )
      html +=
        '<br>' +
        pad(
          'Сессии Memorix · ' + cc.sessions,
          data.sessions
            .map(
              (x) =>
                line(x.id, x.status + ' · ' + date(x.startedAt)) +
                (x.summary ? '<p>' + esc(x.summary) + '</p>' : ''),
            )
            .join('') || empty('В этом проекте нет отдельных сессий SDK'),
        )
    }
    if (page === 'stack') {
      html =
        '<div class="pair">' +
        pad(
          'Векторный индекс',
          line('Модель', cfg.model || 'Отключена') +
            line('Размерность', data.dim || '—') +
            line('Покрытие', indexed + ' / ' + active.length) +
            '<div class="bar"><i style="width:' +
            (100 * indexed) / Math.max(1, active.length) +
            '%"></i></div>' +
            line('Состояние', data.indexing ? 'Индексация' : data.lastError || 'Ожидание') +
            (cfg.model
              ? '<div class="row"><button data-act="probe">Проверить</button><button data-act="rebuild">Перестроить</button></div>'
              : ''),
        ) +
        pad(
          'Хранилище',
          line('Проект', data.root) +
            line('Каталог данных', data.dir) +
            line('Основной файл SQLite', (data.dbSize / 1048576).toFixed(2) + ' MiB') +
            line('Режим', cfg.shared ? 'Общая БД' : 'Отдельная БД'),
        ) +
        '</div>'
      html += pad(
        'Состояние Memorix',
        Object.entries(cc)
          .map(
            ([k, x]) =>
              '<button class="dbrow" data-browse="' +
              k +
              '">' +
              esc(counts[k] || k) +
              '<span>' +
              esc(x ?? '—') +
              ' ↗</span></button>',
          )
          .join(''),
      )
    }
    if (page === 'settings') {
      html =
        '<div class="pair">' +
        pad(
          'Автоматизация',
          ['recall', 'capture']
            .map(
              (k) =>
                '<div class="line">' +
                (k === 'recall' ? 'Поиск перед ходом' : 'Запись после ответа') +
                '<button class="switch ' +
                (flags[k] ? 'yes' : '') +
                '" data-switch="' +
                k +
                '">' +
                (flags[k] ? 'Вкл' : 'Выкл') +
                '</button></div>',
            )
            .join('') +
            '<p class="muted">Переключатели действуют до перезапуска профиля или выгрузки проекта.</p>' +
            line('Максимум записей', cfg.topK) +
            line('Лимит символов', cfg.maxChars) +
            line('Ожидание поиска', cfg.timeoutMs + ' мс'),
        ) +
        pad(
          current?.sid === session ? 'Модель текущей сессии' : 'Последняя модель проекта',
          line('Провайдер', current?.provider) +
            line('Модель', current?.model) +
            line('Разрешены', cfg.allow.join(', ') || 'Все маршруты DSH') +
            line('Таймаут', cfg.llmTimeoutMs + ' мс') +
            '<p class="muted">Авторизация остаётся в DSH. При смене модели плагин берёт маршрут нового хода.</p>',
        ) +
        '</div>' +
        pad(
          'Embeddings',
          line('API', cfg.endpoint || 'Отключён') +
            line('Модель', cfg.model) +
            line('Порог cosine', cfg.floor) +
            line('Bearer', cfg.auth ? 'Есть ключ' : 'Без ключа') +
            line('Источник', cfg.override ? 'Настройки проекта' : 'Профиль DSH') +
            '<div class="actions"><button data-prefs="yes">Настроить</button><button data-act="probe">Проверить</button></div>',
        )
    }
    if (page === 'session') html = shortcuts([37, 38, 39, 40, 42, 43, 45]) + html
    if (page === 'stack') html = shortcuts([48, 49, 14, 52, 16, 17, 20, 21]) + html
    if (page === 'book') html = shortcuts([0, 13, 6, 7, 12, 19, 46, 53]) + html
    v.innerHTML = html
  }
  function navigate(p) {
    page = p
    paused = false
    take = 60
    render()
    $('#pulse').scrollTo(0, 0)
  }
  function show(body) {
    $('#modal').innerHTML = body
    modal.showModal()
  }
  function detail(x) {
    if (!x) return
    show(
      head('Запись #' + x.id, '<button data-act="close">Закрыть</button>') +
        chip(labels[x.type] || x.type) +
        '<h2 style="margin-top:15px">' +
        esc(x.title) +
        '</h2><p>' +
        esc(x.narrative) +
        '</p><ul>' +
        (x.facts || []).map((s) => '<li>' + esc(s) + '</li>').join('') +
        '</ul>' +
        line('Объект', x.entityName) +
        line('Файлы', x.files?.join(', ') || '—') +
        line('Понятия', x.concepts?.join(', ') || '—') +
        line('Создана', date(x.createdAt)) +
        line('Статус', x.status) +
        line('Ревизия', x.revision) +
        line('Вектор', x.indexed ? 'Есть' : 'Нет') +
        line('Источник', x.source) +
        line('Сессия', x.sessionId) +
        (x.supersededBy ? line('Заменено записью', '#' + x.supersededBy) : '') +
        '<div class="actions"><button data-edit="' +
        x.id +
        '">Изменить</button><button data-history="' +
        x.id +
        '">История</button><button data-archive="' +
        x.id +
        '">В архив</button><button data-replace="' +
        x.id +
        '">Заменить</button></div><div class="actions"><button data-tool="4" data-for="' +
        x.id +
        '">Хронология</button><button data-tool="7" data-for="' +
        x.id +
        '">Обратная связь</button><button data-tool="19" data-for="' +
        x.id +
        '">Мини-навык</button></div>' +
        (['active', 'resolved', 'archived'].includes(x.status)
          ? '<br><button data-resolve="' +
            x.id +
            '">' +
            (x.status === 'active' ? 'Отметить решённой' : 'Вернуть в поиск') +
            '</button>'
          : ''),
    )
  }
  $('#new').onclick = () => {
    editing = null
    show(
      head('Новая запись', '<button data-act="close">Закрыть</button>') +
        '<form id="save"><label>Заголовок<input name="title" maxlength="160" required></label><label>Тип<select name="type">' +
        Object.entries(labels)
          .map(([k, s]) => '<option value="' + k + '">' + s + '</option>')
          .join('') +
        '</select></label><label>Объект<input name="entityName" placeholder="project" maxlength="80"></label><label>Содержание<textarea name="narrative" maxlength="3000" required></textarea></label><label>Факты · по одному на строку<textarea name="facts"></textarea></label><button class="primary">Сохранить</button><p role="alert"></p></form>',
    )
  }
  const submit = async (e) => {
    e.preventDefault()
    const btn = e.target.querySelector('button')
    btn.disabled = true
    try {
      if (e.target.id === 'prefs') return await savePrefs(e.target)
      if (e.target.id === 'invoke') return await executeForm(e.target)
      if (e.target.id === 'save') {
        const item = Object.fromEntries(new FormData(e.target))
        item.facts = item.facts.split('\n')
        await api('action', { op: editing ? 'edit' : 'store', item, ...editing })
        modal.close()
        found = null
        note('Запись сохранена')
        $('#input').value = ''
        $('#filter').value = 'all'
        await sync()
      } else {
        const q = $('#input').value.trim(),
          project = id
        const res = q
          ? await api('action', {
              op: 'search',
              q,
              status: $('#filter').value === 'git' ? 'all' : $('#filter').value,
            })
          : null
        if (project === id) {
          found = res
          render()
        }
      }
    } catch (e) {
      if (signal.aborted) return
      if (modal.open && $('#prefs p')) $('#prefs p').textContent = e.message
      else if (modal.open && $('#invoke p')) $('#invoke p').textContent = e.message
      else if (modal.open && $('#save p')) $('#save p').textContent = e.message
      else note(e.message)
    } finally {
      btn.disabled = false
    }
  }
  const click = async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const x = b.dataset
    if (x.page) return navigate(x.page)
    if (x.trace) {
      const checkpoints = x.trace.split(',').filter((k) => k.startsWith('pulse-'))
      const rows = x.trace
        .split(',')
        .map((n) => data.rows.find((r) => r.id === +n))
        .filter(Boolean)
      return show(
        head('Записи события', '<button data-act="close">Закрыть</button>') +
          (checkpoints
            .map(
              (k) =>
                '<button data-tool="38" data-checkpoint="' +
                esc(k) +
                '">Checkpoint · ' +
                esc(k.slice(-8)) +
                '</button>',
            )
            .join('') + rows.map(record).join('') || empty('Записи недоступны')),
      )
    }
    if (x.record) return detail(data.rows.find((r) => r.id === +x.record))
    if (x.act === 'close') return modal.close()
    if (x.act === 'more') {
      take += 60
      return render()
    }
    if (x.act === 'pause') {
      paused = !paused
      b.textContent = paused ? 'Продолжить' : 'Пауза'
      return render()
    }
    try {
      if (x.map) {
        mapMode = x.map
        focus = ''
        graph = null
        return render()
      }
      if (x.applyPlan && plan) {
        if (!confirm('Применить показанный план обслуживания?')) return
        b.disabled = true
        const args = plan
        plan = null
        try {
          output = JSON.stringify(
            JSON.parse(await api('action', { op: 'tool', name: 'pulse_maintenance', args, sid: session })),
            null,
            2,
          )
          $('#invoke pre').textContent = output
          $('#invoke p').textContent = 'План применён'
          found = null
          await sync()
        } catch (err) {
          if ($('#invoke p')) $('#invoke p').textContent = err.message
        } finally {
          b.disabled = false
          b.hidden = true
        }
        return
      }
      if (x.prefs) return preferences()
      if (x.reset) {
        if (!confirm('Вернуть настройки профиля DSH?')) return
        await api('action', { op: 'preferences', reset: true })
        modal.close()
        return await sync()
      }
      if (x.group !== undefined) {
        category = +x.group
        return render()
      }
      if (x.tool !== undefined) {
        const i = +x.tool,
          n = +x.for
        const preset = n
          ? i === 4
            ? { anchorId: n }
            : i === 7
              ? { candidateId: String(n), candidateKind: 'observation' }
              : { action: 'promote', observationIds: [n] }
          : {}
        if (x.mode) preset.action = x.mode
        if (x.checkpoint) Object.assign(preset, { action: 'show', id: x.checkpoint })
        if (page === 'graph' && focus) {
          if (i === 24) preset.observations = [{ entityName: focus, contents: [''] }]
          if (i === 30) preset.names = [focus]
          if (i === 23) preset.relations = [{ from: focus, to: '', relationType: '' }]
        }
        return toolForm(i, preset)
      }
      if (x.download) return downloadResult()
      if (x.browse) return await browse(x.browse, +x.offset || 0)
      if (x.edit) return editRow(data.rows.find((r) => r.id === +x.edit))
      if (x.history) return await history(+x.history)
      if (x.restore) {
        const old = revRows[+x.restore]
        return editRow(
          old,
          data.rows.find((r) => r.id === old.id),
        )
      }
      if (x.archive || x.replace) {
        const value = x.replace ? Number(prompt('ID активной записи, заменяющей эту')) : 0
        if (x.replace ? !value : !confirm('Перенести запись в архив?')) return
        await api('action', {
          op: x.replace ? 'replace' : 'resolve',
          status: 'archived',
          id: +(x.archive || x.replace),
          value,
        })
        modal.close()
        found = null
      } else if (x.switch) await api('action', { op: 'switch', key: x.switch, value: !data.flags[x.switch] })
      else if (x.resolve) {
        await api('action', {
          op: 'resolve',
          id: +x.resolve,
          status: data.rows.find((r) => r.id === +x.resolve).status === 'active' ? 'resolved' : 'active',
        })
        modal.close()
        found = null
        $('#input').value = ''
      } else if (x.act === 'probe') note('Подключено · ' + (await api('action', { op: 'probe' })) + 'd')
      else if (x.act === 'rebuild' && confirm('Пересчитать локальные векторы активных записей?')) {
        await api('action', { op: 'rebuild' })
        note('Перестроение запущено')
      } else return
      await sync()
    } catch (e) {
      if (signal.aborted) return
      modal.close()
      note(e.message)
    }
  }
  $('#project').onchange = (e) => {
    focus = ''
    graph = null
    viewId++
    id = e.target.value
    modal.close()
    data = null
    found = null
    paused = false
    $('#input').value = ''
    $('#filter').value = 'all'
    render()
    sync()
  }
  $('#searchLink').onclick = () => {
    navigate('book')
    $('#input').focus()
  }
  $('#filter').onchange = () => ($('#input').value.trim() ? $('#query').requestSubmit() : render())
  $('#clear').onclick = () => {
    $('#input').value = ''
    found = null
    $('#filter').value = 'all'
    render()
  }
  $('#refresh').onclick = sync
  const keydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !modal.open) {
      e.preventDefault()
      e.stopPropagation()
      $('#searchLink').click()
    }
  }
  root.addEventListener('submit', submit, { signal })
  root.addEventListener('click', click, { signal })
  root.host.ownerDocument.addEventListener('keydown', keydown, { capture: true, signal })
  live()
  return () => {
    controller.abort()
    clearTimeout(refresh)
    clearTimeout(timer)
    wake?.()
    modal.close()
  }
}
