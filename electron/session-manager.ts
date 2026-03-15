import type { DB } from './database'
import type { Session } from '../src/types'

const SESSION_GAP_MS = 30 * 60 * 1000 // 30 minutes

export class SessionManager {
  private currentSession: Session | null = null
  private lastEventTime: number = 0
  private sessionIsNew: boolean = false

  constructor(private db: DB) {}

  getOrCreateSession(projectPath: string, toolName?: string): Session {
    const now = Date.now()
    const isExpired = now - this.lastEventTime > SESSION_GAP_MS
    const isNewProject = this.currentSession?.project_path !== projectPath

    this.sessionIsNew = false
    if (!this.currentSession || isExpired || isNewProject) {
      if (this.currentSession) {
        this.db.closeSession(this.currentSession.id)
      }
      const created = this.db.createSession(projectPath)
      if (!created) {
        throw new Error(`Failed to create session for project: ${projectPath}`)
      }
      this.currentSession = created
      this.sessionIsNew = true
    }

    // Auto-label: use first meaningful tool call as session label
    if (!this.currentSession.label && toolName) {
      const label = `${toolName} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      this.db.updateSessionLabel(this.currentSession.id, label)
      this.currentSession.label = label
    }

    this.lastEventTime = now
    return this.currentSession
  }

  isNewSession(): boolean {
    return this.sessionIsNew
  }

  getCurrentSession(): Session | null {
    return this.currentSession
  }
}
