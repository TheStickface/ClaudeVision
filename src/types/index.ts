export type HookType = 'PreToolUse' | 'PostToolUse' | 'Notification'

export type ToolName =
  | 'Read'
  | 'Write'
  | 'Edit'
  | 'MultiEdit'
  | 'Bash'
  | 'Glob'
  | 'Grep'
  | 'WebFetch'
  | 'WebSearch'
  | 'TodoRead'
  | 'TodoWrite'
  | 'Task'
  | 'NotebookRead'
  | 'NotebookEdit'
  | string

export type OpType = 'read' | 'write' | 'edit' | 'bash' | 'web' | 'other'

export interface Session {
  id: number
  started_at: string
  ended_at: string | null
  project_path: string
  label: string | null
}

export interface Event {
  id: number
  session_id: number
  timestamp: string
  hook_type: HookType
  tool_name: ToolName | null
  input_json: string | null
  output_json: string | null
}

export interface FileSnapshot {
  id: number
  event_id: number
  file_path: string
  content_before: string | null
  content_after: string | null
}

export interface FileActivity {
  path: string
  ops: OpType[]
  lastOp: OpType
  accessCount: number
  lastEventId: number
}

// Parsed tool inputs
export interface ReadInput  { file_path: string }
export interface WriteInput { file_path: string; content: string }
export interface EditInput  { file_path: string; old_string: string; new_string: string }
export interface BashInput  { command: string; description?: string }
export interface GlobInput  { pattern: string; path?: string }
export interface GrepInput  { pattern: string; path?: string; glob?: string }
export interface WebFetchInput { url: string; prompt?: string }

// IPC channel names (keep in sync with electron/ipc-handlers.ts)
export const IPC = {
  GET_SESSIONS:      'db:getSessions',
  GET_EVENTS:        'db:getEvents',
  GET_SNAPSHOT:      'db:getSnapshot',
  GET_FILE_CONTENT:  'fs:getFileContent',
  GET_FILE_ACTIVITY: 'db:getFileActivity',
  ON_NEW_EVENT:      'live:newEvent',
  ON_NEW_SESSION:    'live:newSession',
  GET_SERVER_STATUS: 'server:getStatus',
} as const
