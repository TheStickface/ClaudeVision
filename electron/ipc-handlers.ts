import type { IpcMain } from 'electron'
import fs from 'fs'
import type { DB } from './database'
import { HOOK_PORT } from './server'
import { IPC } from '../src/types'

export function registerIpcHandlers(ipcMain: IpcMain, db: DB) {
  ipcMain.handle(IPC.GET_SESSIONS, () => db.getSessions())

  ipcMain.handle(IPC.GET_EVENTS, (_e, sessionId: number) => db.getEvents(sessionId))

  ipcMain.handle(IPC.GET_SNAPSHOT, (_e, eventId: number) => db.getSnapshot(eventId))

  ipcMain.handle(IPC.GET_FILE_ACTIVITY, (_e, sessionId: number) => db.getFileActivity(sessionId))

  ipcMain.handle(IPC.GET_FILE_CONTENT, (_e, filePath: string) => {
    try {
      return { content: fs.readFileSync(filePath, 'utf-8'), error: null }
    } catch (err) {
      return { content: null, error: String(err) }
    }
  })

  ipcMain.handle(IPC.GET_SERVER_STATUS, () => ({
    port: HOOK_PORT,
    running: true,
  }))
}
