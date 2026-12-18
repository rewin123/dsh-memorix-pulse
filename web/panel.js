const PANEL = 'memorix-pulse'
function PulseIcon({ size, active }) {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: active ? '#27b990' : 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      'aria-hidden': true,
    },
    React.createElement('path', { d: 'M3 9v6M7.5 5v14M12 2v20M16.5 7v10M21 9v6' }),
  )
}
function apply(ctx) {
  const connection = ctx.connection
  let requested = ''
  const back = () => ctx.layout.selectPanel(null)
  function Panel({ usePanelInfo }) {
    const ref = React.useRef(null)
    const active = usePanelInfo ? usePanelInfo((x) => x.activePanelId === PANEL) : true
    React.useLayoutEffect(() => {
      const node = ref.current
      if (!active || !node) return
      const shadow = node.shadowRoot || node.attachShadow({ mode: 'open' })
      shadow.innerHTML = template
      const rows = ctx.sessions.list.getSnapshot().byId || {}
      const sid = Object.values(rows).find((x) => x.retainedBy?.mainView > 0)?.id
      const unmount = mount(shadow, connection, back, sid, requested)
      requested = ''
      return () => {
        unmount()
        shadow.replaceChildren()
      }
    }, [active])
    return React.createElement('div', {
      ref,
      'data-memorix': 'pulse',
      style: {
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        flex: '1 1 auto',
        overflow: 'hidden',
      },
    })
  }
  ctx.slots.inject('main', () =>
    ctx.slots.inject('sidebar.panellist', function* () {
      yield ctx.slots.register({ name: 'main', key: PANEL, inject: () => ({}) }, Panel)
      yield ctx.slots.register(
        { name: 'sidebar.panellist', id: PANEL, label: 'Memory system', order: -20 },
        PulseIcon,
      )
    }),
  )
  ctx.inject(['commandUi'], (scope) => {
    scope.on('command/executed', (_, name, result) => {
      if (name !== 'pulse' || result.kind !== 'success') return
      const id = /^Memory system · ([0-9a-f]{20})$/.exec(result.text || '')?.[1]
      if (id) {
        requested = id
        ctx.layout.selectPanel(PANEL)
      }
    })
  })
}
