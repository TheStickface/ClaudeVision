import { useStore } from '../../store'

export default function TitleBar() {
  const { sessions, activeSessionId } = useStore()
  const active = sessions.find(s => s.id === activeSessionId)

  return (
    <div className="flex items-center h-8 px-4 bg-bg-panel border-b border-border flex-shrink-0 select-none" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}>
      <span className="text-text-secondary text-xs font-medium tracking-widest uppercase mr-3">ClaudeVision</span>
      {active && (
        <span className="text-text-muted text-xs">
          {active.project_path}
        </span>
      )}
    </div>
  )
}
