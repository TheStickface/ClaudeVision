#!/usr/bin/env node
/**
 * ClaudeVision — PostToolUse hook
 * Called after every tool execution with the tool's response.
 */
const http = require('http')

let body = ''
process.stdin.on('data', chunk => { body += chunk })
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(body)
    post('/hook/post', {
      tool_name:     payload.tool_name      ?? null,
      tool_input:    payload.tool_input     ?? null,
      tool_response: payload.tool_response  ?? null,
      cwd:           payload.cwd            ?? process.cwd(),
      session_id:    payload.session_id     ?? null,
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
