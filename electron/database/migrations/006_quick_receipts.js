/**
 * Migration 006: Quick / Immediate Receipts for Existing Borrowers
 * Target Version: 6
 *
 * Adds:
 * 1. Sequence 'quick_receipt' with prefix 'QRCP-' and 4-digit padding.
 * 2. Table 'quick_receipts' for recording immediate interest, principal, penalty,
 *    or settlement receipts for existing borrowers whose loans are not yet entered
 *    in the main customers/loans tables.
 */

const TARGET_VERSION = 6;

function up(db) {
  // 1. Seed sequence row for gap-free quick receipt numbering (QRCP-0001, ...)
  db.prepare(`
    INSERT OR IGNORE INTO sequences (name, prefix, current_value, padding)
    VALUES ('quick_receipt', 'QRCP-', 0, 4)
  `).run();

  // 2. Create quick_receipts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS quick_receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT,
      customer_address TEXT,
      loan_ref TEXT,
      payment_date DATE NOT NULL,
      payment_type TEXT NOT NULL DEFAULT 'INTEREST' CHECK(payment_type IN ('INTEREST', 'PRINCIPAL', 'SETTLEMENT', 'OTHER')),
      principal_component_paise INTEGER NOT NULL DEFAULT 0 CHECK(principal_component_paise >= 0),
      interest_component_paise INTEGER NOT NULL DEFAULT 0 CHECK(interest_component_paise >= 0),
      penalty_component_paise INTEGER NOT NULL DEFAULT 0 CHECK(penalty_component_paise >= 0),
      total_amount_paise INTEGER NOT NULL CHECK(total_amount_paise > 0),
      payment_mode TEXT NOT NULL DEFAULT 'CASH' CHECK(payment_mode IN ('CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE')),
      reference_txn_id TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT chk_quick_receipt_sum CHECK(total_amount_paise = (principal_component_paise + interest_component_paise + penalty_component_paise))
    );

    CREATE INDEX IF NOT EXISTS idx_quick_receipts_number ON quick_receipts(receipt_number);
    CREATE INDEX IF NOT EXISTS idx_quick_receipts_date ON quick_receipts(payment_date);
    CREATE INDEX IF NOT EXISTS idx_quick_receipts_customer_name ON quick_receipts(customer_name);
    CREATE INDEX IF NOT EXISTS idx_quick_receipts_customer_phone ON quick_receipts(customer_phone);
    CREATE INDEX IF NOT EXISTS idx_quick_receipts_loan_ref ON quick_receipts(loan_ref);
  `);
}

module.exports = {
  targetVersion: TARGET_VERSION,
  up
};
