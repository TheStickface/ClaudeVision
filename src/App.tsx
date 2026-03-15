import { useEffect } from 'react'
import { useStore } from './store'
import PaneLayout from './components/layout/PaneLayout'
import StatusBar  from './components/layout/StatusBar'
import TitleBar   from './components/layout/TitleBar'
import FileTree   from './components/file-tree/FileTree'
import SessionList from './components/session/SessionList'
import SessionView from './components/session/SessionView'
import FileViewer  from './components/viewer/FileViewer'
import BashPanel   from './components/bash/BashPanel'
import type { Event, Session } from './types'

export default function App() {
  const {
    sessions, setSessions, addSession, addEvent,
    activeSessionId, setActiveSessionId, setServerStatus,
  } = useStore()

  // Bootstrap: load sessions on mount, auto-select the most recent one
  useEffect(() => {
    window.electronAPI.getSessions().then((loaded: Session[]) => {
      setSessions(loaded)
      if (loaded.length > 0 && activeSessionId === null) {
        setActiveSessionId(loaded[0].id)
      }
    })
    window.electronAPI.getServerStatus().then((s: { port: number; running: boolean }) => {
      setServerStatus(s.running, s.port)
    })
  }, [])

  // Live event + session listeners
  useEffect(() => {
    window.electronAPI.onNewEvent((event: unknown) => {
      const e = event as Event
      if (!e) return
      setServerStatus(true)
      // If this event belongs to the active session, append it live
      if (e.session_id === activeSessionId) {
        addEvent(e)
      }
    })

    window.electronAPI.onNewSession((session: unknown) => {
      const s = session as Session
      if (!s) return
      addSession(s)
      // Auto-select the new session so events start flowing immediately
      setActiveSessionId(s.id)
    })

    return () => {
      window.electronAPI.removeAllListeners('live:newEvent')
      window.electronAPI.removeAllListeners('live:newSession')
    }
  }, [activeSessionId])

  const LeftPane = (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex flex-col overflow-hidden" style={{ flex: '0 0 40%' }}>
        <SessionList />
      </div>
      <div className="flex flex-col flex-1 overflow-hidden">
        <FileTree />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-bg-base">
      <TitleBar />
      <div className="flex-1 overflow-hidden">
        <PaneLayout
          left={LeftPane}
          center={<FileViewer />}
          right={<SessionView />}
          bottom={<BashPanel />}
        />
      </div>
      <StatusBar />
    </div>
  )
}
