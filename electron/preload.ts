import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../src/types'

contextBridge.exposeInMainWorld('electronAPI', {
  // Queries
  getSessions:     ()           => ipcRenderer.invoke(IPC.GET_SESSIONS),
  getEvents:       (sessionId: number) => ipcRenderer.invoke(IPC.GET_EVENTS, sessionId),
  getSnapshot:     (eventId: number)   => ipcRenderer.invoke(IPC.GET_SNAPSHOT, eventId),
  getFileContent:  (filePath: string)  => ipcRenderer.invoke(IPC.GET_FILE_CONTENT, filePath),
  getFileActivity: (sessionId: number) => ipcRenderer.invoke(IPC.GET_FILE_ACTIVITY, sessionId),
  getServerStatus: ()           => ipcRenderer.invoke(IPC.GET_SERVER_STATUS),

  // Live event listeners
  onNewEvent:   (cb: (event: unknown) => void) => {
    ipcRenderer.on('live:newEvent',   (_e, payload) => cb(payload))
  },
  onNewSession: (cb: (session: unknown) => void) => {
    ipcRenderer.on('live:newSession', (_e, payload) => cb(payload))
  },
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel)
  },
})
