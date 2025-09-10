const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;
let isTransparent = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 320,
    height: 220,
    x: undefined, // If undefined, OS will place window; user can move it
    y: 50,
    frame: false,         // frameless for cleaner overlay look
    alwaysOnTop: true,    // stay on top of other windows
    transparent: isTransparent,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile('index.html');
  // Optional: open devtools during development
  // mainWindow.webContents.openDevTools({ mode: 'detach' });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  // Keep app quitting behavior default for cross-platform
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// IPC handler for toggling transparency
const { ipcMain } = require('electron');

ipcMain.handle('toggle-transparency', () => {
  if (mainWindow) {
    isTransparent = !isTransparent;
    
    // Get current window position and size
    const bounds = mainWindow.getBounds();
    
    // Close current window
    mainWindow.close();
    
    // Create new window with updated transparency
    mainWindow = new BrowserWindow({
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      frame: false,
      alwaysOnTop: true,
      transparent: isTransparent,
      resizable: false,
      skipTaskbar: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false
      }
    });
    
    mainWindow.loadFile('index.html');
    
    return isTransparent;
  }
  return false;
});
