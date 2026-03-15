import type { FileActivity, OpType } from '../../types'
import { useStore } from '../../store'

const OP_COLOR: Record<OpType, string> = {
  read:  'bg-op-read',
  write: 'bg-op-write',
  edit:  'bg-op-edit',
  bash:  'bg-op-bash',
  web:   'bg-op-web',
  other: 'bg-text-muted',
}

const OP_TEXT: Record<OpType, string> = {
  read:  'text-op-read',
  write: 'text-op-write',
  edit:  'text-op-edit',
  bash:  'text-op-bash',
  web:   'text-op-web',
  other: 'text-text-muted',
}

interface Props {
  item: FileActivity
}

export default function FileTreeItem({ item }: Props) {
  const { selectedFilePath, setSelectedFile } = useStore()
  const isSelected = selectedFilePath === item.path
  const filename   = item.path.split(/[\\/]/).pop() ?? item.path

  return (
    <button
      onClick={() => setSelectedFile(item.path)}
      className={`
        w-full flex items-center gap-2 px-2 py-1 text-left text-xs
        hover:bg-bg-hover transition-colors group
        ${isSelected ? 'bg-bg-active text-text-primary' : 'text-text-secondary'}
      `}
    >
      {/* Op dot */}
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${OP_COLOR[item.lastOp]}`} />

      {/* Filename */}
      <span className={`flex-1 truncate font-mono ${OP_TEXT[item.lastOp]}`}>
        {filename}
      </span>

      {/* Access count badge */}
      {item.accessCount > 1 && (
        <span className="text-text-muted text-[10px] bg-bg-panel px-1 rounded">
          {item.accessCount}
        </span>
      )}
    </button>
  )
}

export { OP_COLOR, OP_TEXT }
