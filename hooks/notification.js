#!/usr/bin/env node
/**
 * ClaudeVision — Notification hook
 * Called for Claude Code system notifications (task complete, errors, etc.)
 */
const http = require('http')

let body = ''
process.stdin.on('data', chunk => { body += chunk })
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(body)
    post('/hook/notification', {
      message:    payload.message    ?? payload.notification ?? null,
      cwd:        payload.cwd        ?? process.cwd(),
      session_id: payload.session_id ?? null,
    })
  } catch {
    // Silently ignore
  }
  process.exit(0)
})

function post(path, data) {
  const json = JSON.stringify(data)
  const req = http.request({
    hostname: '127.0.0.1',
    port:     27182,
    path,
    method:   'POST',
    headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json) },
    timeout:  2000,
  }, () => {})
  req.on('error', () => {})
  req.write(json)
  req.end()
}
