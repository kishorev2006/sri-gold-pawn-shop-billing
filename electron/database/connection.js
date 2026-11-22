const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');
const { initializeSchema } = require('./schema');

let dbInstance = null;
let dbPath = null;
let initStatus = {
  connected: false,
  mode: 'LIVE',
  path: null,
  schemaVersion: null,
  error: null
};

/**
 * Resolves active application mode ('live' | 'test').
 * Defaults to 'live' if APP_ENV is undefined or empty.
 */
function getAppEnv() {
  const rawEnv = (process.env.APP_ENV || 'live').trim().toLowerCase();
  if (rawEnv === 'test' || rawEnv === 'testing') {
    return 'test';
  }
  return 'live';
}

/**
 * Returns true if running in TEST mode.
 */
function isTestMode() {
  return getAppEnv() === 'test';
}

/**
 * Resolves the deterministic LIVE database path.
 * Target: C:\Users\Kishore\AppData\Roaming\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite
 */
function getLiveDatabasePath() {
  if (app && typeof app.getPath === 'function') {
    try {
      const appData = app.getPath('appData');
      if (appData) {
        return path.join(appData, 'sri-gold-pawn-shop-billing', 'sri_gold_pawn_shop.sqlite');
      }
    } catch (e) {
      // fallback
    }
  }

  const appData = process.env.APPDATA || (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'AppData', 'Roaming') : null);
  if (appData) {
    return path.join(appData, 'sri-gold-pawn-shop-billing', 'sri_gold_pawn_shop.sqlite');
  }

  return path.join(__dirname, '../../data', 'sri_gold_pawn_shop.sqlite');
}

/**
 * Resolves the deterministic TEST database path.
 * Target: C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite
 */
function getTestDatabasePath() {
  if (process.env.TEST_DB_PATH && process.env.TEST_DB_PATH.trim()) {
    return path.resolve(process.env.TEST_DB_PATH.trim());
  }

  const desktopDir = (app && typeof app.getPath === 'function')
    ? app.getPath('desktop')
    : (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'OneDrive', 'Desktop') : null);

  if (desktopDir && fs.existsSync(desktopDir)) {
    return path.join(desktopDir, 'sri_gold_pawn_shop_testing.sqlite');
  }

  return 'C:\\Users\\Kishore\\OneDrive\\Desktop\\sri_gold_pawn_shop_testing.sqlite';
}

function initDatabase() {
  try {
    const isTest = isTestMode();
    const activeEnv = isTest ? 'TEST' : 'LIVE';
    console.log(`[Database] Initializing connection in ${activeEnv} mode...`);

    if (isTest) {
      // STRICT TEST MODE: Never open or fall back to LIVE database
      const testPath = getTestDatabasePath();
      if (!testPath || typeof testPath !== 'string') {
        throw new Error('[Database Safety Guard] TEST mode active but unable to determine test database path. Refusing to connect or fall back to LIVE database.');
      }

      const testDir = path.dirname(testPath);
      if (!fs.existsSync(testDir)) {
        throw new Error(`[Database Safety Guard] Target test database directory does not exist: "${testDir}". Refusing to connect or fall back to LIVE database.`);
      }

      dbPath = testPath;
    } else {
      // LIVE MODE: Deterministic live database path (AppData/Roaming/sri-gold-pawn-shop-billing)
      const livePath = getLiveDatabasePath();
      const liveDir = path.dirname(livePath);

      if (!fs.existsSync(liveDir)) {
        fs.mkdirSync(liveDir, { recursive: true });
      }

      dbPath = livePath;
    }

    console.log(`[Database Mode] Active mode: ${activeEnv}`);
    console.log(`[Database] Resolved database path: ${dbPath}`);

    // Connect to SQLite
    dbInstance = new Database(dbPath, { verbose: null });
    
    // Enable PRAGMA foreign keys & WAL mode for offline desktop efficiency
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');

    // Run schema initialization
    const schemaInfo = initializeSchema(dbInstance);

    initStatus = {
      connected: true,
      mode: activeEnv,
      path: dbPath,
      schemaVersion: schemaInfo.version,
      error: null
    };

    console.log(`[Database] SQLite connected successfully at: ${dbPath} (${activeEnv} mode)`);
    
    // Write verification status log for empirical audit
    try {
      const parentDir = path.dirname(dbPath);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      const logFileName = isTest ? 'init_verification_test.json' : 'init_verification.json';
      const localVerifyLog = path.join(parentDir, logFileName);
      fs.writeFileSync(localVerifyLog, JSON.stringify(initStatus, null, 2), 'utf8');

      // Only write to scratch/ in development mode if not packaged and scratch directory physically exists
      const isPackaged = app && app.isPackaged;
      if (!isPackaged) {
        const scratchDir = path.join(__dirname, '../../scratch');
        if (fs.existsSync(scratchDir)) {
          const verifyLogPath = path.join(scratchDir, logFileName);
          fs.writeFileSync(verifyLogPath, JSON.stringify(initStatus, null, 2), 'utf8');
        }
      }
    } catch (e) {
      console.error('Failed to write verify log:', e);
    }

    return dbInstance;
  } catch (err) {
    console.error('[Database] Connection error:', err);
    initStatus = {
      connected: false,
      mode: isTestMode() ? 'TEST' : 'LIVE',
      path: dbPath,
      schemaVersion: null,
      error: err.message
    };

    // Safe error logging to physical directory
    try {
      if (dbPath) {
        const parentDir = path.dirname(dbPath);
        if (fs.existsSync(parentDir)) {
          const logFileName = isTestMode() ? 'init_verification_test.json' : 'init_verification.json';
          fs.writeFileSync(path.join(parentDir, logFileName), JSON.stringify(initStatus, null, 2), 'utf8');
        }
      }
    } catch (_) {}

    throw err;
  }
}

function getDb() {
  if (!dbInstance) {
    throw new Error('Database has not been initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

function getDatabaseStatus() {
  return initStatus;
}

function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    initStatus.connected = false;
  }
}

function getDatabasePath() {
  return dbPath;
}

module.exports = {
  initDatabase,
  getDb,
  getDatabaseStatus,
  getDatabasePath,
  closeDatabase,
  getAppEnv,
  isTestMode,
  getLiveDatabasePath,
  getTestDatabasePath
};
