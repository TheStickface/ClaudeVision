import path from 'path'
import fs from 'fs'
import { app } from 'electron'
import initSqlJs, { type Database as SqlJsDB } from 'sql.js'
import type { Session, Event, FileSnapshot } from '../src/types'

export type DB = Awaited<ReturnType<typeof initDatabase>>

let _db: SqlJsDB | null = null
let _dbPath: string     = ''

/** Persist the in-memory database to disk */
function persist() {
  if (!_db) return
  const data = _db.export()
  fs.writeFileSync(_dbPath, Buffer.from(data))
}

export async function initDatabase(): Promise<DB> {
  const SQL    = await initSqlJs()
  _dbPath      = path.join(app.getPath('userData'), 'claudevision.db')

  if (fs.existsSync(_dbPath)) {
    const fileBuffer = fs.readFileSync(_dbPath)
    _db = new SQL.Database(fileBuffer)
  } else {
    _db = new SQL.Database()
  }

  const db = _db

  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at   TEXT NOT NULL,
      ended_at     TEXT,
      project_path TEXT NOT NULL,
      label        TEXT
    );
    CREATE TABLE IF NOT EXISTS events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id  INTEGER NOT NULL,
      timestamp   TEXT NOT NULL,
      hook_type   TEXT NOT NULL,
      tool_name   TEXT,
      input_json  TEXT,
      output_json TEXT
    );
    CREATE TABLE IF NOT EXISTS file_snapshots (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id       INTEGER NOT NULL,
      file_path      TEXT NOT NULL,
      content_before TEXT,
      content_after  TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_events_session  ON events(session_id);
    CREATE INDEX IF NOT EXISTS idx_events_tool     ON events(tool_name);
    CREATE INDEX IF NOT EXISTS idx_snapshots_path  ON file_snapshots(file_path);
    CREATE INDEX IF NOT EXISTS idx_snapshots_event ON file_snapshots(event_id);
  `)
  persist()

  // Helpers
  function all<T>(sql: string, params: (string | number | null)[] = []): T[] {
    const stmt = db.prepare(sql)
    const rows: T[] = []
    try {
      stmt.bind(params)
      while (stmt.step()) rows.push(stmt.getAsObject() as T)
    } finally {
      stmt.free()
    }
    return rows
  }

  function get<T>(sql: string, params: (string | number | null)[] = []): T | undefined {
    return all<T>(sql, params)[0]
  }

  function run(sql: string, params: (string | number | null)[] = []) {
    db.run(sql, params)
    persist()
  }

  // Use prepare/step — same context as db.run(), so last_insert_rowid() is accurate
  function lastInsertId(): number {
    const stmt = db.prepare('SELECT last_insert_rowid() AS id')
    try {
      if (stmt.step()) {
        const row = stmt.getAsObject() as { id: number | bigint }
        const val = row.id
        return typeof val === 'bigint' ? Number(val) : (val ?? 0)
      }
    } finally {
      stmt.free()
    }
    return 0
  }

  return {
    createSession(projectPath: string, label?: string): Session {
      try {
        const now = new Date().toISOString()
        db.run(
          `INSERT INTO sessions (started_at, project_path, label) VALUES (?, ?, ?)`,
          [now, projectPath, label ?? null]
        )
        persist()
        const id = lastInsertId()
        console.log('[DB] createSession insert ok, lastInsertId:', id)
        if (id === 0) {
          // Fallback: grab the most recently inserted row
          const latest = get<Session>('SELECT * FROM sessions ORDER BY rowid DESC LIMIT 1')
          console.log('[DB] createSession fallback row:', JSON.stringify(latest))
          return latest!
        }
        const session = get<Session>('SELECT * FROM sessions WHERE id = ?', [id])
        console.log('[DB] createSession result:', JSON.stringify(session))
        return session!
      } catch (err) {
        console.error('[DB] createSession threw:', err)
        throw err
      }
    },

    closeSession(id: number) {
      run(`UPDATE sessions SET ended_at = datetime('now') WHERE id = ?`, [id])
    },

    getSessions(): Session[] {
      return all<Session>('SELECT * FROM sessions ORDER BY started_at DESC')
    },

    getSession(id: number): Session | undefined {
      return get<Session>('SELECT * FROM sessions WHERE id = ?', [id])
    },

    updateSessionLabel(id: number, label: string) {
      run('UPDATE sessions SET label = ? WHERE id = ?', [label, id])
    },

    insertEvent(e: Omit<Event, 'id'>): Event {
      const now = new Date().toISOString()
      db.run(
        `INSERT INTO events (session_id, timestamp, hook_type, tool_name, input_json, output_json)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [e.session_id, now, e.hook_type, e.tool_name ?? null, e.input_json ?? null, e.output_json ?? null]
      )
      persist()
      const id = lastInsertId()
      console.log('[DB] insertEvent lastInsertId:', id)
      if (id > 0) {
        const row = get<Event>('SELECT * FROM events WHERE id = ?', [id])
        if (row) return row
      }
      // Fallback: most recent event for this session
      return get<Event>(
        'SELECT * FROM events WHERE session_id = ? ORDER BY rowid DESC LIMIT 1',
        [e.session_id]
      )!
    },

    getEvents(sessionId: number): Event[] {
      return all<Event>('SELECT * FROM events WHERE session_id = ? ORDER BY id ASC', [sessionId])
    },

    insertSnapshot(s: Omit<FileSnapshot, 'id'>): FileSnapshot {
      db.run(
        `INSERT INTO file_snapshots (event_id, file_path, content_before, content_after)
         VALUES (?, ?, ?, ?)`,
        [s.event_id, s.file_path, s.content_before ?? null, s.content_after ?? null]
      )
      persist()
      const id = lastInsertId()
      if (id > 0) {
        const row = get<FileSnapshot>('SELECT * FROM file_snapshots WHERE id = ?', [id])
        if (row) return row
      }
      return get<FileSnapshot>('SELECT * FROM file_snapshots ORDER BY rowid DESC LIMIT 1')!
    },

    getSnapshot(eventId: number): FileSnapshot | undefined {
      return get<FileSnapshot>('SELECT * FROM file_snapshots WHERE event_id = ?', [eventId])
    },

    getFileActivity(sessionId: number): Array<{ file_path: string; ops: string; access_count: number; last_event_id: number }> {
      return all(
        `SELECT
           fs.file_path,
           group_concat(DISTINCT e.tool_name) AS ops,
           COUNT(*) AS access_count,
           MAX(e.id) AS last_event_id
         FROM file_snapshots fs
         JOIN events e ON e.id = fs.event_id
         WHERE e.session_id = ?
         GROUP BY fs.file_path
         ORDER BY last_event_id DESC`,
        [sessionId]
      )
    },
  }
}
