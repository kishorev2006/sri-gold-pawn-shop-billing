# SQLITE DATABASE ARCHITECTURE & SCHEMA AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `electron/database/connection.js`, `schema.js`, migrations 002–005  
**Auditor Classification:** P1 – Database Engineering & Integrity Audit

---

### 1. Database Connection & Environment Isolation

**Source File:** [`electron/database/connection.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/connection.js)

#### Path Resolution Logic:
1. **LIVE Database:**
   - Path resolved via `app.getPath('appData')`:
     `C:\Users\Kishore\AppData\Roaming\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite`
   - Automatically creates parent directory if it does not exist (`fs.mkdirSync(liveDir, { recursive: true })`).
2. **TEST Database:**
   - Path resolved via `app.getPath('desktop')` or `process.env.TEST_DB_PATH`:
     `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite`
   - Guarded by safety rule (lines 86–97): If `isTest` is true and test path cannot be determined or directory does not exist, it throws an error immediately rather than falling back to the LIVE database.
3. **Runtime SQLite Pragmas:**
   ```javascript
   dbInstance.pragma('journal_mode = WAL');
   dbInstance.pragma('foreign_keys = ON');
   ```
   - **WAL Mode (`journal_mode = WAL`):** Enables non-blocking concurrent reads while writes are occurring. Crucial for fast desktop dashboard metrics during loan creation.
   - **Foreign Keys (`foreign_keys = ON`):** Enforces relational integrity across parent/child records (e.g. preventing orphan `loan_items` or `payments` if a parent loan is deleted).

---

### 2. Schema Versioning & Migration Engine

**Source File:** [`electron/database/schema.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/schema.js)

- **Target Schema Version:** `TARGET_SCHEMA_VERSION = 5`
- **Version Tracking Table:** `_schema_meta` (`key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at DATETIME`)
- **Baseline Handling:** Fresh databases are stamped with baseline version 1 and upgraded through migrations 002, 003, 004, 005 sequentially.

#### Migration Inventory:
| Migration | Target Version | Primary Responsibilities | Safety Mechanisms |
|---|---|---|---|
| `002_business_schema.js` | 2 | Creates base tables: `sequences`, `customers`, `ornament_master`, `loans`, `loan_items`, `payments`, `audit_logs`. Seeds default sequences and 10 ornaments. | Uses `CREATE TABLE IF NOT EXISTS` and `INSERT OR IGNORE`. |
| `003_enhanced_loans.js` | 3 | Adds `loan_status_history` audit table. Migrates ornament weights from grams to integer milligrams. | Wraps table creation and data migration in atomic transaction. |
| `004_settings_and_backups.js`| 4 | Adds `app_settings` key-value store with default shop branding. Adds `backup_history` audit table. | Idempotent table creation. |
| `005_loan_types_and_payments.js`| 5 | Rebuilds `loans` table to introduce `loan_type` ('FIXED' vs 'OPEN'), `interest_type` ('MONTHLY' vs 'WEEKLY'), and `chk_fixed_due_date` constraint. Adds `payment_type` to `payments`. | Follows official SQLite 12-step table recreation pattern with `foreign_keys = OFF` during table rebuild. |

---

### 3. Gap-Free Sequence Generator

**Source File:** [`electron/database/schema.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/schema.js) (Lines 94–117)

```javascript
function getNextSequence(db, name) {
  const getSeqTx = db.transaction(() => {
    const update = db.prepare(`
      UPDATE sequences
      SET current_value = current_value + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE name = ?
    `).run(name);

    if (update.changes === 0) {
      throw new Error(`Sequence '${name}' not found.`);
    }

    const row = db.prepare(`
      SELECT prefix, current_value, padding
      FROM sequences
      WHERE name = ?
    `).get(name);

    return `${row.prefix}${String(row.current_value).padStart(row.padding, '0')}`;
  });

  return getSeqTx();
}
```

#### Evaluation:
- **Atomicity:** Entire read-increment-format operation is wrapped in a discrete SQLite transaction (`db.transaction`).
- **Gap-Free Guarantee:** Sequential counter increases monotonically. If the enclosing transaction rolls back (e.g. loan item validation failure), SQLite transaction rollback rolls back the sequence number.
- **Prefixes:**
  - `'customer'` $\rightarrow$ `CUST-0001`
  - `'loan'` $\rightarrow$ `L-0001`
  - `'receipt'` $\rightarrow$ `RCP-0001`

---

### 4. Relational Constraints & Data Types

1. **Integer Money Representation:**
   All monetary amounts are stored as integer **paise** ($1\text{ Rupee} = 100\text{ paise}$):
   - `loans.principal_amount_paise INTEGER CHECK(principal_amount_paise > 0)`
   - `payments.total_amount_paise INTEGER CHECK(total_amount_paise > 0)`
   - `payments.principal_component_paise INTEGER CHECK(principal_component_paise >= 0)`
   - `payments.interest_component_paise INTEGER CHECK(interest_component_paise >= 0)`
   - `payments.penalty_component_paise INTEGER CHECK(penalty_component_paise >= 0)`
2. **Integer Weight Representation:**
   All ornament weights are stored as integer **milligrams** ($1\text{ gram} = 1,000\text{ mg}$):
   - `loan_items.gross_weight_mg INTEGER CHECK(gross_weight_mg > 0)`
   - `loan_items.stone_weight_mg INTEGER CHECK(stone_weight_mg >= 0)`
   - `loan_items.net_weight_mg INTEGER CHECK(net_weight_mg > 0 AND net_weight_mg <= gross_weight_mg)`
3. **Maturity Date Conditional Constraint:**
   `CONSTRAINT chk_fixed_due_date CHECK((loan_type = 'OPEN') OR (loan_type = 'FIXED' AND due_date IS NOT NULL AND due_date != ''))`
   Ensures FIXED maturity loans cannot be inserted without a valid due date, while OPEN loans permit flexible repayment.

