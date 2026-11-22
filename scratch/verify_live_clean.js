const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.env.APPDATA, 'sri-gold-pawn-shop-billing', 'sri_gold_pawn_shop.sqlite');
const db = new Database(dbPath, { readonly: true });

const custCount = db.prepare('SELECT count(*) as count FROM customers').get().count;
const loanCount = db.prepare('SELECT count(*) as count FROM loans').get().count;
const paymentCount = db.prepare('SELECT count(*) as count FROM payments').get().count;
const ornamentCount = db.prepare('SELECT count(*) as count FROM ornament_master').get().count;
const sequenceCount = db.prepare('SELECT count(*) as count FROM sequences').get().count;
const settingsCount = db.prepare('SELECT count(*) as count FROM app_settings').get().count;

console.log('LIVE DATABASE RECORD AUDIT:');
console.log('Customers count:', custCount);
if (custCount > 0) {
  console.log('Customer detail:', JSON.stringify(db.prepare('SELECT id, customer_code, name, phone, created_at FROM customers').all()));
}
console.log('Loans count:', loanCount);
console.log('Payments count:', paymentCount);
console.log('Ornament Master count (seed catalog):', ornamentCount);
console.log('Sequences count:', sequenceCount);
console.log('Settings count:', settingsCount);

db.close();

