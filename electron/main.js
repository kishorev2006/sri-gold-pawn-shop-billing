const { app, BrowserWindow } = require('electron');
const path = require('path');
const { initDatabase, closeDatabase } = require('./database/connection');
const { registerIpcHandlers } = require('./ipc');

const http = require('http');
const fs = require('fs');

let mainWindow = null;

function isDevMode() {
  return process.env.NODE_ENV === 'development' || (app && !app.isPackaged);
}

function checkViteReady(host = '127.0.0.1', port = 5173) {
  return new Promise((resolve) => {
    const req = http.get({ host, port, path: '/' }, (res) => {
      resolve(true);
    });
    req.on('error', () => {
      resolve(false);
    });
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function loadApplication(window) {
  const distPath = path.join(__dirname, '../dist/index.html');
  const hasDist = fs.existsSync(distPath);

  let isViteUp = await checkViteReady('127.0.0.1', 5173);
  if (!isViteUp) {
    isViteUp = await checkViteReady('localhost', 5173);
  }

  // If in dev mode and Vite not ready immediately, wait a few seconds in case Vite is still booting
  if (!isViteUp && isDevMode()) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      console.log(`[Electron Main] Waiting for Vite server... attempt ${attempt}/4`);
      await new Promise((r) => setTimeout(r, 750));
      isViteUp = await checkViteReady('127.0.0.1', 5173) || await checkViteReady('localhost', 5173);
      if (isViteUp) break;
    }
  }

  if (isViteUp) {
    console.log('[Electron Main] Vite server detected. Loading http://localhost:5173');
    window.loadURL('http://localhost:5173');
  } else if (hasDist) {
    console.log('[Electron Main] Vite server not active. Loading pre-built bundle from:', distPath);
    window.loadFile(distPath);
  } else {
    console.log('[Electron Main] Dist not found, attempting http://localhost:5173 as last resort');
    window.loadURL('http://localhost:5173');
  }
}

function createWindow() {
  console.log('[Electron Main] Creating browser window...');
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    title: 'Sri Gold Pawn Shop Billing',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  loadApplication(mainWindow);

  mainWindow.webContents.on('did-finish-load', () => {
    console.log('[Electron Main] Page loaded successfully');
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Renderer Console] ${message}`);
  });

  let hasFallenBack = false;
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('[Electron Main] Failed to load URL:', validatedURL, errorCode, errorDescription);
    const distPath = path.join(__dirname, '../dist/index.html');
    if (!hasFallenBack && validatedURL.includes('5173') && fs.existsSync(distPath)) {
      hasFallenBack = true;
      console.log('[Electron Main] Falling back to pre-built dist/index.html after load failure...');
      mainWindow.loadFile(distPath);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Set custom userData path for deterministic DB location
  try {
    const customUserData = path.join(app.getPath('appData'), 'sri-gold-pawn-shop-billing');
    app.setPath('userData', customUserData);
  } catch (e) {
    console.error('[Electron Main] Could not set custom userData path:', e);
  }

  // Initialize Database before launching window
  try {
    initDatabase();
  } catch (error) {
    console.error('[Electron Main] Database initialization failed:', error);
  }

  // Register IPC Handlers
  registerIpcHandlers();

  // Create Window
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    closeDatabase();
    app.quit();
  }
});
