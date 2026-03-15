import { create } from 'zustand'
import type { Session, Event, FileActivity, FileSnapshot } from '../types'

interface AppState {
  // Sessions
  sessions: Session[]
  activeSessionId: number | null
  setActiveSessionId: (id: number | null) => void
  setSessions: (sessions: Session[]) => void
  addSession: (session: Session) => void

  // Events for the active session
  events: Event[]
  setEvents: (events: Event[]) => void
  addEvent: (event: Event) => void

  // File activity in active session
  fileActivity: FileActivity[]
  setFileActivity: (fa: FileActivity[]) => void

  // Selected file in viewer
  selectedFilePath: string | null
  selectedEventId: number | null   // if set, show diff for this event
  setSelectedFile: (path: string | null, eventId?: number | null) => void

  // Snapshot for selected event
  snapshot: FileSnapshot | null
  setSnapshot: (s: FileSnapshot | null) => void

  // Server status
  serverConnected: boolean
  serverPort: number
  setServerStatus: (connected: boolean, port?: number) => void
}

export const useStore = create<AppState>((set) => ({
  sessions: [],
  activeSessionId: null,
  setActiveSessionId: (id) => set({ activeSessionId: id, events: [], fileActivity: [], selectedFilePath: null, selectedEventId: null, snapshot: null }),
  setSessions:   (sessions)     => set({ sessions }),
  addSession:    (session)      => set((s) => ({ sessions: [session, ...s.sessions] })),

  events: [],
  setEvents:  (events) => set({ events }),
  addEvent:   (event)  => set((s) => ({ events: [...s.events, event] })),

  fileActivity: [],
  setFileActivity: (fileActivity) => set({ fileActivity }),

  selectedFilePath: null,
  selectedEventId: null,
  setSelectedFile: (path, eventId = null) => set({ selectedFilePath: path, selectedEventId: eventId, snapshot: null }),

  snapshot: null,
  setSnapshot: (snapshot) => set({ snapshot }),

  serverConnected: false,
  serverPort: 27182,
  setServerStatus: (connected, port) => set((s) => ({ serverConnected: connected, serverPort: port ?? s.serverPort })),
}))
