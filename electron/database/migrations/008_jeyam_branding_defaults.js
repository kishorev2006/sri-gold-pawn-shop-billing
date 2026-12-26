/**
 * Migration 008: Set Jeyam Adagu Viyaparam Branding Defaults
 * Target Version: 8
 *
 * Safely replaces unmodified placeholder shop defaults ("Sri Gold Pawn Shop",
 * "Tirunelveli", etc.) and fills blank Tamil shop name / proprietor / license
 * fields from the client's physical receipt. Leaves any user-customized values
 * untouched. Does NOT modify customer, loan, payment, or quick_receipt rows.
 */

const TARGET_VERSION = 8;

function replaceIfMatch(db, key, matchValues, newValue) {
  const row = db.prepare(`SELECT value FROM app_settings WHERE key = ?`).get(key);
  if (!row) {
    db.prepare(`INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)`).run(key, newValue);
    return;
  }
  const current = (row.value || '').trim();
  if (matchValues.includes(current)) {
    db.prepare(`UPDATE app_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?`).run(newValue, key);
  }
}

function up(db) {
  replaceIfMatch(db, 'shop_name', ['', 'Sri Gold Pawn Shop', 'SRI GOLD PAWN SHOP', 'SRI GOLD PAWN BROKERS'], 'Jeyam Adagu Viyaparam');
  replaceIfMatch(db, 'shop_name_ta', ['', 'ஸ்ரீ கோல்ட் அடகு கடை'], 'ஜெயம் அடகு வியாபாரம்');
  replaceIfMatch(db, 'shop_tagline', ['', 'Trusted Gold Loan & Pawn Services'], 'Gold & Silver Pawn Broker Services');
  replaceIfMatch(db, 'shop_address', ['', '124, Main Road, Tirunelveli, Tamil Nadu - 627001', '123, Bazaar Street, Tirunelveli - 627001'], '3, Savukkai Amman Kovil Street, Eral, Siruthondanallur, Tamil Nadu');
  replaceIfMatch(db, 'proprietor_name', [''], 'திரு. M. ரவிவர்மா');
  replaceIfMatch(db, 'shop_license_no', ['', 'TN/TNV/PB-4589/2022'], 'L.No.2/13');
  replaceIfMatch(
    db,
    'receipt_footer_notes',
    ['', 'Pledged ornaments can be redeemed upon full repayment of principal and accrued interest.'],
    'மூன்று மாதத்திற்கு ஒருமுறை வட்டி கட்டி புதுப்பிக்க வேண்டும். (Interest must be paid and renewed every 3 months.)'
  );
}

module.exports = {
  targetVersion: TARGET_VERSION,
  up
};
