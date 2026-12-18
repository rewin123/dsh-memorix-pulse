import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { setup } from './helpers.js'
test('standalone multilingual recall evaluation uses only synthetic text', async (t) => {
  const { p, host } = await setup(t)
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [fileURLToPath(new URL('../recall.mjs', import.meta.url))],
    {
      env: { ...process.env, PULSE_EMBED_URL: p.rt.cfg.embedding.base, PULSE_EMBED_MODEL: 'fixture-encoder' },
    },
  )
  assert.match(stdout, /hybrid .*hit1/s)
  assert.match(stdout, /lexical .*mrr5/s)
  assert.equal(host.requests.length, 17)
  assert.ok(host.requests.every((x) => x.data.model === 'fixture-encoder'))
  assert.equal((await p.state()).rows.length, 0)
})
