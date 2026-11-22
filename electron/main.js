const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { initDatabase, closeDatabase, isTestMode, getAppEnv, getDatabasePath } = require('./database/connection');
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
  const isTest = isTestMode();
  const windowTitle = isTest 
    ? 'Sri Gold Pawn Shop Billing [TEST DATABASE]' 
    : 'Sri Gold Pawn Shop Billing';

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    title: windowTitle,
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

function logStartup(level, message) {
  try {
    const isTest = isTestMode();
    const appDataPath = (app && typeof app.getPath === 'function') ? app.getPath('appData') : (process.env.APPDATA || '');
    const folderName = isTest ? 'sri-gold-pawn-shop-billing-testing' : 'sri-gold-pawn-shop-billing';
    const logDir = path.join(appDataPath, folderName);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    const logFilePath = path.join(logDir, 'startup.log');
    const timestamp = new Date().toISOString();
    const sanitizedMsg = String(message).replace(/[\r\n]+/g, ' ');
    fs.appendFileSync(logFilePath, `[${timestamp}] [${level}] ${sanitizedMsg}\n`, 'utf8');
  } catch (e) {
    console.error('[Startup Log Error]:', e);
  }
}

app.whenReady().then(() => {
  const isTest = isTestMode();
  const envLabel = isTest ? 'TEST' : 'LIVE';
  console.log(`[Electron Main] Starting application in ${envLabel} mode (APP_ENV: ${process.env.APP_ENV || 'undefined'})`);

  // Set custom userData path for deterministic DB location
  try {
    const appDataPath = app.getPath('appData');
    const folderName = isTest ? 'sri-gold-pawn-shop-billing-testing' : 'sri-gold-pawn-shop-billing';
    const customUserData = path.join(appDataPath, folderName);
    app.setPath('userData', customUserData);
    console.log(`[Electron Main] UserData path configured to: ${customUserData}`);
  } catch (e) {
    console.error('[Electron Main] Could not set custom userData path:', e);
  }

  logStartup('INFO', `Starting application (version: 1.0.0, packaged: ${Boolean(app && app.isPackaged)}, mode: ${envLabel})`);

  // Initialize Database before launching window and serving IPC requests
  let dbInitialized = false;
  try {
    initDatabase();
    dbInitialized = true;
    console.log(`[Electron Main] Database initialized successfully in ${envLabel} mode at: ${getDatabasePath()}`);
    logStartup('INFO', `Database successfully initialized in ${envLabel} mode at: ${getDatabasePath()}`);
  } catch (error) {
    const safeErrorMsg = error && error.message ? error.message : 'Unknown database initialization error';
    console.error(`[Electron Main Fatal] Database initialization failed in ${envLabel} mode:`, safeErrorMsg);
    logStartup('FATAL', `Database initialization failed in ${envLabel} mode: ${safeErrorMsg}`);

    dialog.showErrorBox(
      'Sri Gold Pawn Shop — Database Initialization Error',
      `The application could not initialize the ${envLabel} database.\n\n` +
      `Error: ${safeErrorMsg}\n\n` +
      `Target Path: ${getDatabasePath() || 'Unresolved'}\n\n` +
      `The application cannot continue and will now close safely.`
    );

    app.quit();
    return;
  }

  // Register IPC Handlers after database initialization attempt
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
