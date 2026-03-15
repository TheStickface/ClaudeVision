import fs from 'fs'

/** Tools that operate on files and need snapshots */
const FILE_TOOLS = new Set(['Read', 'Write', 'Edit', 'MultiEdit', 'NotebookRead', 'NotebookEdit'])

export function shouldSnapshot(toolName: string | null): boolean {
  return toolName != null && FILE_TOOLS.has(toolName)
}

export function extractFilePath(toolName: string, input: Record<string, unknown>): string | null {
  switch (toolName) {
    case 'Read':
    case 'Write':
    case 'Edit':
    case 'MultiEdit':
    case 'NotebookRead':
    case 'NotebookEdit':
      return (input.file_path as string) ?? null
    default:
      return null
  }
}

export function readFileSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8')
  } catch {
    return null
  }
}
