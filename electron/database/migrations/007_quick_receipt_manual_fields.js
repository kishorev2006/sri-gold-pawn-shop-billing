/**
 * Migration 007: Manual Pawn Receipt Fields for Quick / Immediate Receipts
 * Target Version: 7
 *
 * Adds optional attributes matching the physical pawn receipt format:
 * - pledge_date (original slip Date)
 * - metal_type (GOLD / SILVER / OTHER)
 * - ornament_description (Row 3 item description & count)
 * - gross_weight_mg (Row 3 G.W. in milligrams)
 * - net_weight_mg (Row 3 N.W. in milligrams)
 * - original_principal_paise (Row 2 original loan principal on old slip)
 * - estimated_value_paise (Row 4 current market value)
 * - due_date (Row 5 renewal / 1-year redemption date)
 * - surety_name (Row 7 guarantor / surety)
 *
 * Also seeds optional app_settings keys (empty strings so existing settings are untouched).
 */

const TARGET_VERSION = 7;

function addColumnIfMissing(db, tableName, columnName, definition) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all().map((c) => c.name);
  if (!cols.includes(columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition};`);
  }
}

function up(db) {
  addColumnIfMissing(db, 'quick_receipts', 'pledge_date', 'DATE');
  addColumnIfMissing(db, 'quick_receipts', 'metal_type', "TEXT NOT NULL DEFAULT 'GOLD' CHECK(metal_type IN ('GOLD', 'SILVER', 'OTHER'))");
  addColumnIfMissing(db, 'quick_receipts', 'ornament_description', 'TEXT');
  addColumnIfMissing(db, 'quick_receipts', 'gross_weight_mg', 'INTEGER CHECK(gross_weight_mg IS NULL OR gross_weight_mg >= 0)');
  addColumnIfMissing(db, 'quick_receipts', 'net_weight_mg', 'INTEGER CHECK(net_weight_mg IS NULL OR net_weight_mg >= 0)');
  addColumnIfMissing(db, 'quick_receipts', 'original_principal_paise', 'INTEGER CHECK(original_principal_paise IS NULL OR original_principal_paise >= 0)');
  addColumnIfMissing(db, 'quick_receipts', 'estimated_value_paise', 'INTEGER CHECK(estimated_value_paise IS NULL OR estimated_value_paise >= 0)');
  addColumnIfMissing(db, 'quick_receipts', 'due_date', 'DATE');
  addColumnIfMissing(db, 'quick_receipts', 'surety_name', 'TEXT');

  const seedSetting = db.prepare(`
    INSERT OR IGNORE INTO app_settings (key, value)
    VALUES (?, ?)
  `);
  seedSetting.run('shop_name_ta', '');
  seedSetting.run('proprietor_name', '');
  seedSetting.run('shop_license_no', '');
  seedSetting.run('shop_gstin', '');
}

module.exports = {
  targetVersion: TARGET_VERSION,
  up
};
