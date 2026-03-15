import { useEffect, useRef } from 'react'
import { useStore } from '../../store'
import type { Event } from '../../types'

function BashEntry({ event }: { event: Event }) {
  const input  = event.input_json  ? JSON.parse(event.input_json)  : null
  const output = event.output_json ? JSON.parse(event.output_json) : null
  const isPost = event.hook_type === 'PostToolUse'
  const time   = new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  if (!input?.command) return null

  return (
    <div className="mb-2">
      {!isPost && (
        <div className="flex items-center gap-2">
          <span className="text-text-muted text-[10px]">{time}</span>
          <span className="text-op-bash">$</span>
          <span className="text-text-primary">{input.command}</span>
          {input.description && (
            <span className="text-text-muted text-[10px] italic">— {input.description}</span>
          )}
        </div>
      )}
      {isPost && output && (
        <pre className="text-text-secondary ml-4 whitespace-pre-wrap leading-4 max-h-40 overflow-y-auto">
          {typeof output === 'string' ? output : JSON.stringify(output)}
        </pre>
      )}
    </div>
  )
}

export default function BashPanel() {
  const { events } = useStore()
  const bottomRef  = useRef<HTMLDivElement>(null)

  const bashEvents = events.filter(e => e.tool_name === 'Bash')

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [bashEvents.length])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center h-7 px-3 text-[10px] font-semibold uppercase tracking-widest text-text-muted border-b border-border flex-shrink-0">
        Terminal Output
      </div>
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
        {bashEvents.length === 0 ? (
          <span className="text-text-muted italic">No bash commands in this session.</span>
        ) : (
          bashEvents.map(e => <BashEntry key={e.id} event={e} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
