const { contextBridge, ipcRenderer } = require('electron');

// Expose safe IPC methods for transparency toggle
contextBridge.exposeInMainWorld('electronAPI', {
  toggleTransparency: () => ipcRenderer.invoke('toggle-transparency')
});
