// Loaded only in the dedicated Memorix hosts. DSH owns inference and connectivity.
import { Socket, Server } from 'node:net'
import { syncBuiltinESMExports } from 'node:module'
const offline = () => {
  throw Error('Pulse: direct network and standalone servers are disabled')
}
Socket.prototype.connect = offline
Server.prototype.listen = offline
const local = globalThis.fetch
globalThis.fetch = (url, ...args) => (String(url).startsWith('data:') ? local(url, ...args) : offline())
syncBuiltinESMExports()
