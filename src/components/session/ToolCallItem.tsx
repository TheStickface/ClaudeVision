import { useState } from 'react'
import type { Event, OpType } from '../../types'
import { useStore } from '../../store'

const TOOL_ICON: Record<string, string> = {
  Read:        '📄',
  Write:       '✏️',
  Edit:        '🖊️',
  MultiEdit:   '🖊️',
  Bash:        '⬛',
  Glob:        '🔍',
  Grep:        '🔍',
  WebFetch:    '🌐',
  WebSearch:   '🌐',
  TodoRead:    '📋',
  TodoWrite:   '📋',
  Task:        '🤖',
  Notification:'💬',
}

const TOOL_OP: Record<string, OpType> = {
  Read: 'read', Write: 'write', Edit: 'edit', MultiEdit: 'edit',
  Bash: 'bash', Glob: 'read', Grep: 'read',
  WebFetch: 'web', WebSearch: 'web',
}

const OP_BORDER: Record<OpType, string> = {
  read:  'border-op-read/40',
  write: 'border-op-write/40',
  edit:  'border-op-edit/40',
  bash:  'border-op-bash/40',
  web:   'border-op-web/40',
  other: 'border-border',
}

interface Props { event: Event }

export default function ToolCallItem({ event }: Props) {
  const [expanded, setExpanded] = useState(false)
  const { setSelectedFile } = useStore()

  const isPost    = event.hook_type === 'PostToolUse'
  const toolName  = event.tool_name ?? 'Notification'
  const op        = TOOL_OP[toolName] ?? 'other'
  const icon      = TOOL_ICON[toolName] ?? '•'
  const input     = event.input_json  ? JSON.parse(event.input_json)  : null
  const output    = event.output_json ? JSON.parse(event.output_json) : null
  const time      = new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  // Build a short summary line
  let summary = toolName
  if (input) {
    if (input.file_path) summary = input.file_path.split(/[\\/]/).pop() ?? input.file_path
    else if (input.command) summary = input.command.slice(0, 60)
    else if (input.pattern) summary = input.pattern
    else if (input.url) summary = input.url.slice(0, 60)
    else if (input.message) summary = input.message.slice(0, 80)
  }

  const hasFilePath = input?.file_path as string | undefined

  return (
    <div
      className={`border-l-2 ${OP_BORDER[op]} mb-1 ${isPost ? 'opacity-60' : ''}`}
    >
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-bg-hover transition-colors group"
      >
        <span className="text-xs flex-shrink-0">{icon}</span>
        <span className="text-[11px] text-text-muted flex-shrink-0 w-12">{isPost ? '↩' : '→'}</span>
        <span className="text-xs text-text-primary flex-1 truncate font-mono">{summary}</span>
        <span className="text-[10px] text-text-muted flex-shrink-0">{time}</span>
        <span className="text-text-muted text-[10px] flex-shrink-0">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="px-3 pb-2 text-[11px] font-mono">
          <div className="text-text-muted mb-1">
            <span className="text-op-read">{toolName}</span>
            <span className="mx-1">·</span>
            <span>{event.hook_type}</span>
          </div>

          {hasFilePath && (
            <button
              onClick={() => setSelectedFile(hasFilePath, isPost ? event.id : null)}
              className="text-op-read hover:underline mb-1 block truncate text-left"
            >
              {hasFilePath}
            </button>
          )}

          {input && (
            <pre className="bg-bg-panel rounded p-2 overflow-x-auto text-text-secondary mb-1 max-h-32">
              {JSON.stringify(input, null, 2)}
            </pre>
          )}
          {output && (
            <pre className="bg-bg-panel rounded p-2 overflow-x-auto text-text-muted max-h-32">
              {typeof output === 'string'
                ? output.slice(0, 500)
                : JSON.stringify(output, null, 2).slice(0, 500)}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
