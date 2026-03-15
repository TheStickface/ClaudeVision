import { useEffect, useRef } from 'react'
import { useStore } from '../../store'
import ToolCallItem from './ToolCallItem'

export default function SessionView() {
  const { activeSessionId, events, setEvents } = useStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!activeSessionId) { setEvents([]); return }
    window.electronAPI.getEvents(activeSessionId).then(setEvents)
  }, [activeSessionId])

  // Auto-scroll on new events
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [events.length])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center h-8 px-3 text-[11px] font-semibold uppercase tracking-widest text-text-muted border-b border-border flex-shrink-0">
        Session
        {activeSessionId && <span className="ml-2 text-text-primary font-mono">#{activeSessionId}</span>}
      </div>

      <div className="flex-1 overflow-y-auto py-1 px-1">
        {events.length === 0 ? (
          <div className="px-3 py-4 text-text-muted text-xs italic">
            {activeSessionId ? 'No events yet. Start Claude Code.' : 'Select a session from the list.'}
          </div>
        ) : (
          events.map(event => (
            <ToolCallItem key={event.id} event={event} />
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
