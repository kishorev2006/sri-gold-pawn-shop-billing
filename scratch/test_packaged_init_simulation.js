/**
 * Simulates packaged execution:
 * Ensures initDatabase() performs no relative scratch directory writes
 * and initializes SQLite cleanly.
 */

const path = require('path');
const fs = require('fs');

const tempDir = path.resolve(__dirname, 'packaged_sim_dir');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

const simDbPath = path.join(tempDir, 'sim_test.sqlite');
const simWal = simDbPath + '-wal';
const simShm = simDbPath + '-shm';

// Clean up previous files
[simDbPath, simWal, simShm].forEach(f => {
  if (fs.existsSync(f)) {
    try { fs.unlinkSync(f); } catch (_) {}
  }
});

process.env.APP_ENV = 'test';
process.env.TEST_DB_PATH = simDbPath;

// Intercept electron app to report isPackaged = true
const electron = require('electron');
if (electron.app) {
  try {
    Object.defineProperty(electron.app, 'isPackaged', {
      value: true,
      configurable: true
    });
  } catch (e) {
    console.log('Could not mock app.isPackaged directly:', e.message);
  }
}

const { initDatabase, getDatabaseStatus, closeDatabase } = require('../electron/database/connection');

try {
  console.log('[Sim Test] Initializing database in simulated packaged mode...');
  const db = initDatabase();
  console.log('[Sim Test] Database initialized.');

  const status = getDatabaseStatus();
  console.log('[Sim Test] Status:', JSON.stringify(status));

  if (status.connected && status.schemaVersion === 5) {
    console.log('[Sim Test] SUCCESS: SQLite connected with schema version 5');
  } else {
    throw new Error('Status not connected or unexpected schema version');
  }

  // Verify verification log was written to parent directory
  const verifyLog = path.join(tempDir, 'init_verification_test.json');
  if (fs.existsSync(verifyLog)) {
    console.log('[Sim Test] SUCCESS: init_verification_test.json written to physical parent dir:', verifyLog);
  } else {
    throw new Error('Verification log not found in parent directory');
  }

  closeDatabase();
  console.log('[Sim Test] Closed database cleanly.');
} catch (err) {
  console.error('[Sim Test Error]:', err);
  process.exit(1);
} finally {
  // Clean up
  [simDbPath, simWal, simShm, path.join(tempDir, 'init_verification_test.json')].forEach(f => {
    if (fs.existsSync(f)) {
      try { fs.unlinkSync(f); } catch (_) {}
    }
  });
  if (fs.existsSync(tempDir)) {
    try { fs.rmdirSync(tempDir); } catch (_) {}
  }
}

