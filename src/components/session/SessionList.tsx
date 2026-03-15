import { useStore } from '../../store'
import type { Session } from '../../types'

function formatDate(iso: string) {
  const d = new Date(iso)
  const today = new Date()
  const isToday = d.toDateString() === today.toDateString()
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
         d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function SessionRow({ session, active }: { session: Session; active: boolean }) {
  const { setActiveSessionId } = useStore()

  return (
    <button
      onClick={() => setActiveSessionId(session.id)}
      className={`
        w-full flex flex-col px-2 py-1.5 text-left border-b border-border/50
        hover:bg-bg-hover transition-colors
        ${active ? 'bg-bg-active' : ''}
      `}
    >
      <div className="flex items-center gap-1.5">
        {!session.ended_at && (
          <span className="w-1.5 h-1.5 rounded-full bg-op-write animate-pulse flex-shrink-0" />
        )}
        <span className="text-xs text-text-primary truncate flex-1">
          {session.label ?? `Session #${session.id}`}
        </span>
      </div>
      <div className="text-[10px] text-text-muted mt-0.5 truncate">
        {formatDate(session.started_at)}
      </div>
    </button>
  )
}

export default function SessionList() {
  const { sessions, activeSessionId } = useStore()

  return (
    <div className="flex flex-col h-full overflow-hidden border-b border-border">
      <div className="flex items-center h-7 px-3 text-[10px] font-semibold uppercase tracking-widest text-text-muted border-b border-border flex-shrink-0">
        History
      </div>
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="px-3 py-3 text-[11px] text-text-muted italic">No sessions yet.</div>
        ) : (
          sessions.map(s => (
            <SessionRow key={s.id} session={s} active={s.id === activeSessionId} />
          ))
        )}
      </div>
    </div>
  )
}
