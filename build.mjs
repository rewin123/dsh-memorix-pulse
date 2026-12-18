import { createRequire } from 'node:module'
import { all, risky } from './native.js'
const require = createRequire(import.meta.resolve('memorix'))
const ts = require('typescript')
const upstream = new URL('../', import.meta.resolve('memorix'))
for (const file of ['extractor', 'noise-filter']) {
  const source = readFileSync(new URL('src/git/' + file + '.ts', upstream), 'utf8')
  writeFileSync(
    new URL('git-' + file + '.js', import.meta.url),
    '// Memorix 2.0.2 src/git/' +
      file +
      '.ts · Apache-2.0. TypeScript annotations removed at build.\n' +
      ts.transpileModule(source, {
        fileName: 'src/git/' + file + '.ts',
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText,
  )
}
writeFileSync(new URL('MEMORIX-LICENSE', import.meta.url), readFileSync(new URL('LICENSE', upstream)))
// DSH client factory, no runtime CDN or separate web server.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (name) => readFileSync(new URL('web/' + name, import.meta.url), 'utf8')
const html = '<style>' + read('ui.css') + '</style>' + read('index.html')
const output = [
  'window.__ModuleLoader__.load({id:"dsh-memorix-pulse",factory:require=>{',
  'const React=require("react"),template=' + JSON.stringify(html),
  'const tools=' + JSON.stringify(all),
  risky.toString(),
  read('panel.js'),
  read('ui.js').replace('// FEATURES', () => read('features.js')),
  'return {inject:["slots","layout","connection","sessions"],apply}',
  '}});',
].join('\n')
writeFileSync(new URL('client.js', import.meta.url), output)
