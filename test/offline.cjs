// Diagnostic preload for test/full.test.js. Check JS-level sockets before connecting.
const net = require('node:net'),
  cp = require('node:child_process')
const connect = net.Socket.prototype.connect
net.Socket.prototype.connect = function (...args) {
  const raw = Array.isArray(args[0]) ? args[0][0] : args[0]
  const opts = typeof raw === 'object' ? raw : { host: args[1], port: raw }
  if (opts.port) {
    const host = opts.host || 'localhost'
    if (process.send) process.send({ auditSocket: [host, opts.port] })
    else console.error('[pulse-connect]', host, opts.port)
    if (!['127.0.0.1', 'localhost', '::1'].includes(host)) throw Error('Unexpected non-loopback socket')
  }
  return connect.apply(this, args)
}
const fork = cp.fork
cp.fork = function (file, args, opts) {
  const child = fork(file, args, { ...opts, execArgv: ['--require', __filename, ...(opts.execArgv || [])] })
  child.on('message', (m) => {
    if (m.auditSocket) {
      console.error('[pulse-connect]', ...m.auditSocket)
      if (!['127.0.0.1', 'localhost', '::1'].includes(m.auditSocket[0])) process.exitCode = 1
    }
  })
  return child
}
require('node:module').syncBuiltinESMExports()
