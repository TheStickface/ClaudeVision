import { useEffect } from 'react'
import { useStore } from '../../store'
import FileTreeItem from './FileTreeItem'
import type { FileActivity, OpType } from '../../types'

function toolToOp(toolName: string | null): OpType {
  if (!toolName) return 'other'
  if (toolName === 'Read' || toolName === 'Glob' || toolName === 'Grep' || toolName === 'NotebookRead') return 'read'
  if (toolName === 'Write') return 'write'
  if (toolName === 'Edit' || toolName === 'MultiEdit' || toolName === 'NotebookEdit') return 'edit'
  if (toolName === 'Bash') return 'bash'
  if (toolName === 'WebFetch' || toolName === 'WebSearch') return 'web'
  return 'other'
}

export default function FileTree() {
  const { activeSessionId, fileActivity, setFileActivity } = useStore()

  useEffect(() => {
    if (!activeSessionId) { setFileActivity([]); return }
    window.electronAPI.getFileActivity(activeSessionId).then((rows: Array<{ file_path: string; ops: string; access_count: number; last_event_id: number }>) => {
      const fa: FileActivity[] = rows.map(r => {
        const ops = r.ops.split(',').map(toolToOp)
        return {
          path:        r.file_path,
          ops,
          lastOp:      ops[ops.length - 1] ?? 'other',
          accessCount: r.access_count,
          lastEventId: r.last_event_id,
        }
      })
      setFileActivity(fa)
    })
  }, [activeSessionId])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center h-8 px-3 text-[11px] font-semibold uppercase tracking-widest text-text-muted border-b border-border flex-shrink-0">
        File Activity
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {fileActivity.length === 0 ? (
          <div className="px-3 py-4 text-text-muted text-xs italic">
            {activeSessionId ? 'No file operations yet.' : 'Select a session.'}
          </div>
        ) : (
          fileActivity.map(item => (
            <FileTreeItem key={item.path} item={item} />
          ))
        )}
      </div>

      {/* Legend */}
      <div className="border-t border-border px-2 py-2 flex flex-col gap-0.5">
        <div className="text-[10px] text-text-muted mb-1 uppercase tracking-wider">Legend</div>
        {(['read', 'write', 'edit', 'bash', 'web'] as OpType[]).map(op => (
          <div key={op} className="flex items-center gap-1.5 text-[10px] text-text-secondary">
            <span className={`w-1.5 h-1.5 rounded-full bg-op-${op}`} />
            <span className="capitalize">{op}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
