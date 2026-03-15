import { useStore } from '../../store'

export default function StatusBar() {
  const { serverConnected, serverPort, activeSessionId, sessions } = useStore()
  const activeSession = sessions.find(s => s.id === activeSessionId)

  return (
    <div className="flex items-center h-6 px-3 text-xs bg-bg-panel border-t border-border text-text-secondary gap-4 flex-shrink-0">
      {/* Connection indicator */}
      <span className="flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full ${serverConnected ? 'bg-op-write animate-pulse' : 'bg-text-muted'}`} />
        <span>{serverConnected ? `Connected · port ${serverPort}` : 'Waiting for hooks…'}</span>
      </span>

      {activeSession && (
        <>
          <span className="text-border">|</span>
          <span className="text-text-primary">
            Session #{activeSession.id}
            {activeSession.label && <span className="text-text-secondary"> · {activeSession.label}</span>}
          </span>
          <span className="text-border">|</span>
          <span>{activeSession.project_path}</span>
        </>
      )}

      <span className="ml-auto text-text-muted">ClaudeVision v0.1</span>
    </div>
  )
}
