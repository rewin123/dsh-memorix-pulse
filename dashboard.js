// Load the exact dashboard projection and signed maintenance implementation shipped
// in memorix@2.0.2, inside its dedicated, network-disabled child only.
import { registerHooks, createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
const require = createRequire(import.meta.resolve('memorix'))
const ts = require('typescript')
const src = new URL('../src/', import.meta.resolve('memorix')).href
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.startsWith(src) && specifier.startsWith('.') && specifier.endsWith('.js')) {
      const url = new URL(specifier.slice(0, -3) + '.ts', context.parentURL)
      if (url.href.startsWith(src) && existsSync(url))
        return { url: url.href, format: 'module', shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (!url.startsWith(src) || !url.endsWith('.ts')) return next(url, context)
    const source = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      fileName: url,
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText
    return { format: 'module', source, shortCircuit: true }
  },
})
let store
export async function dashboard(name, projectId, args) {
  const dataDir = process.env.MEMORIX_DATA_DIR
  store ??= await (await import(src + 'store/obs-store.ts')).initObservationStore(dataDir)
  const context = { projectId, dataDir, store, projectRoot: process.cwd() }
  if (name === 'pulse_maintenance') {
    const method = {
      cleanup: 'Cleanup',
      retention: 'RetentionArchive',
      consolidate: 'Consolidate',
      deduplicate: 'Deduplicate',
    }[args.action]
    if (typeof method !== 'string') throw Error('Неизвестный план')
    const mod = await import(src + 'dashboard/maintenance.ts')
    if (args.execute) return mod['execute' + method](context, JSON.parse(args.payload), args.token)
    return mod['preview' + method](context, !!args.noise)
  }
  const { generateKnowledgeGraph } = await import(src + 'wiki/knowledge-graph.ts')
  const { initMiniSkillStore, getMiniSkillStore } = await import(src + 'store/mini-skill-store.ts')
  const { initGraphStore } = await import(src + 'store/graph-store.ts')
  const { scopeKnowledgeGraphToProject } = await import(src + 'memory/graph-scope.ts')
  const { filterReadableObservations } = await import(src + 'memory/visibility.ts')
  await initMiniSkillStore(dataDir)
  const g = await initGraphStore(dataDir, projectId)
  const observations = filterReadableObservations(
    await store.loadByProject(projectId, { status: 'active' }),
    { projectId },
  )
  const miniSkills = await getMiniSkillStore().loadByProject(projectId)
  const scoped = scopeKnowledgeGraphToProject(
    { entities: g.loadEntities(), relations: g.loadRelations() },
    observations,
  )
  return generateKnowledgeGraph({
    projectId,
    observations,
    miniSkills,
    graphEntities: scoped.entities,
    graphRelations: scoped.relations,
  })
}
