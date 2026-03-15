import express from 'express'
import type { DB } from './database'
import type { Event, Session } from '../src/types'
import { SessionManager } from './session-manager'
import { shouldSnapshot, extractFilePath, readFileSafe } from './snapshot'

export const HOOK_PORT = 27182

// Pending pre-tool snapshots keyed by a correlation id we fabricate
const pendingSnapshots = new Map<string, { filePath: string; contentBefore: string | null }>()

let serverRunning = false

export function startHookServer(
  db: DB,
  onEvent: (event: Event) => void,
  onSession: (session: Session) => void,
) {
  const app = express()
  const sessionManager = new SessionManager(db)

  app.use(express.json({ limit: '10mb' }))

  // Health check
  app.get('/health', (_req, res) => res.json({ ok: true }))

  // Claude Code PreToolUse hook
  app.post('/hook/pre', (req, res) => {
    try {
      const body = req.body as {
        tool_name?: string
        tool_input?: Record<string, unknown>
        cwd?: string
        session_id?: string
      }

      const toolName = body.tool_name ?? null
      const projectPath = body.cwd ?? process.cwd()

      const session = sessionManager.getOrCreateSession(projectPath, toolName ?? undefined)

      // Capture file content BEFORE the tool runs
      if (toolName && shouldSnapshot(toolName) && body.tool_input) {
        const filePath = extractFilePath(toolName, body.tool_input)
        if (filePath) {
          const correlationKey = `${session.id}:${toolName}:${filePath}:${Date.now()}`
          pendingSnapshots.set(correlationKey, {
            filePath,
            contentBefore: readFileSafe(filePath),
          })
          // Echo key back so post hook can correlate (via x-correlation-id header workaround:
          // Claude Code doesn't support custom response headers to hooks, so we store by
          // session+tool+path and match on post)
        }
      }

      const event = db.insertEvent({
        session_id:  session.id,
        timestamp:   new Date().toISOString(),
        hook_type:   'PreToolUse',
        tool_name:   toolName,
        input_json:  body.tool_input ? JSON.stringify(body.tool_input) : null,
        output_json: null,
      })

      onEvent(event)
      if (sessionManager.isNewSession()) {
        onSession(session)
      }

      res.json({ ok: true })
    } catch (err) {
      console.error('[server] pre hook error:', err)
      res.status(500).json({ error: String(err) })
    }
  })

  // Claude Code PostToolUse hook
  app.post('/hook/post', (req, res) => {
    try {
      const body = req.body as {
        tool_name?: string
        tool_input?: Record<string, unknown>
        tool_response?: unknown
        cwd?: string
      }

      const toolName  = body.tool_name ?? null
      const projectPath = body.cwd ?? process.cwd()
      const session = sessionManager.getOrCreateSession(projectPath, toolName ?? undefined)

      const event = db.insertEvent({
        session_id:  session.id,
        timestamp:   new Date().toISOString(),
        hook_type:   'PostToolUse',
        tool_name:   toolName,
        input_json:  body.tool_input ? JSON.stringify(body.tool_input) : null,
        output_json: body.tool_response ? JSON.stringify(body.tool_response) : null,
      })

      // Capture file content AFTER the tool ran and match with pre snapshot
      if (toolName && shouldSnapshot(toolName) && body.tool_input) {
        const filePath = extractFilePath(toolName, body.tool_input)
        if (filePath) {
          // Find best matching pending snapshot (same session, tool, path)
          let matchedKey: string | null = null
          for (const key of pendingSnapshots.keys()) {
            if (key.startsWith(`${session.id}:${toolName}:${filePath}:`)) {
              matchedKey = key
              break
            }
          }

          const pending = matchedKey ? pendingSnapshots.get(matchedKey) : null
          if (matchedKey) pendingSnapshots.delete(matchedKey)

          db.insertSnapshot({
            event_id:       event.id,
            file_path:      filePath,
            content_before: pending?.contentBefore ?? null,
            content_after:  readFileSafe(filePath),
          })
        }
      }

      onEvent(event)
      if (sessionManager.isNewSession()) onSession(session)
      res.json({ ok: true })
    } catch (err) {
      console.error('[server] post hook error:', err)
      res.status(500).json({ error: String(err) })
    }
  })

  // Claude Code Notification hook
  app.post('/hook/notification', (req, res) => {
    try {
      const body = req.body as {
        message?: string
        cwd?: string
        session_id?: string
      }
      const projectPath = body.cwd ?? process.cwd()
      const session = sessionManager.getOrCreateSession(projectPath)

      const event = db.insertEvent({
        session_id:  session.id,
        timestamp:   new Date().toISOString(),
        hook_type:   'Notification',
        tool_name:   null,
        input_json:  JSON.stringify({ message: body.message }),
        output_json: null,
      })

      onEvent(event)
      if (sessionManager.isNewSession()) onSession(session)
      res.json({ ok: true })
    } catch (err) {
      console.error('[server] notification hook error:', err)
      res.status(500).json({ error: String(err) })
    }
  })

  const server = app.listen(HOOK_PORT, '127.0.0.1', () => {
    serverRunning = true
    console.log(`[ClaudeVision] Hook server listening on http://127.0.0.1:${HOOK_PORT}`)
  })

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[ClaudeVision] Port ${HOOK_PORT} already in use. Close any other ClaudeVision instances and restart.`)
    } else {
      console.error('[ClaudeVision] Server error:', err)
    }
  })

  return { isRunning: () => serverRunning }
}
