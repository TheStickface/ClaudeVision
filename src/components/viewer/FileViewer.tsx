import { useEffect, useState } from 'react'
import { useStore } from '../../store'

function getLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() ?? ''
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    py: 'python', rs: 'rust', go: 'go', java: 'java', cs: 'csharp',
    cpp: 'cpp', c: 'c', h: 'cpp', json: 'json', md: 'markdown',
    yaml: 'yaml', yml: 'yaml', toml: 'toml', sh: 'shell', bash: 'shell',
    css: 'css', scss: 'scss', html: 'html', sql: 'sql', rb: 'ruby',
    php: 'php', swift: 'swift', kt: 'kotlin',
  }
  return map[ext] ?? 'plaintext'
}

export default function FileViewer() {
  const { selectedFilePath, selectedEventId, snapshot, setSnapshot } = useStore()
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  // Load snapshot for diff view
  useEffect(() => {
    if (!selectedEventId) { setSnapshot(null); return }
    window.electronAPI.getSnapshot(selectedEventId).then((s: unknown) => {
      setSnapshot(s as ReturnType<typeof useStore.getState>['snapshot'])
    })
  }, [selectedEventId])

  // Load raw file content
  useEffect(() => {
    if (!selectedFilePath) { setContent(null); setError(null); return }
    setLoading(true)
    window.electronAPI.getFileContent(selectedFilePath).then((r: { content: string | null; error: string | null }) => {
      setLoading(false)
      if (r.error) { setError(r.error); setContent(null) }
      else { setContent(r.content); setError(null) }
    })
  }, [selectedFilePath])

  if (!selectedFilePath) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-text-muted select-none">
        <div className="text-4xl mb-3 opacity-30">◈</div>
        <div className="text-sm">Select a file from the activity pane</div>
        <div className="text-xs mt-1 opacity-60">or click a file path in a tool call</div>
      </div>
    )
  }

  const filename = selectedFilePath.split(/[\\/]/).pop() ?? selectedFilePath
  const lang     = getLanguage(selectedFilePath)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center h-8 border-b border-border px-3 gap-3 flex-shrink-0 bg-bg-panel">
        <span className="text-xs text-text-primary font-mono">{filename}</span>
        {selectedEventId && snapshot && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-op-edit/20 text-op-edit">DIFF</span>
        )}
        <span className="ml-auto text-[10px] text-text-muted">{lang}</span>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-auto font-mono text-xs leading-5 p-0">
        {loading && (
          <div className="flex items-center justify-center h-full text-text-muted text-xs">Loading…</div>
        )}
        {error && (
          <div className="p-4 text-op-error text-xs">{error}</div>
        )}
        {!loading && !error && snapshot?.content_before != null && snapshot?.content_after != null ? (
          <DiffPane before={snapshot.content_before} after={snapshot.content_after} lang={lang} />
        ) : (
          !loading && !error && content != null && (
            <pre className="p-4 text-text-primary overflow-auto h-full">{content}</pre>
          )
        )}
      </div>
    </div>
  )
}

function DiffPane({ before, after }: { before: string; after: string; lang: string }) {
  return (
    <div className="flex h-full overflow-auto">
      <div className="flex-1 overflow-auto border-r border-border">
        <div className="px-2 py-1 text-[10px] text-text-muted bg-bg-panel border-b border-border sticky top-0">BEFORE</div>
        <pre className="p-3 text-op-error/80 text-xs leading-5 whitespace-pre-wrap">{before}</pre>
      </div>
      <div className="flex-1 overflow-auto">
        <div className="px-2 py-1 text-[10px] text-text-muted bg-bg-panel border-b border-border sticky top-0">AFTER</div>
        <pre className="p-3 text-op-write/80 text-xs leading-5 whitespace-pre-wrap">{after}</pre>
      </div>
    </div>
  )
}
