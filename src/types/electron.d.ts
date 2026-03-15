import type { Session, Event, FileSnapshot } from './index'

interface ElectronAPI {
  getSessions:     () => Promise<Session[]>
  getEvents:       (sessionId: number) => Promise<Event[]>
  getSnapshot:     (eventId: number)   => Promise<FileSnapshot | undefined>
  getFileContent:  (filePath: string)  => Promise<{ content: string | null; error: string | null }>
  getFileActivity: (sessionId: number) => Promise<Array<{ file_path: string; ops: string; access_count: number; last_event_id: number }>>
  getServerStatus: () => Promise<{ port: number; running: boolean }>
  onNewEvent:      (cb: (event: unknown) => void) => void
  onNewSession:    (cb: (session: unknown) => void) => void
  removeAllListeners: (channel: string) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
