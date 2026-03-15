#!/usr/bin/env node
/**
 * ClaudeVision — PreToolUse hook
 * Claude Code calls this before every tool execution.
 * Reads JSON from stdin, POSTs to ClaudeVision, exits 0 (never blocks Claude).
 */
const http = require('http')

let body = ''
process.stdin.on('data', chunk => { body += chunk })
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(body)
    post('/hook/pre', {
      tool_name:  payload.tool_name  ?? null,
      tool_input: payload.tool_input ?? null,
      cwd:        payload.cwd        ?? process.cwd(),
      session_id: payload.session_id ?? null,
    })
  } catch {
    // Silently ignore parse errors — never block Claude Code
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
  req.on('error', () => {}) // ClaudeVision might not be running — that's fine
  req.write(json)
  req.end()
}
