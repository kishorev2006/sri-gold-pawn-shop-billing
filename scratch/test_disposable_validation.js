/**
 * Phase 6 Bugfix Validation Script
 * Tests:
 * 1. Database initialization without any ASAR / scratchDir mkdir errors.
 * 2. getDatabaseStatus() returns connected: true, schemaVersion 5.
 * 3. Dashboard metrics logic executes cleanly.
 * 4. Customer create & retrieve.
 * 5. Loan create & retrieve.
 * 6. Close database and reopen to test persistence.
 * Uses a completely isolated disposable database path.
 */

const path = require('path');
const fs = require('fs');

const disposableDbPath = path.resolve(__dirname, 'disposable_validation_test.sqlite');
const disposableWal = disposableDbPath + '-wal';
const disposableShm = disposableDbPath + '-shm';

// Clean up any prior disposable test files
[disposableDbPath, disposableWal, disposableShm].forEach(f => {
  if (fs.existsSync(f)) {
    try { fs.unlinkSync(f); } catch (_) {}
  }
});

// Set TEST environment to use disposable path
process.env.APP_ENV = 'test';
process.env.TEST_DB_PATH = disposableDbPath;

console.log('[Test Suite] Starting disposable database validation...');
console.log('[Test Suite] Target disposable path:', disposableDbPath);

const { 
  initDatabase, 
  getDb, 
  getDatabaseStatus, 
  closeDatabase, 
  isTestMode 
} = require('../electron/database/connection');

let testResults = [];

function assert(description, condition, details = '') {
  if (condition) {
    console.log(`  PASS: ${description}`);
    testResults.push({ description, pass: true });
  } else {
    console.error(`  FAIL: ${description} ${details}`);
    testResults.push({ description, pass: false, details });
  }
}

try {
  // Test 1: Verify test mode detection
  assert('isTestMode returns true', isTestMode() === true);

  // Test 2: initDatabase executes cleanly
  const db = initDatabase();
  assert('initDatabase returns db instance', db !== null && typeof db.prepare === 'function');

  // Test 3: getDatabaseStatus() returns connected: true and schemaVersion: 5
  const status = getDatabaseStatus();
  assert('status.connected is true', status.connected === true);
  assert('status.schemaVersion is 5', status.schemaVersion === 5);
  assert('status.path matches disposableDbPath', status.path === disposableDbPath);

  // Test 4: Dashboard metrics logic executes without errors
  const today = new Date().toISOString().split('T')[0];
  const custCountRow = db.prepare(`SELECT COUNT(*) AS total_customers FROM customers`).get();
  assert('Total customers count executes', typeof custCountRow.total_customers === 'number');

  const activeLoansRow = db.prepare(`SELECT COUNT(*) AS count FROM loans WHERE status = 'ACTIVE'`).get();
  assert('Active loans count executes', typeof activeLoansRow.count === 'number');

  // Test 5: Customer Creation and Retrieval
  const custStmt = db.prepare(`
    INSERT INTO customers (customer_code, name, phone, address, city, id_proof_type, id_proof_number)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const custRes = custStmt.run('CUST-DISP-001', 'Disposable Test User', '9876543210', '123 Test Street', 'Tirunelveli', 'AADHAAR', '123456789012');
  const customerId = custRes.lastInsertRowid;
  assert('Customer inserted with valid ID', customerId > 0);

  const fetchCust = db.prepare(`SELECT * FROM customers WHERE id = ?`).get(customerId);
  assert('Customer retrieved successfully', fetchCust && fetchCust.name === 'Disposable Test User' && fetchCust.customer_code === 'CUST-DISP-001');

  // Test 6: Loan Creation and Retrieval
  const loanStmt = db.prepare(`
    INSERT INTO loans (
      loan_number, customer_id, loan_date, principal_amount_paise, 
      monthly_interest_rate_basis_points, monthly_interest_rate_pct, term_months, 
      due_date, status, total_gross_weight_mg, total_net_weight_mg, total_item_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const loanRes = loanStmt.run(
    'LN-DISP-001', customerId, '2026-11-05', 5000000, 
    150, 1.5, 12, 
    '2027-11-05', 'ACTIVE', 10000, 9500, 1
  );
  const loanId = loanRes.lastInsertRowid;
  assert('Loan created with valid ID', loanId > 0);

  const fetchLoan = db.prepare(`SELECT * FROM loans WHERE id = ?`).get(loanId);
  assert('Loan retrieved successfully', fetchLoan && fetchLoan.loan_number === 'LN-DISP-001' && fetchLoan.principal_amount_paise === 5000000);

  // Test 7: Persistence after close and reopen
  console.log('[Test Suite] Testing persistence after close and reopen...');
  closeDatabase();
  assert('closeDatabase reset status.connected', getDatabaseStatus().connected === false);

  // Re-open
  const db2 = initDatabase();
  assert('Database reopened successfully', db2 !== null);
  const status2 = getDatabaseStatus();
  assert('Reopened status.connected is true', status2.connected === true);

  const persistedCust = db2.prepare(`SELECT * FROM customers WHERE id = ?`).get(customerId);
  assert('Customer persists across restart', persistedCust && persistedCust.name === 'Disposable Test User');

  const persistedLoan = db2.prepare(`SELECT * FROM loans WHERE id = ?`).get(loanId);
  assert('Loan persists across restart', persistedLoan && persistedLoan.loan_number === 'LN-DISP-001');

  closeDatabase();
  console.log('[Test Suite] Persistence confirmed.');

} catch (err) {
  console.error('[Test Suite Error]:', err);
  assert('Test suite execution without fatal errors', false, err.message);
} finally {
  // Clean up disposable database files
  [disposableDbPath, disposableWal, disposableShm].forEach(f => {
    if (fs.existsSync(f)) {
      try { fs.unlinkSync(f); } catch (_) {}
    }
  });
  console.log('[Test Suite] Disposable files cleaned up.');
}

const allPassed = testResults.every(r => r.pass);
console.log(`\n========================================`);
console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${testResults.filter(r => r.pass).length} | FAILED: ${testResults.filter(r => !r.pass).length}`);
console.log(`OVERALL RESULT: ${allPassed ? 'ALL PASS' : 'FAILURES DETECTED'}`);
console.log(`========================================\n`);

process.exit(allPassed ? 0 : 1);
