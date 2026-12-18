window.__ModuleLoader__.load({id:"dsh-memorix-pulse",factory:require=>{
const React=require("react"),template="<style>* {\n  box-sizing: border-box;\n}\n:host {\n  display: block;\n  height: 100%;\n  width: 100%;\n  min-width: 0;\n  container-type: inline-size;\n  color-scheme: dark;\n  --bg: #0c0e14;\n  --card: #14171f;\n  --line: #272b36;\n  --text: #f1f2f7;\n  --sub: #949cb1;\n  --mint: #66e1bc;\n  --purple: #ad98ff;\n  --pink: #f1a2bc;\n  --blue: #87beff;\n  --red: #ff9689;\n  --mono: ui-monospace, 'Cascadia Mono', Consolas, monospace;\n}\n#pulse {\n  height: 100%;\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  scrollbar-color: #343b4f var(--bg);\n  margin: 0;\n  background: var(--bg);\n  color: var(--text);\n  font:\n    14px/1.5 Inter,\n    system-ui,\n    -apple-system,\n    'Segoe UI',\n    sans-serif;\n  letter-spacing: -0.15px;\n}\nbutton,\ninput,\nselect,\ntextarea {\n  font: inherit;\n  border: 1px solid #303540;\n  background: #1b1e28;\n  color: var(--text);\n  padding: 9px 14px;\n  border-radius: 10px;\n  min-width: 0;\n}\nbutton,\nselect {\n  cursor: pointer;\n}\nbutton {\n  transition: 0.16s;\n  display: inline-flex;\n  align-items: center;\n  gap: 9px;\n  justify-content: center;\n  font-weight: 550;\n  white-space: nowrap;\n}\nbutton:hover {\n  background: #262a39;\n  border-color: #494e62;\n}\nbutton:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\nbutton.primary {\n  background: var(--mint);\n  border-color: transparent;\n  color: #0e2522;\n}\nbutton.primary:hover {\n  background: #9af2d5;\n}\nbutton svg,\nnav svg,\n#folder svg {\n  height: 18px;\n  width: 18px;\n  flex-shrink: 0;\n}\nbutton.icon {\n  padding: 10px;\n}\nbutton.link {\n  padding: 4px;\n  border: 0;\n  color: var(--purple);\n  background: none;\n  font-size: 13px;\n}\nbutton.link:hover {\n  color: #d3c7ff;\n}\nbutton:focus-visible,\nselect:focus-visible,\ninput:focus-visible,\ntextarea:focus-visible {\n  outline: 2px solid var(--purple);\n}\n.brand {\n  height: 70px;\n  display: flex;\n  gap: 8px;\n  align-items: center;\n  font-size: 18px;\n  letter-spacing: -0.8px;\n  margin-left: 4px;\n}\n.brand svg,\nem,\n.mint {\n  color: var(--mint);\n}\nem {\n  font-style: normal;\n  font-weight: 460;\n}\nnav {\n  display: flex;\n  gap: 6px;\n  overflow-x: auto;\n  scrollbar-width: thin;\n  padding: 10px 3.3%;\n  background: #10121a;\n  border-bottom: 1px solid var(--line);\n}\nnav button {\n  background: none;\n  color: #b4bbce;\n  flex: none;\n  border-color: transparent;\n  font-size: 13px;\n  gap: 8px;\n  padding: 8px 12px;\n}\nnav button.on {\n  background: #19302e;\n  color: var(--mint);\n}\n.divider {\n  height: 20px;\n  width: 1px;\n  background: #333846;\n  margin: 0 7px;\n}\n.brand {\n  height: auto;\n  margin: 0;\n  white-space: nowrap;\n}\n.brand svg {\n  width: 30px;\n  height: 30px;\n}\n#back {\n  background: transparent;\n  color: var(--sub);\n}\nheader {\n  height: 70px;\n  border-bottom: 1px solid var(--line);\n  padding: 0 3.3%;\n  display: flex;\n  gap: 12px;\n  align-items: center;\n  background: #0f1118;\n}\n#folder {\n  color: var(--sub);\n  display: flex;\n}\n#project {\n  max-width: 28%;\n  text-overflow: ellipsis;\n  padding-left: 2px;\n  background: var(--bg);\n  border: none;\n  font-weight: 600;\n}\noption {\n  background: #14171f;\n}\n.spacer {\n  flex: 1;\n}\n#live {\n  font-size: 12px;\n  color: var(--sub);\n  margin-right: 9px;\n}\n#live.up {\n  color: var(--mint);\n}\n#live:before,\n.dot {\n  content: '';\n  border-radius: 50%;\n  width: 7px;\n  height: 7px;\n  background: currentColor;\n  display: inline-block;\n  margin-right: 8px;\n}\n#live.up:before {\n  box-shadow:\n    0 0 0 4px #64f6c116,\n    0 0 10px #64f6c14a;\n}\n.frame {\n  padding: 30px 3.3% 46px;\n  margin: auto;\n  max-width: 1600px;\n}\n#intro,\n.row,\n.head,\n.line,\n#controls,\n#query {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n#intro,\n.head,\n.line {\n  justify-content: space-between;\n}\n#intro {\n  margin-bottom: 24px;\n}\n.label,\nsmall,\n.muted {\n  color: var(--sub);\n}\n.label {\n  font: 11px/1.4 var(--mono);\n  letter-spacing: 1.45px;\n}\n.label#kicker {\n  color: var(--mint);\n}\nh1 {\n  font-size: 30px;\n  line-height: 1.25;\n  letter-spacing: -1.1px;\n  margin: 7px 0 0;\n  font-weight: 630;\n}\nh2 {\n  font-size: 16px;\n  letter-spacing: -0.35px;\n  margin: 0;\n  font-weight: 620;\n}\n#searchLink {\n  color: var(--sub);\n  background: var(--card);\n  font-size: 13px;\n  font-weight: 400;\n  padding: 9px 10px 9px 14px;\n  gap: 24px;\n}\nkbd {\n  font: 11px var(--mono);\n  border: 1px solid #373a49;\n  border-radius: 5px;\n  padding: 3px 6px;\n}\n.metrics,\n.grid,\n.pair {\n  display: grid;\n  gap: 16px;\n  margin-bottom: 16px;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n}\n.grid {\n  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);\n}\n.pair {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.card {\n  background: var(--card);\n  border: 1px solid var(--line);\n  border-radius: 16px;\n  min-width: 0;\n  overflow: hidden;\n}\n.card.pad,\n.metric {\n  padding: 19px 21px;\n}\n.metric .row {\n  gap: 9px;\n  color: #b3b9ca;\n  font-size: 13px;\n}\n.tile {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  border-radius: 10px;\n  background: color-mix(in srgb, currentColor 11%, transparent);\n  width: 33px;\n  height: 33px;\n  flex-shrink: 0;\n}\n.tile svg {\n  width: 18px;\n  height: 18px;\n}\n.num {\n  font-size: 32px;\n  font-weight: 600;\n  line-height: 1.24;\n  letter-spacing: -1.2px;\n  margin: 13px 0 4px;\n  font-variant-numeric: tabular-nums;\n}\n.num small {\n  font-size: 15px;\n  font-weight: 450;\n  letter-spacing: 0;\n}\n.metric small {\n  display: block;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.head {\n  padding: 19px 21px 14px;\n  min-height: 59px;\n}\n.pad .head {\n  padding: 0 0 16px;\n  min-height: 0;\n}\n.rec,\n.event {\n  display: flex;\n  align-items: center;\n  gap: 13px;\n  padding: 14px 21px;\n  border: none;\n  border-top: 1px solid var(--line);\n  width: 100%;\n  border-radius: 0;\n  background: none;\n  justify-content: flex-start;\n  text-align: left;\n  white-space: normal;\n  font-weight: 400;\n}\n.rec:hover {\n  background: #1c202b;\n}\n.rec strong,\n.event strong {\n  font-size: 14px;\n  font-weight: 550;\n  display: block;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.body {\n  min-width: 0;\n  flex: 1;\n}\n.body small {\n  display: block;\n  margin-top: 4px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.event {\n  gap: 10px;\n  padding: 12px 20px;\n}\n.event strong,\ncode,\n.mono {\n  font: 12px/1.45 var(--mono);\n}\n.event strong {\n  color: #d0d4e3;\n}\n.event .dot {\n  margin: 0 3px;\n  flex-shrink: 0;\n}\n.event time,\n.rec time {\n  color: var(--sub);\n  font: 11px var(--mono);\n}\n.chip {\n  display: inline-block;\n  color: var(--accent, var(--mint));\n  background: color-mix(in srgb, currentColor 9%, transparent);\n  padding: 4px 8px;\n  border-radius: 6px;\n  font: 11px/1.4 var(--mono);\n  max-width: 100%;\n  overflow-wrap: anywhere;\n}\n.chart {\n  height: 175px;\n  margin: 3px 18px 8px;\n}\n.chart svg {\n  width: 100%;\n  height: 100%;\n  overflow: visible;\n}\n.axis {\n  display: flex;\n  justify-content: space-between;\n  margin: 0 22px 17px;\n  color: var(--sub);\n  font: 11px var(--mono);\n}\n.legend {\n  display: flex;\n  gap: 16px;\n  font-size: 12px;\n  color: var(--sub);\n}\n.donut {\n  width: 134px;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  display: grid;\n  place-items: center;\n  flex: none;\n}\n.hole {\n  background: var(--card);\n  width: 78%;\n  height: 78%;\n  border-radius: 50%;\n  display: grid;\n  align-content: center;\n  justify-items: center;\n}\n.hole b {\n  font-size: 25px;\n  font-weight: 560;\n}\n.ring {\n  display: flex;\n  gap: 8%;\n  align-items: center;\n  justify-content: center;\n  min-height: 193px;\n  padding: 0 20px 8px;\n}\n.ring > div:last-child {\n  flex: 1;\n  max-width: 250px;\n}\n.ring .line {\n  padding: 6px 0;\n  font-size: 12px;\n  color: #bec4d5;\n}\n.line {\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\n.pad > .line {\n  padding: 12px 0;\n  border-bottom: 1px solid var(--line);\n  flex-wrap: wrap;\n}\n.pad > .line:last-child {\n  border: none;\n}\n.line code {\n  color: #d9daef;\n  max-width: 100%;\n  overflow-wrap: anywhere;\n}\n.empty {\n  padding: 42px 22px;\n  color: var(--sub);\n  text-align: center;\n}\n.empty strong {\n  display: block;\n  color: var(--text);\n  font-size: 17px;\n  margin-bottom: 8px;\n}\n#controls {\n  margin: 0 0 16px;\n  flex-wrap: wrap;\n}\n#query {\n  flex: auto;\n}\n#query input {\n  flex: 1;\n  background: var(--card);\n}\n[hidden] {\n  display: none !important;\n}\ndialog {\n  width: min(530px, 94vw);\n  padding: 25px;\n  border-radius: 18px;\n  background: #171a23;\n  color: var(--text);\n  border: 1px solid #343949;\n  box-shadow: 0 26px 90px #0007;\n  overflow-wrap: anywhere;\n}\ndialog::backdrop {\n  background: #03050bb8;\n  backdrop-filter: blur(4px);\n}\ndialog label {\n  margin: 14px 0;\n  display: grid;\n  gap: 6px;\n  color: #bbc0d0;\n}\ndialog textarea {\n  min-height: 130px;\n  resize: vertical;\n}\ndialog p {\n  white-space: pre-wrap;\n  line-height: 1.65;\n  color: #d1d5de;\n}\ndialog .head {\n  padding: 0 0 12px;\n}\n#toast,\n#error {\n  padding: 13px 17px;\n  background: #202434;\n  border: 1px solid #41465d;\n  border-radius: 10px;\n}\n#toast {\n  position: fixed;\n  bottom: 16px;\n  right: 18px;\n  z-index: 10;\n  max-width: 92vw;\n}\n#error {\n  color: var(--red);\n  margin-bottom: 16px;\n}\n.switch {\n  font-size: 12px;\n  padding: 6px 12px;\n  color: var(--sub);\n}\n.switch.yes {\n  color: var(--mint);\n  background: #19302e;\n}\n.switch:before {\n  content: '';\n  border-radius: 50%;\n  width: 8px;\n  height: 8px;\n  background: currentColor;\n}\n.pad p {\n  overflow-wrap: anywhere;\n}\n.bar {\n  border-radius: 4px;\n  background: #282e3d;\n  height: 5px;\n  margin: 14px 0;\n}\n.bar i {\n  display: block;\n  background: var(--mint);\n  height: 100%;\n  border-radius: 4px;\n}\n@container (max-width:1180px) {\n  .metrics,\n  .grid,\n  .pair {\n    gap: 12px;\n  }\n  .metric {\n    padding: 15px;\n  }\n  .donut {\n    width: 107px;\n  }\n  .ring {\n    gap: 5%;\n    padding: 0 12px 12px;\n  }\n  .grid {\n    grid-template-columns: 1.35fr 1fr;\n  }\n  .legend {\n    gap: 8px;\n  }\n}\n@container (max-width:980px) {\n  .brand b,\n  .divider,\n  #folder {\n    display: none;\n  }\n  nav button {\n    padding: 8px;\n    gap: 6px;\n  }\n  header {\n    height: 62px;\n  }\n  .grid {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  }\n}\n@container (max-width: 780px) {\n  .grid,\n  .pair {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .metrics {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  #searchLink,\n  #live,\n  #folder {\n    display: none;\n  }\n  .num {\n    font-size: 27px;\n  }\n  .metric .row {\n    font-size: 12px;\n    gap: 6px;\n  }\n  .metric {\n    padding: 12px;\n  }\n  .tile {\n    width: 27px;\n    height: 27px;\n  }\n  .head {\n    padding: 15px;\n    flex-wrap: wrap;\n  }\n  .rec,\n  .event {\n    padding: 13px;\n  }\n  .rec time {\n    display: none;\n  }\n  h1 {\n    font-size: 25px;\n  }\n  button {\n    padding: 8px 10px;\n  }\n  .ring {\n    min-height: 160px;\n  }\n  .legend {\n    font-size: 11px;\n  }\n  .chart {\n    height: 135px;\n  }\n  header {\n    gap: 6px;\n  }\n  #new {\n    font-size: 12px;\n  }\n  #query {\n    width: 100%;\n  }\n  .chip {\n    font-size: 10px;\n  }\n}\n.metric .num small {\n  display: inline;\n  font-size: 16px;\n}\n.num {\n  white-space: nowrap;\n}\n.metric {\n  background: linear-gradient(130deg, #181b25, #13161e);\n}\n.frame {\n  padding-top: 24px;\n}\n.head {\n  padding-top: 16px;\n}\n.event,\n.rec {\n  padding-top: 12px;\n  padding-bottom: 12px;\n}\n.rec {\n  min-height: 66px;\n}\nnav button:hover {\n  color: #ededff;\n}\n\n@container (max-width:600px) {\n  .brand,\n  #folder {\n    display: none;\n  }\n  #project {\n    flex: 1 1 40%;\n    max-width: none;\n    font-size: 12px;\n  }\n  #new,\n  #back {\n    font-size: 12px;\n    padding: 8px;\n  }\n  nav {\n    padding: 8px 10px;\n  }\n  .spacer {\n    display: none;\n  }\n  #refresh {\n    padding: 6px;\n  }\n  .frame {\n    padding: 16px 12px;\n  }\n  header {\n    padding: 0 10px;\n  }\n}\n#pulse {\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n}\n#project {\n  min-width: 0;\n}\n.actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 9px;\n  margin: 0 0 18px;\n}\n.actions button,\n.dbrow {\n  font-size: 13px;\n}\n.tools {\n  display: grid;\n  grid-template-columns: 215px minmax(0, 1fr);\n  gap: 24px;\n  align-items: start;\n}\n.tools aside {\n  padding: 8px;\n}\n.tools aside button,\n.dbrow {\n  width: 100%;\n  justify-content: flex-start;\n  padding: 14px 12px;\n  border-color: transparent;\n  background: transparent;\n  color: #bfc5d6;\n}\n.tools aside svg {\n  width: 18px;\n  height: 18px;\n  flex: none;\n}\n.tools aside button.selected,\n.tools aside button:hover,\n.dbrow:hover {\n  background: #19302e;\n  color: var(--mint);\n}\n.tools aside small,\n.dbrow span,\n.arr {\n  margin-left: auto;\n  font: 12px var(--mono);\n}\n.dbrow {\n  border-bottom: 1px solid var(--line);\n  border-radius: 0;\n}\n.tool-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 287px), 1fr));\n  gap: 12px;\n}\n.tool {\n  justify-content: flex-start;\n  background: linear-gradient(120deg, #191c28, #12151d);\n  padding: 20px 16px;\n  text-align: left;\n  border-radius: 14px;\n  border-color: var(--line);\n  gap: 13px;\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.tool:hover {\n  border-color: #558578;\n  transform: translateY(-2px);\n}\n.tool .tile {\n  flex: none;\n  width: 37px;\n  height: 37px;\n}\n.tool small {\n  display: block;\n  font: 11px var(--mono);\n  margin-top: 6px;\n}\n.tool .arr {\n  font-size: 17px;\n  color: var(--sub);\n}\n.group-title .head {\n  padding: 3px 0 18px;\n}\n.hint {\n  color: var(--sub);\n  font-size: 12px;\n  line-height: 1.6;\n  margin: 18px 0;\n}\ndetails {\n  border-bottom: 1px solid var(--line);\n  padding: 12px 0;\n}\nsummary {\n  cursor: pointer;\n  overflow-wrap: anywhere;\n}\nsummary::marker {\n  color: var(--mint);\n}\ndialog:has(#invoke) {\n  width: min(640px, 94vw);\n}\ndialog {\n  max-height: 88vh;\n  scrollbar-width: thin;\n}\ndialog textarea,\ndialog input,\ndialog select {\n  max-width: 100%;\n  width: 100%;\n}\ndialog label {\n  grid-template-columns: minmax(0, 1fr);\n}\ndialog .line code {\n  white-space: pre-wrap;\n  word-break: break-word;\n  max-width: 67%;\n  text-align: right;\n}\n#invoke pre {\n  font: 12.5px/1.62 var(--mono);\n  background: var(--bg);\n  border: 1px solid var(--line);\n  padding: 14px;\n  border-radius: 10px;\n  white-space: pre-wrap;\n  word-break: break-word;\n  max-height: 45vh;\n  overflow: auto;\n}\n#invoke button {\n  margin-right: 6px;\n}\n.ver {\n  padding: 14px 0;\n  border-top: 1px solid var(--line);\n}\n.ver h2,\n#map h2 {\n  overflow-wrap: anywhere;\n  margin: 10px 0;\n}\n#map .card:first-child {\n  background: radial-gradient(ellipse at center, #1b2931, #12151f 75%);\n}\n.net {\n  width: 100%;\n  display: block;\n  background-image: radial-gradient(#8996ba22 1px, transparent 1px);\n  background-size: 18px 18px;\n  padding: 10px;\n}\n.net g {\n  cursor: pointer;\n}\n.net g:hover circle,\n.net g:focus circle {\n  stroke: #fff;\n}\n.net text {\n  font-size: 14px;\n  fill: #e1e8fa;\n  font-weight: 550;\n  paint-order: stroke;\n  stroke: #171c26;\n  stroke-width: 4px;\n}\n#node {\n  width: 100%;\n}\n#map p {\n  overflow-wrap: anywhere;\n}\n@container (max-width:830px) {\n  .tools {\n    grid-template-columns: 1fr;\n    gap: 16px;\n  }\n  .tools aside {\n    display: flex;\n    overflow-x: auto;\n  }\n  .tools aside button {\n    padding: 10px;\n    width: auto;\n    flex: none;\n  }\n  .tool {\n    padding: 14px;\n  }\n  .dbrow {\n    white-space: normal;\n  }\n}\n.datasets {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 145px), 1fr));\n  gap: 10px;\n  margin: 0 0 20px;\n}\n.datasets button {\n  display: grid;\n  position: relative;\n  background: #151920;\n  justify-content: start;\n  text-align: left;\n  color: #b9c4d4;\n  gap: 2px;\n  white-space: normal;\n  font-size: 13px;\n  padding: 12px 16px;\n}\n.datasets button b {\n  font-size: 23px;\n  color: var(--mint);\n  font-weight: 540;\n}\n.datasets button span {\n  position: absolute;\n  right: 12px;\n  top: 12px;\n}\n.datasets button:hover {\n  background: #19302e;\n}\n</style><section id=\"pulse\">\n  <main>\n    <header>\n      <div class=\"brand\">\n        <svg\n          viewBox=\"0 0 40 40\"\n          width=\"38\"\n          height=\"38\"\n          fill=\"none\"\n          stroke=\"currentColor\"\n          stroke-width=\"3.3\"\n          stroke-linecap=\"round\"\n        >\n          <path d=\"M4 24V16M10 30V10M16 35V5M22 29V11M28 25V15M34 31V9\" /></svg\n        ><b>Memorix <em>Pulse</em></b>\n      </div>\n      <span class=\"divider\"></span>\n      <div id=\"folder\"></div>\n      <select id=\"project\" title=\"Git-проект\" aria-label=\"Проект\"></select\n      ><span class=\"spacer\"></span><span id=\"live\">Подключение</span\n      ><button class=\"icon\" id=\"refresh\" title=\"Обновить\"></button\n      ><button class=\"primary\" id=\"new\">＋ Новая запись</button>\n      <button id=\"back\" title=\"Вернуться в чат\">← Чат</button>\n    </header>\n    <nav aria-label=\"Разделы памяти\"></nav>\n    <div class=\"frame\">\n      <div id=\"intro\">\n        <div>\n          <div class=\"label\" id=\"kicker\">MEMORIX / PULSE</div>\n          <h1 id=\"title\">Обзор памяти</h1>\n        </div>\n        <button id=\"searchLink\">Поиск по памяти <kbd>Ctrl K</kbd></button>\n      </div>\n      <div id=\"error\" hidden></div>\n      <div id=\"controls\" hidden>\n        <form id=\"query\">\n          <input\n            type=\"search\"\n            placeholder=\"Введите запрос или фразу…\"\n            aria-label=\"Запрос\"\n            id=\"input\"\n          /><button class=\"primary\">Найти</button>\n        </form>\n        <select id=\"filter\" aria-label=\"Статус\">\n          <option value=\"all\">Все статусы</option>\n          <option value=\"active\">Активные</option>\n          <option value=\"resolved\">Закрытые</option>\n          <option value=\"archived\">Архив</option>\n          <option value=\"git\">Git Memory</option>\n          <option value=\"indexed\">С вектором</option></select\n        ><button id=\"clear\">Сброс</button>\n      </div>\n      <div id=\"view\"></div>\n    </div>\n  </main>\n  <dialog><div id=\"modal\"></div></dialog>\n  <div id=\"toast\" role=\"status\" hidden></div>\n</section>\n"
const tools=[{"name":"memorix_store","title":"Store Memory","description":"Store a new observation/memory. Automatically indexed for search. Use type to classify: gotcha ([GOTCHA] critical pitfall), decision ([DECISION] architecture choice), problem-solution ([FIX] bug fix), how-it-works ([INFO] explanation), what-changed ([CHANGE] change), discovery ([DISCOVERY] insight), why-it-exists ([WHY] rationale), trade-off ([TRADEOFF] compromise), session-request ([SESSION] original goal). Project visibility is the default. Personal or team visibility requires an explicitly joined coordination identity. Set longTerm only when the caller explicitly wants an additional source-backed long-term candidate; it is never injected until an operator records a review through the CLI. For a read-only task, do not store unless the user explicitly asks to save a record.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"entityName":{"description":"The entity this observation belongs to (e.g., \"auth-module\", \"port-config\")","type":"string"},"type":{"description":"Observation type for classification","type":"string","enum":["session-request","gotcha","problem-solution","reasoning","how-it-works","what-changed","discovery","why-it-exists","decision","trade-off","probe"]},"title":{"description":"Short descriptive title (~5-10 words)","type":"string"},"narrative":{"description":"Full description of the observation","type":"string"},"facts":{"description":"Structured facts (e.g., \"Default timeout: 60s\")","type":"array","items":{"type":"string"}},"filesModified":{"description":"Files involved","type":"array","items":{"type":"string"}},"concepts":{"description":"Related concepts/keywords","type":"array","items":{"type":"string"}},"topicKey":{"description":"Optional topic identifier for upserts (e.g., \"architecture/auth-model\"). If an observation with the same topicKey already exists in this project, it will be UPDATED instead of creating a new one. Use memorix_suggest_topic_key to generate a stable key. Good for evolving decisions, architecture docs, etc.","type":"string"},"progress":{"description":"Progress tracking for task/feature observations","type":"object","properties":{"feature":{"description":"Feature or task name","type":"string"},"status":{"description":"Current status","type":"string","enum":["in-progress","completed","blocked"]},"completion":{"description":"Completion percentage 0-100","type":"number"}},"required":["feature","status"]},"relatedCommits":{"description":"Git commit hashes this memory relates to (links ground truth ↔ reasoning)","type":"array","items":{"type":"string"}},"relatedEntities":{"description":"Other entity names this memory cross-references","type":"array","items":{"type":"string"}},"visibility":{"description":"Retrieval scope. Project is the normal shared default; personal/team require memorix_session_start with joinTeam=true.","type":"string","enum":["personal","project","team"]},"longTerm":{"description":"Optional explicit request to create a source-backed long-term candidate alongside this observation. Candidates are not automatically injected.","type":"object","properties":{"kind":{"description":"Cognitive kind for an additional long-term candidate.","type":"string","enum":["episodic","semantic","procedural"]},"scope":{"description":"Long-term scope. User capture is private source evidence and needs a bound agent identity.","default":"project","type":"string","enum":["project","user","team"]},"tags":{"description":"Small set of retrieval tags for the candidate.","type":"array","items":{"type":"string"}},"applicability":{"description":"When this durable fact or procedure applies.","type":"string"}},"required":["kind"]},"overrideReadOnly":{"description":"Use only when the user explicitly asks to save memory during a read-only or no-modification task.","type":"boolean"},"attachments":{"description":"Safe public provenance references. They are stored as metadata for lexical retrieval; raw inline media is never stored.","type":"array","items":{"type":"object","properties":{"modality":{"type":"string","enum":["image","audio","video","document"]},"url":{"description":"Public HTTPS provenance reference without query parameters or fragments. Memorix does not fetch this URL: attachment metadata is persisted and BM25-searchable, while observation vectors remain text-only.","type":"string"},"mimeType":{"type":"string"},"name":{"type":"string"}},"required":["modality","url"]}}},"required":["entityName","type","title","narrative"]}},{"name":"memorix_suggest_topic_key","title":"Suggest Topic Key","description":"Suggest a stable topic_key for memory upserts. Use this before memorix_store when you want evolving topics (like architecture decisions, config docs) to update a single observation over time instead of creating duplicates. Returns a key like \"architecture/auth-model\" or \"bug/timeout-in-api-gateway\".","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"type":{"description":"Observation type (e.g., decision, architecture, bugfix, discovery)","type":"string"},"title":{"description":"Observation title — used to generate the stable key","type":"string"}},"required":["type","title"]}},{"name":"memorix_search","title":"Search Memory","description":"Search project memory. Returns a compact index (~50-100 tokens/result). Do not use as a follow-up to a complete memorix_project_context brief unless a specific fact is still missing or the user asks for deeper history; provide purpose when intentionally expanding. Use memorix_detail to fetch full content for specific IDs. Use memorix_timeline to see chronological context. Searches across all observations stored from any IDE session — enabling cross-session and cross-agent context retrieval.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"query":{"description":"Search query (natural language or keywords)","type":"string"},"limit":{"description":"Max results (default: 20)","type":"number"},"type":{"description":"Filter by observation type","type":"string","enum":["session-request","gotcha","problem-solution","reasoning","how-it-works","what-changed","discovery","why-it-exists","decision","trade-off","probe"]},"maxTokens":{"description":"Token budget — trim results to fit (0 = unlimited)","type":"number"},"scope":{"description":"Search scope: \"project\" (default) only searches current project, \"global\" searches all projects","default":"project","type":"string","enum":["project","global"]},"since":{"description":"Only return observations created after this date (ISO 8601 or natural like \"2025-01-15\")","type":"string"},"until":{"description":"Only return observations created before this date (ISO 8601 or natural like \"2025-02-01\")","type":"string"},"status":{"description":"Filter by memory status. \"active\" (default) shows current memories, \"all\" includes resolved/archived.","default":"active","type":"string","enum":["active","resolved","archived","all"]},"source":{"description":"Filter by memory source. \"git\" returns only commit-derived ground truth memories. Omit for all sources.","type":"string","enum":["agent","git","manual"]},"quality":{"description":"Retrieval profile: fast stays local, balanced uses configured embeddings, thorough explicitly permits optional LLM refinement.","default":"balanced","type":"string","enum":["fast","balanced","thorough"]},"purpose":{"description":"Why this must expand beyond the latest Autopilot brief. Name the missing fact or the user's explicit request.","type":"string"},"force":{"description":"Use only when the user explicitly asks to read a record already represented in the latest Autopilot brief.","type":"boolean"}},"required":["query"]}},{"name":"memorix_detail","title":"Memory Details","description":"Fetch full observation, mini-skill, or curated durable-memory details — includes source kind (explicit memory / hook trace / git evidence), value category, and cross-references (~500-1000 tokens each). Do not re-fetch content already covered by a complete memorix_project_context brief unless a specific fact is still missing or the user asks for deeper history; provide purpose when intentionally expanding. Always use memorix_search first to find relevant IDs, then fetch only what you need. Accepts typed refs from search results (e.g. \"obs:42\", \"skill:3\") and durable refs from a project brief (e.g. \"durable:<uuid>\") via the typedRefs field, or legacy numeric ids / object refs for backward compatibility.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"ids":{"description":"Observation IDs to fetch (legacy, from memorix_search results)","type":"array","items":{"type":"number"}},"refs":{"description":"Explicit observation refs. Prefer this for global search results.","type":"array","items":{"type":"object","properties":{"id":{"description":"Observation ID","type":"number"},"projectId":{"description":"Project ID for global-search disambiguation","type":"string"}},"required":["id"]}},"typedRefs":{"description":"Typed memory refs from search results or a project brief, e.g. \"obs:42\", \"skill:3\", \"durable:<uuid>\", \"obs:42@org/proj\"","type":"array","items":{"type":"string"}},"purpose":{"description":"Why this must expand beyond the latest Autopilot brief. Name the missing fact or the user's explicit request.","type":"string"},"force":{"description":"Use only when the user explicitly asks to read a record already represented in the latest Autopilot brief.","type":"boolean"}}}},{"name":"memorix_timeline","title":"Memory Timeline","description":"Deep retrieval: expand chronological context around a specific observation — distinguishes explicit memory evolution, hook activity traces, and git-backed facts. Natural follow-up after session L1 routing hints (hook traces) or L3 evidence pointers (git memory).","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"anchorId":{"description":"Observation ID to center the timeline on","type":"number"},"depthBefore":{"description":"Number of observations before (default: 3)","type":"number"},"depthAfter":{"description":"Number of observations after (default: 3)","type":"number"}},"required":["anchorId"]}},{"name":"memorix_resolve","title":"Resolve Memories","description":"Mark observations as resolved (completed/no longer active). Resolved memories are hidden from default search but can still be found with status=\"all\". Use this to mark completed tasks, fixed bugs, or outdated information so they don't pollute future context.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"ids":{"description":"Observation IDs to mark as resolved","type":"array","items":{"type":"number"}},"status":{"description":"Target status: \"resolved\" (default, completed/done) or \"archived\" (permanently hidden)","default":"resolved","type":"string","enum":["resolved","archived"]}},"required":["ids"]}},{"name":"memorix_evidence","title":"Evidence Cards","description":"Inspect the bounded, project-scoped provenance cards behind Memorix context. Use list for a compact index, get/events for one source, sync to repair the projection, and stale when known source files changed. Cards expose sourceRef, locator, capturedHash, and freshness.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Evidence operation","type":"string","enum":["list","get","sync","stale","events"]},"candidateKind":{"default":"observation","type":"string","enum":["observation","code","git","test","document","workflow","graph"]},"candidateId":{"description":"Candidate id, usually an observation id","type":"string"},"query":{"description":"Optional title/source query for list","type":"string"},"paths":{"description":"Changed source paths for stale","maxItems":200,"type":"array","items":{"type":"string"}},"reason":{"description":"Why evidence became stale","type":"string","maxLength":500},"limit":{"default":20,"type":"integer","exclusiveMinimum":0,"maximum":100}},"required":["action"]}},{"name":"memorix_feedback","title":"Memory Feedback","description":"Record or inspect auditable memory outcomes. Positive verification/use strengthens recall; correction, conflict, source change, or weaken lowers it. Use revoke with targetEventId to undo one prior signal without deleting audit history.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Feedback operation","type":"string","enum":["record","show","audit"]},"candidateKind":{"default":"observation","type":"string","enum":["observation","claim","durable-memory","workflow"]},"candidateId":{"description":"Memory or knowledge candidate id","type":"string"},"signal":{"type":"string","enum":["user-correction","verification-success","verification-failure","code-change","used","not-used","code-conflict","strengthen","weaken","revoke"]},"sourceRef":{"description":"Source of this feedback, such as test:run-42 or user:chat","type":"string","maxLength":500},"actor":{"type":"string","maxLength":200},"note":{"type":"string","maxLength":2000},"targetEventId":{"description":"Existing event id when action=record and signal=revoke","type":"string"},"limit":{"default":100,"type":"integer","exclusiveMinimum":0,"maximum":200}},"required":["action","candidateId"]}},{"name":"memorix_graph_context","title":"Memory Graph Context","description":"Build a compact, prompt-ready memory graph context packet for the current project. Use this for broad memory overview questions, project memory graph questions, or task-specific memory grounding. Returns high-signal memories, entities, relations, and risks as background context, not instructions.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"query":{"description":"Current task or topic to build memory graph context for","type":"string"},"limit":{"description":"Max high-signal memories to include (default: 5)","type":"number"},"format":{"description":"Output format. \"prompt\" is agent-ready; \"summary\" is a compact human overview.","default":"prompt","type":"string","enum":["prompt","summary"]}},"required":["query"]}},{"name":"memorix_project_context","title":"Memory Autopilot Project Context","description":"Build a compact Memory Autopilot brief for the current coding task. Schedules Code Memory refresh when needed, includes Start here files, reliable code-bound memories, stale/suspect cautions, and verification hints. Use this at the start of a new coding turn or after switching tasks.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"task":{"description":"Current coding task or question","type":"string"},"taskId":{"description":"Optional task continuity ledger id to include in the brief","type":"string","maxLength":120},"refresh":{"description":"Code Memory refresh policy. auto refreshes only when missing or stale.","type":"string","enum":["auto","always","never"]},"format":{"description":"Output format. \"prompt\" is agent-ready; \"summary\" is human-readable; \"receipt\" is bounded JSON; \"json\" is detailed diagnostics.","default":"prompt","type":"string","enum":["prompt","summary","json","receipt"]},"agent":{"description":"Optional target agent for compatible workflow selection.","type":"string","enum":["windsurf","cursor","claude-code","codex","copilot","antigravity","gemini-cli","openclaw","hermes","omp","kiro","opencode","trae"]},"limit":{"description":"Reserved for future source limits; current prompt stays compact by default.","type":"number"}}}},{"name":"memorix_codegraph_status","title":"CodeGraph Memory Status","description":"Show CodeGraph Memory provider and index status for the current project.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{}}},{"name":"memorix_context_pack","title":"Context Pack","description":"Build a prompt-ready working context pack for a coding task. Combines relevant memories, CodeGraph Memory facts, freshness warnings, suggested reads, and verification hints. After a complete memorix_project_context brief, provide purpose only when deliberately expanding beyond it.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"task":{"description":"Current coding task or question","type":"string"},"limit":{"description":"Max active memories to inspect before code-ref filtering (default: 20)","type":"integer","exclusiveMinimum":0,"maximum":100},"purpose":{"description":"Why this must expand beyond the latest Autopilot brief. Name the missing fact or the user's explicit request.","type":"string"}},"required":["task"]}},{"name":"memorix_knowledge","title":"Knowledge Workspace","description":"Manage the reviewable project Knowledge Workspace. Use it only for deliberate knowledge operations: initialize a local or versioned workspace, review source-backed claims, compile proposals, lint, apply a reviewed proposal, or manage canonical workflows. It is intentionally absent from the default micro/lite profiles.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Knowledge operation to perform","type":"string","enum":["workspace_init","status","claim_list","claim_review","compile","lint","proposal_apply","workflow_import","workflow_list","workflow_select","workflow_preview","workflow_apply","workflow_run"]},"mode":{"description":"Workspace mode; versioned writes require an explicit project path during workspace_init","default":"local","type":"string","enum":["local","versioned"]},"path":{"description":"Explicit versioned workspace path, used only by workspace_init","type":"string"},"proposalId":{"description":"Pending proposal id for proposal_apply","type":"string"},"allowManualOverwrite":{"description":"Explicitly allow proposal_apply to replace a manually edited page","default":false,"type":"boolean"},"claimId":{"description":"Source-backed claim id for claim_review","type":"string"},"claimReviewState":{"description":"Deliberate review verdict for claim_review","type":"string","enum":["approved","rejected"]},"reviewDetail":{"description":"Evidence check performed before approving or rejecting a claim","type":"string","maxLength":2000},"workflowId":{"description":"Canonical workflow id for workflow preview, apply, or run","type":"string"},"agent":{"description":"Target agent for a workflow adapter","type":"string"},"task":{"description":"Task text for workflow selection or a workflow run","type":"string"},"outcome":{"description":"Workflow run outcome","type":"string","enum":["passed","failed","cancelled","in-progress"]},"verificationVerdict":{"description":"Workflow run verification verdict","type":"string","enum":["passed","failed","not-run"]},"failureReason":{"description":"Sanitized workflow failure reason","type":"string"},"startingSnapshotId":{"description":"Code snapshot id present when a workflow run began","type":"string"},"evidenceIds":{"description":"Selected evidence ids for a workflow run","maxItems":24,"type":"array","items":{"type":"string"}}},"required":["action"]}},{"name":"memorix_store_reasoning","title":"Store Reasoning Trace","description":"Store a reasoning trace — WHY you chose this approach, what alternatives you considered, and what outcome you expect. This creates a searchable record of your decision-making process. Use this when making non-trivial technical decisions, choosing between approaches, or solving complex problems. Unlike regular memories that record WHAT happened, reasoning memories record HOW you thought about it.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"entityName":{"description":"The entity this reasoning applies to (e.g., \"auth-module\", \"database-schema\")","type":"string"},"decision":{"description":"What was decided or chosen","type":"string"},"alternatives":{"description":"Other options that were considered","type":"array","items":{"type":"string"}},"rationale":{"description":"Why this approach was chosen over alternatives","type":"string"},"constraints":{"description":"Constraints that influenced the decision (time, perf, compat, etc.)","type":"array","items":{"type":"string"}},"expectedOutcome":{"description":"What outcome is expected from this decision","type":"string"},"risks":{"description":"Known risks or potential downsides","type":"array","items":{"type":"string"}},"concepts":{"description":"Related technical concepts","type":"array","items":{"type":"string"}},"filesModified":{"description":"Files related to this reasoning","type":"array","items":{"type":"string"}},"relatedCommits":{"description":"Git commit hashes this reasoning explains (links ground truth ↔ reasoning)","type":"array","items":{"type":"string"}},"relatedEntities":{"description":"Other entity names this reasoning relates to (cross-references)","type":"array","items":{"type":"string"}}},"required":["entityName","decision","rationale"]}},{"name":"memorix_audit_project","title":"Audit Project Attribution","description":"Scan the current project for observations that may have been written to the wrong project bucket. Identifies observations whose entityName appears exclusively in a different project. Read-only — no data is changed. Use memorix_resolve to archive confirmed mis-attributed observations.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"threshold":{"description":"Minimum occurrences of an entityName in another project to flag it as suspicious (default: 2)","type":"integer","minimum":1,"maximum":9007199254740991}}}},{"name":"memorix_search_reasoning","title":"Search Reasoning Patterns","description":"Search past reasoning traces to understand WHY decisions were made. Returns reasoning memories that explain the thought process behind technical choices. Use this when revisiting code, questioning a design decision, or looking for precedent on how similar problems were solved before.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"query":{"description":"Search query — describe what reasoning you want to find (e.g., \"why did we choose PostgreSQL\", \"auth approach rationale\")","type":"string"},"limit":{"description":"Max results (default: 10)","type":"number"},"scope":{"description":"Search scope","default":"project","type":"string","enum":["project","global"]}},"required":["query"]}},{"name":"memorix_deduplicate","title":"Deduplicate Memories","description":"Scan active memories for duplicates, contradictions, and outdated information using LLM analysis. Automatically resolves redundant memories. Requires LLM to be configured (set MEMORIX_LLM_API_KEY or OPENAI_API_KEY environment variable). Without LLM, falls back to basic similarity-based consolidation.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"query":{"description":"Optional query to scope dedup to a topic (default: scan all)","type":"string"},"dryRun":{"description":"Preview only — show what would be resolved without making changes","default":false,"type":"boolean"}}}},{"name":"memorix_retention","title":"Memory Retention Status & Archive","description":"Show memory retention status or archive expired memories. action=\"report\" (default): show active/stale/archive-candidate counts. action=\"archive\": move expired observations to archive file (reversible). action=\"stale\": list stale observations with full retention explanation. Uses exponential decay scoring based on importance, age, and access patterns.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Action: \"report\" (show status, default) or \"archive\" (move expired to archive) or \"stale\" (list stale observations with explanation)","type":"string","enum":["report","archive","stale"]}}}},{"name":"memorix_formation_metrics","title":"Formation Pipeline Metrics","description":"Show aggregated metrics from recent Memory Formation Pipeline runs. Reports value scores, resolution actions, fact extraction rates, and processing times.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{}}},{"name":"memorix_promote","title":"Promote to Mini-Skill","description":"Promote observations to permanent mini-skills that never decay and are auto-injected at session start. Action \"promote\": convert observation(s) to a mini-skill. Action \"list\": show all active mini-skills. Action \"delete\": remove a mini-skill by ID.\n\nMini-skills are project-specific specialized knowledge derived from your actual memories — gotchas, decisions, fixes that generic online skills cannot provide.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Action to perform","type":"string","enum":["promote","list","delete"]},"observationIds":{"description":"Observation IDs to promote (required for \"promote\")","type":"array","items":{"type":"number"}},"skillId":{"description":"Mini-skill ID to delete (required for \"delete\")","type":"number"},"trigger":{"description":"Override: when this skill should be applied","type":"string"},"instruction":{"description":"Override: what the agent should do","type":"string"},"tags":{"description":"Extra classification tags","type":"array","items":{"type":"string"}}},"required":["action"]}},{"name":"memorix_consolidate","title":"Consolidate Memories","description":"Find and merge similar observations to reduce memory bloat. Uses text similarity to cluster related observations by entity+type, then merges them into single consolidated records. Use action=\"preview\" to see candidates without changing data, action=\"execute\" to merge.\n\nExample: 10 similar gotchas about Windows paths → 1 consolidated gotcha with all facts preserved.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"preview = dry run showing candidates, execute = actually merge","type":"string","enum":["preview","execute"]},"threshold":{"description":"Similarity threshold 0.0-1.0 (default: 0.45). Lower = more aggressive merging","type":"number"}},"required":["action"]}},{"name":"memorix_transfer","title":"Transfer Memories","description":"Export or import project memories. Action \"export\": export observations visible to the current agent and project sessions (JSON or Markdown). Action \"import\": import from a JSON export (re-assigns IDs, skips duplicate topicKeys).","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Operation: export or import","type":"string","enum":["export","import"]},"format":{"description":"Export format (for export, default: json)","type":"string","enum":["json","markdown"]},"data":{"description":"JSON string from a previous export (for import)","type":"string"}},"required":["action"]}},{"name":"create_entities","title":"Create Entities","description":"Create multiple new entities in the knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"entities":{"type":"array","items":{"type":"object","properties":{"name":{"description":"The name of the entity","type":"string"},"entityType":{"description":"The type of the entity","type":"string"},"observations":{"description":"Initial observations","type":"array","items":{"type":"string"}}},"required":["name","entityType","observations"]}}},"required":["entities"]}},{"name":"create_relations","title":"Create Relations","description":"Create multiple new relations between entities in the knowledge graph. Relations should be in active voice. Recommended relation types (from mcp-memory-service): causes, fixes, supports, opposes, contradicts, depends_on, implements, extends, replaces, documents","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"relations":{"type":"array","items":{"type":"object","properties":{"from":{"description":"Source entity name","type":"string"},"to":{"description":"Target entity name","type":"string"},"relationType":{"description":"Type of relation (e.g., causes, fixes, supports, depends_on, implements)","type":"string"}},"required":["from","to","relationType"]}}},"required":["relations"]}},{"name":"add_observations","title":"Add Observations","description":"Add new observations to existing entities in the knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"observations":{"type":"array","items":{"type":"object","properties":{"entityName":{"description":"Entity name to add observations to","type":"string"},"contents":{"description":"Observation contents to add","type":"array","items":{"type":"string"}}},"required":["entityName","contents"]}}},"required":["observations"]}},{"name":"delete_entities","title":"Delete Entities","description":"Delete multiple entities and their associated relations from the knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"entityNames":{"description":"Entity names to delete","type":"array","items":{"type":"string"}}},"required":["entityNames"]}},{"name":"delete_observations","title":"Delete Observations","description":"Delete specific observations from entities in the knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"deletions":{"type":"array","items":{"type":"object","properties":{"entityName":{"description":"Entity containing the observations","type":"string"},"observations":{"description":"Observations to delete","type":"array","items":{"type":"string"}}},"required":["entityName","observations"]}}},"required":["deletions"]}},{"name":"delete_relations","title":"Delete Relations","description":"Delete multiple relations from the knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"relations":{"type":"array","items":{"type":"object","properties":{"from":{"type":"string"},"to":{"type":"string"},"relationType":{"type":"string"}},"required":["from","to","relationType"]}}},"required":["relations"]}},{"name":"read_graph","title":"Read Graph","description":"Read the entire knowledge graph","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{}}},{"name":"search_nodes","title":"Search Nodes","description":"Search for nodes in the knowledge graph based on a query","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"query":{"description":"Search query to match against entity names, types, and observations","type":"string"}},"required":["query"]}},{"name":"open_nodes","title":"Open Nodes","description":"Open specific nodes in the knowledge graph by their names","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"names":{"description":"Entity names to retrieve","type":"array","items":{"type":"string"}}},"required":["names"]}},{"name":"memorix_rules_sync","title":"Rules Sync","description":"Scan project for agent rule files (Cursor, Claude Code, Codex, Windsurf, Antigravity, Gemini CLI, Copilot, Kiro, OpenCode, Trae), deduplicate, detect conflicts, and optionally generate rules for a target agent format. Without target: returns sync status report. With target: generates converted rule files.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Action: \"status\" for report, \"generate\" to produce target files","type":"string","enum":["status","generate"]},"target":{"description":"Target agent format for generation (required when action=generate)","type":"string","enum":["cursor","claude-code","codex","windsurf","antigravity","gemini-cli","copilot","kiro","opencode","trae"]}},"required":["action"]}},{"name":"memorix_workspace_sync","title":"Workspace Sync","description":"Migrate your entire workspace environment between AI coding agents (Cursor, Windsurf, Claude Code, Codex, Copilot, Gemini CLI, OpenClaw, Hermes Agent, Oh-my-Pi, Kiro, Antigravity, OpenCode, Trae). Syncs MCP server configs, workflows, rules, and skills across IDEs. Action \"scan\": detect all workspace configs. Action \"migrate\": generate configs for target agent (preview only). Action \"apply\": migrate AND write configs to disk with backup/rollback.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Action: \"scan\" to detect configs, \"migrate\" to preview, \"apply\" to write to disk","type":"string","enum":["scan","migrate","apply"]},"target":{"description":"Target agent for migration (required for migrate)","type":"string","enum":["windsurf","cursor","claude-code","codex","copilot","antigravity","gemini-cli","openclaw","hermes","omp","kiro","opencode","trae"]},"items":{"description":"Selective sync: list specific MCP server or skill names to sync (e.g. [\"figma-remote-mcp-server\", \"create-subagent\"]). Omit to sync all.","type":"array","items":{"type":"string"}}},"required":["action"]}},{"name":"memorix_skills","title":"Project Skills","description":"Memory-driven project skills. Action \"list\": show all available skills from all agents. Action \"generate\": auto-generate project-specific skills from observation patterns (gotchas, decisions, how-it-works). Action \"inject\": return a specific skill's full content for direct use. Generated skills follow the SKILL.md standard and can be synced across Cursor, Windsurf, Claude Code, Codex, Copilot, Kiro, Antigravity, OpenCode, and Trae. OpenClaw, Hermes Agent, and Oh-my-Pi receive skills through their official bundle/plugin/package setup lanes rather than generic workspace skill copy.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Action: \"list\" to discover skills, \"generate\" to create from memory, \"inject\" to get skill content","type":"string","enum":["list","generate","inject"]},"name":{"description":"Skill name (required for \"inject\")","type":"string"},"target":{"description":"Target agent to write generated skills to (optional for \"generate\")","type":"string","enum":["windsurf","cursor","claude-code","codex","copilot","antigravity","gemini-cli","openclaw","hermes","omp","kiro","opencode","trae"]},"write":{"description":"Whether to write generated skills to disk (default: false, preview only)","type":"boolean"}},"required":["action"]}},{"name":"memorix_dashboard","title":"Launch Dashboard","description":"Launch the Memorix Web Dashboard in the browser. In HTTP control-plane mode, this reuses the current control-plane dashboard. In stdio/standalone mode, it starts the standalone dashboard server.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"port":{"description":"Optional port override for standalone mode. In HTTP control-plane mode, the active dashboard port is reused.","type":"number"}}}},{"name":"memorix_session_start","title":"Start Session","description":"Start a new coding session. Returns a compact continuation card with the latest handoff and a few memory references. Call this at the beginning of a session to track activity; retrieve a referenced memory only when it is relevant. Any previous active session for this project will be auto-closed. By default this is lightweight: it binds the project, opens a session, and avoids dumping full history into the new context. Coordination identity is opt-in via `joinTeam: true` or a separate `team_manage` join call.\n\nIMPORTANT for HTTP/control-plane mode: pass `projectRoot` with the absolute path to your workspace root (e.g., the directory open in your IDE). Memorix uses this to detect the git project and bind this session to the correct project context. Without it, project-scoped tools will be disabled.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"sessionId":{"description":"Custom session ID (auto-generated if omitted)","type":"string"},"agent":{"description":"Agent/IDE name (e.g., \"cursor\", \"windsurf\", \"claude-code\")","type":"string"},"agentType":{"description":"Agent type used for optional coordination identity mapping (e.g., \"windsurf\", \"cursor\").","type":"string"},"instanceId":{"description":"Stable instance ID for optional coordination identity across restarts. If omitted with joinTeam=true, Memorix derives a deterministic fallback from the project and agent identity.","type":"string"},"joinTeam":{"description":"If true, also join orchestration coordination state for this session. Defaults to false.","type":"boolean"},"role":{"description":"Explicit role override used only when joinTeam=true.","type":"string"},"projectRoot":{"description":"Absolute path to the workspace/project root directory (e.g., the folder open in your IDE). Memorix will detect the git project from this path and bind this session to it. Required for HTTP transport when multiple projects are open simultaneously or when rebinding an existing control-plane session.","type":"string"}}}},{"name":"memorix_session_end","title":"End Session","description":"End a coding session with a structured summary. This summary will be injected into the next session so the next agent can resume work seamlessly.\n\nRecommended summary format:\n## Goal\n[What we were working on]\n\n## Discoveries\n- [Technical findings, gotchas, learnings]\n\n## Accomplished\n- [OK] [Completed tasks]\n- [PENDING] [Pending for next session]\n\n## Relevant Files\n- path/to/file — [what changed]","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"sessionId":{"description":"Session ID to close (from memorix_session_start)","type":"string"},"summary":{"description":"Structured session summary (Goal/Discoveries/Accomplished/Files format)","type":"string"}},"required":["sessionId"]}},{"name":"memorix_session_context","title":"Session Context","description":"Get context from previous coding sessions. Use this after compaction to recover lost context, or to manually review session history. Returns previous session summaries and key observations.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"limit":{"description":"Number of recent sessions to include (default: 3)","type":"number"}}}},{"name":"memorix_compaction_checkpoint","title":"Compact Continuity Checkpoints","description":"Inspect, preview, or archive bounded checkpoints recorded around a host-native context compaction. Use only to debug or explicitly review compaction continuity. These are lifecycle records, not durable memories or transcript backups. CLI equivalent: memorix checkpoint list|show|context|archive.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"default":"list","type":"string","enum":["list","show","context","archive"]},"id":{"description":"Checkpoint ID for show, context, or archive","type":"string"},"sessionId":{"description":"Optional host session ID filter","type":"string"},"agent":{"description":"Optional host agent filter","type":"string"},"task":{"description":"Current task for a bounded context preview","type":"string"},"maxTokens":{"description":"Maximum tokens for action=context (default: 420)","type":"number"},"limit":{"description":"Maximum records for action=list (default: 20)","type":"number"},"includeArchived":{"description":"Include archived records in action=list","default":false,"type":"boolean"}}}},{"name":"memorix_continuity","title":"Task Continuity Ledger","description":"Maintain a bounded, append-only continuity ledger for a coding task. Use start for requirements, record for decisions/verification/risks, show or list to inspect, and close for the final outcome. Pass the returned taskId to memorix_project_context so the current brief includes this ledger.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Continuity operation","type":"string","enum":["start","record","show","list","close"]},"taskId":{"description":"Continuity task id","type":"string","maxLength":120},"task":{"description":"Task description for start","type":"string","maxLength":1000},"requirements":{"description":"Requirements for start","maxItems":8,"type":"array","items":{"type":"string","maxLength":2000}},"kind":{"description":"Entry kind for record","type":"string","enum":["requirement","decision","verification","risk"]},"content":{"description":"Requirement, decision, verification, risk, or outcome text","type":"string","maxLength":2000},"verificationStatus":{"type":"string","enum":["pending","passed","failed","skipped"]},"verificationId":{"description":"Stable verification obligation id; reuse it to move pending to passed/failed","type":"string","maxLength":120},"idempotencyKey":{"description":"Stable retry key; repeating the same operation returns the original event","type":"string","maxLength":200},"status":{"description":"Outcome status for close","type":"string","enum":["completed","blocked","abandoned"]},"sourceRef":{"description":"Evidence or source reference","type":"string","maxLength":500},"evidenceRefs":{"maxItems":8,"type":"array","items":{"type":"string","maxLength":500}},"actor":{"type":"string","maxLength":200},"limit":{"default":20,"type":"integer","exclusiveMinimum":0,"maximum":100}},"required":["action"]}},{"name":"team_manage","title":"Coordination Management","description":"Register, unregister, or list agents in the project coordination state. Action \"join\": register this agent (returns agent ID and instance ID for reactivation). Action \"leave\": mark agent inactive, release locks. Action \"status\": list all agents with roles and capabilities, plus role occupancy. Action \"listRoles\": show defined roles for this project. Action \"addRole\": define a new role for this project. Action \"removeRole\": remove a role definition.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Operation to perform","type":"string","enum":["join","leave","status","listRoles","addRole","removeRole"]},"name":{"description":"Agent display name for join (e.g., \"cursor-frontend\")","type":"string"},"agentType":{"description":"Agent type for join (e.g., \"windsurf\", \"cursor\", \"claude-code\")","type":"string"},"instanceId":{"description":"Stable instance ID for join (preserves identity across restarts)","type":"string"},"role":{"description":"Agent role for join (defaults by agentType if omitted)","type":"string"},"capabilities":{"description":"Agent capabilities for join","type":"array","items":{"type":"string"}},"agentId":{"description":"Agent ID for leave","type":"string"},"roleId":{"description":"Role ID (for addRole/removeRole)","type":"string"},"label":{"description":"Role label (for addRole)","type":"string"},"roleDescription":{"description":"Role description (for addRole)","type":"string"},"preferredAgentTypes":{"description":"Preferred agent types for this role (for addRole)","type":"array","items":{"type":"string"}},"maxConcurrent":{"description":"Max concurrent agents for this role (for addRole, default 1)","type":"number"}},"required":["action"]}},{"name":"team_file_lock","title":"File Lock Management","description":"Advisory file locks to prevent conflicting edits. Auto-releases after 10 min TTL. Action \"lock\": acquire lock. Action \"unlock\": release lock. Action \"status\": check lock status.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Operation to perform","type":"string","enum":["lock","unlock","status"]},"file":{"description":"File path (required for lock/unlock, optional for status — omit to list all)","type":"string"},"agentId":{"description":"Agent ID (required for lock/unlock)","type":"string"}},"required":["action"]}},{"name":"team_task","title":"Task Status","description":"Create, claim, complete, or list tasks in the team task board. Supports dependencies. Action \"create\": create a task. Action \"claim\": assign to yourself (atomic, race-safe). Action \"complete\": mark done with result. Action \"list\": show tasks.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Operation to perform","type":"string","enum":["create","claim","complete","list"]},"description":{"description":"Task description (for create)","type":"string"},"deps":{"description":"Dependency task IDs (for create)","type":"array","items":{"type":"string"}},"taskId":{"description":"Task ID (for claim/complete)","type":"string"},"agentId":{"description":"Agent ID (for claim/complete)","type":"string"},"result":{"description":"Result summary (for complete)","type":"string"},"status":{"description":"Filter by status (for list)","type":"string","enum":["pending","in_progress","completed","failed"]},"available":{"description":"Show only claimable tasks (for list)","type":"boolean"},"metadata":{"description":"JSON metadata for the task (for create). Used by planner/review tasks for autonomous mode.","type":"string"},"requiredRole":{"description":"Required role for this task (for create). Agents without this role cannot claim.","type":"string"},"preferredRole":{"description":"Preferred role for this task (for create). Agents with this role are prioritized.","type":"string"}},"required":["action"]}},{"name":"team_message","title":"Team Messaging","description":"Send, broadcast, or read messages between agents. Durable: messages survive restarts and reach inactive recipients. Action \"send\": direct message to one agent. Action \"broadcast\": message all agents. Action \"inbox\": read this agent's inbox.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"description":"Operation to perform","type":"string","enum":["send","broadcast","inbox"]},"from":{"description":"Your sender agent ID. Omit it to use this session identity.","type":"string"},"to":{"description":"Receiver agent ID (for send)","type":"string"},"type":{"description":"Message type (for send/broadcast)","type":"string","enum":["request","response","info","announcement","contract","error","handoff"]},"content":{"description":"Message content (for send/broadcast)","type":"string"},"agentId":{"description":"Agent ID (for inbox)","type":"string"},"markRead":{"description":"Mark messages as read (for inbox)","default":false,"type":"boolean"},"toRole":{"description":"Target role for role-based messaging/handoff (for send)","type":"string"},"handoffStatus":{"description":"Handoff status (for send with type=handoff)","type":"string","enum":["open","claimed","completed","archived"]}},"required":["action"]}},{"name":"memorix_poll","title":"Team Poll — Situational Awareness","description":"Get a full snapshot of your project coordination state in one call. Returns: your agent info, watermark (new observations since last session), inbox (unread messages), tasks (your in-progress, available to claim, completed, failed), and team roster (active agents). Use this to decide what to work on next.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"agentId":{"description":"Your agent ID (from team_manage join or session_start with joinTeam=true). If omitted, returns project-level overview only.","type":"string"},"markInboxRead":{"description":"If true, mark all inbox messages as read after returning them.","type":"boolean"}}}},{"name":"memorix_handoff","title":"Team Handoff — Agent Context Transfer","description":"Create a structured handoff artifact when passing work to another agent. A targeted handoff is visible only to its sender and recipient; a broadcast handoff is team-visible. The handoff is stored as a durable observation (immune to archival) and a notification message is sent to the recipient. Use this when completing a task and another agent should continue, or when you want to leave context for whoever works on this next.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"fromAgentId":{"description":"Your agent ID (from team_manage join or session_start with joinTeam=true)","type":"string"},"summary":{"description":"Human-readable summary of what you did and what needs to happen next","type":"string"},"context":{"description":"Detailed context for the next agent: what was done, current state, known issues, next steps","type":"string"},"toAgentId":{"description":"Specific recipient agent ID. Omit to broadcast to all.","type":"string"},"taskId":{"description":"Link to a specific team_task ID","type":"string"},"filesModified":{"description":"Files you modified during this work","type":"array","items":{"type":"string"}},"concepts":{"description":"Key concepts for search discoverability","type":"array","items":{"type":"string"}}},"required":["fromAgentId","summary","context"]}},{"name":"memorix_media","title":"Manage Controlled Media","description":"Use the controlled local media library for an explicit import, attachment, inspection, or MiniMax generation request. Assets stay outside the Git worktree and enter normal memory only when attach is explicitly true. Use the CLI for destructive removal, quota cleanup, and direct generation. MCP generation is disabled by default and requires MEMORIX_MCP_MEDIA_GENERATION=1 after the operator reviews provider billing.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"action":{"type":"string","enum":["import","attach","list","show","derive-pdf","status","cancel"]},"path":{"description":"Explicit local image/audio/video/PDF path for import.","type":"string"},"assetId":{"description":"Controlled MediaAsset ID for attach/show.","type":"string"},"jobId":{"description":"Durable media job ID for status.","type":"string"},"kind":{"description":"Optional asset list filter.","type":"string","enum":["image","audio","video","document"]},"limit":{"description":"Maximum assets to list.","type":"integer","minimum":1,"maximum":100},"title":{"description":"Observation title when attaching generated/imported output.","type":"string"},"narrative":{"description":"Short retrieval text when attaching an asset.","type":"string"},"maxPages":{"description":"Bounded PDF extraction page limit.","type":"integer","minimum":1,"maximum":100},"maxChars":{"description":"Bounded PDF extraction character limit.","type":"integer","minimum":1,"maximum":60000},"attach":{"description":"Attach generated/imported output to normal project memory explicitly.","type":"boolean"}},"required":["action"]}},{"name":"memorix_ingest_image","title":"Ingest Image","description":"Legacy compatibility path: import caller-provided image bytes into the controlled local asset library, then store a text retrieval projection. For durable media operations, prefer memorix_media or the media CLI.","inputSchema":{"type":"object","$schema":"http://json-schema.org/draft-07/schema#","properties":{"base64":{"description":"Base64-encoded image data","type":"string"},"mimeType":{"description":"Deprecated compatibility hint. Memorix detects the actual MIME type from the image bytes.","type":"string"},"filename":{"description":"Original filename","type":"string"},"prompt":{"description":"Custom analysis prompt","type":"string"}},"required":["base64"]}},{"name":"pulse_codegraph","title":"CodeGraph","description":"Refresh local repository index, inspect changes or show impact of an indexed path.","inputSchema":{"type":"object","properties":{"action":{"type":"string","enum":["refresh","diff","impact","status"]},"path":{"type":"string"}},"required":["action"]}},{"name":"pulse_git","title":"Git → Memorix","description":"Import recent local Git commits as project memories, deduplicating hashes.","inputSchema":{"type":"object","properties":{"count":{"type":"integer","minimum":1,"maximum":100,"default":10}}}},{"name":"pulse_cleanup","title":"Cleanup","description":"Preview or explicitly execute cleanup for this project.","inputSchema":{"type":"object","properties":{"execute":{"type":"boolean","default":false},"noise":{"type":"boolean","default":false}}}},{"name":"pulse_map","title":"Memory Map","description":"Get source-backed Memory Map nodes, citations and edges.","inputSchema":{"type":"object","properties":{}}},{"name":"pulse_maintenance","title":"Maintenance workbench","description":"Get a signed preview, then apply that specific plan with payload JSON and token after review.","inputSchema":{"type":"object","properties":{"action":{"type":"string","enum":["cleanup","retention","consolidate","deduplicate"]},"noise":{"type":"boolean"},"execute":{"type":"boolean"},"payload":{"type":"string"},"token":{"type":"string"}},"required":["action"]}},{"name":"pulse_long_term","title":"Long-term memory","description":"Review durable project facts. Promote by observation ID, qualify/approve/archive with id and reason.","inputSchema":{"type":"object","properties":{"action":{"type":"string","enum":["list","show","add","promote","qualify","approve","archive","supersede"]},"kind":{"type":"string","enum":["semantic","procedural","episodic"]},"id":{"type":"string"},"title":{"type":"string"},"text":{"type":"string"},"reason":{"type":"string"},"applicability":{"type":"string"},"supersededBy":{"type":"string"},"all":{"type":"boolean"}},"required":["action"]}},{"name":"pulse_revision","title":"Revision history","description":"Inspect history or explicitly restore a revision, reopen a record or mark it superseded by another ID.","inputSchema":{"type":"object","properties":{"id":{"type":"integer"},"action":{"type":"string","enum":["history","restore","reopen","replace"]},"revision":{"type":"integer"},"supersededBy":{"type":"integer"}},"required":["id","action"]}}]
function risky(name, a = {}) {
  return (
    (name === 'pulse_long_term' && !['list', 'show'].includes(a.action)) ||
    (name === 'pulse_revision' && a.action !== 'history') ||
    (name === 'pulse_maintenance' && a.execute) ||
    a.scope === 'global' ||
    a.overrideReadOnly ||
    a.write === true ||
    name === 'memorix_session_start' ||
    name === 'memorix_session_end' ||
    name.startsWith('delete_') ||
    ['memorix_resolve', 'pulse_git', 'memorix_handoff'].includes(name) ||
    (name === 'pulse_cleanup' && a.execute) ||
    (name === 'memorix_deduplicate' && a.dryRun !== true) ||
    [
      'archive',
      'execute',
      'delete',
      'import',
      'generate',
      'inject',
      'apply',
      'migrate',
      'removeRole',
      'workflow_run',
      'workflow_apply',
      'proposal_apply',
      'workflow_import',
      'claim_review',
      'workspace_init',
      'send',
      'broadcast',
      'unlock',
    ].includes(a.action)
  )
}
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

return {inject:["slots","layout","connection","sessions"],apply}
}});