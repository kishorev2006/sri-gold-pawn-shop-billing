# Database Architecture & Schema Documentation

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Database Engine:** SQLite 3 (Driver: `better-sqlite3` v11.10.0, declared `^11.8.0`)  
**Active Schema Version:** 5  
**Document Type:** Complete Relational Schema & Storage Specification  

---

## 1. Physical Database Paths & Storage Architecture

The application enforces strict physical separation between the **LIVE** production database and the **TEST** development database.

| Environment | Purpose | Exact Physical File Path | Parent Folder |
| :--- | :--- | :--- | :--- |
| **LIVE Mode** | Production shop transactions | `C:\Users\Kishore\AppData\Roaming\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite` | `%APPDATA%\sri-gold-pawn-shop-billing\` |
| **TEST Mode** | Development & quality testing | `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite` | `C:\Users\Kishore\OneDrive\Desktop\` |
| **LIVE Backups** | Production database snapshots | `%APPDATA%\sri-gold-pawn-shop-billing\backups\sri_gold_backup_YYYY-MM-DD-HH-mm-ss.sqlite` | `%APPDATA%\sri-gold-pawn-shop-billing\backups\` |
| **TEST Backups** | Test database snapshots | `C:\Users\Kishore\OneDrive\Desktop\sri_gold_testing_backups\sri_gold_test_backup_YYYY-MM-DD-HH-mm-ss.sqlite` | `C:\Users\Kishore\OneDrive\Desktop\sri_gold_testing_backups\` |

### Associated SQLite Runtime Files
When the database is open in Write-Ahead Logging (WAL) mode, SQLite creates two transient helper files in the same directory:
* `*.sqlite-wal`: The Write-Ahead Log containing committed transactions awaiting checkpointing.
* `*.sqlite-shm`: The shared-memory index file used for coordinated concurrent access.
* **Important:** These files must never be deleted manually while SQLite connections are open.

---

## 2. Connection Logic & Runtime Pragmas

### 2.1 Connection Factory (`electron/database/connection.js`)
When `initDatabase()` is called:
1. Evaluates `APP_ENV`. If equal to `'test'`, switches to **TEST mode**; otherwise defaults to **LIVE mode**.
2. Resolves the database path. In LIVE mode, creates the parent directory under `%APPDATA%` if it does not already exist.
3. In TEST mode, validates that the target test directory exists. If invalid, aborts immediately with a fatal error to prevent any accidental fallback to the LIVE database.
4. Opens the database connection using `new Database(dbPath)`.
5. Executes essential SQLite performance and integrity pragmas:
   ```sql
   PRAGMA journal_mode = WAL;
   PRAGMA foreign_keys = ON;
   ```
6. Executes `initializeSchema(db)` to ensure all 5 incremental migrations are applied transactionally.
7. Writes a machine-readable status file (`init_verification.json` or `init_verification_test.json`) directly into the database's physical parent folder.

---

## 3. Relational Schema Specification (11 Tables)

```mermaid
erDiagram
    CUSTOMERS ||--o{ LOANS : pledges
    CUSTOMERS ||--o{ PAYMENTS : pays
    LOANS ||--|{ LOAN_ITEMS : contains
    LOANS ||--o{ PAYMENTS : settles
    LOANS ||--o{ LOAN_STATUS_HISTORY : transitions
    ORNAMENT_MASTER ||--o{ LOAN_ITEMS : categorizes
    
    CUSTOMERS {
        int id PK
        string customer_code UK
        string name
        string phone
        string alternate_phone
        string address
        string city
        string id_proof_type
        string id_proof_number
        int is_active
        datetime created_at
        datetime updated_at
    }

    LOANS {
        int id PK
        string loan_number UK
        int customer_id FK
        int principal_amount_paise
        decimal monthly_interest_rate_pct
        string interest_type
        int interest_duration
        string loan_type
        date pledge_date
        date maturity_date
        string status
        text notes
        datetime closed_at
        datetime created_at
        datetime updated_at
    }

    LOAN_ITEMS {
        int id PK
        int loan_id FK
        string ornament_type
        string description
        int item_count
        int gross_weight_mg
        int stone_weight_mg
        int net_weight_mg
        string purity
        int estimated_value_paise
        datetime created_at
    }

    PAYMENTS {
        int id PK
        string receipt_number UK
        int loan_id FK
        date payment_date
        int total_amount_paise
        int principal_component_paise
        int interest_component_paise
        int penalty_component_paise
        string payment_type
        string payment_mode
        string reference_txn_id
        text notes
        datetime created_at
    }
```

---

### Table 1: `_schema_meta`
**Purpose:** Internal version tracking table ensuring idempotent migration execution.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `key` | `TEXT` | `PRIMARY KEY` | Metadata key identifier (e.g., `'schema_version'`). |
| `value` | `TEXT` | `NOT NULL` | Value (e.g., `'5'`). |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Timestamp of last version migration. |

---

### Table 2: `sequences`
**Purpose:** Atomic, gap-free document numbering generator for customers, loans, and receipts.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `name` | `TEXT` | `PRIMARY KEY` | Sequence identifier: `'customer'`, `'loan'`, `'receipt'`. |
| `prefix` | `TEXT` | `NOT NULL` | Document prefix: `'CUST-'`, `'L-'`, `'RCP-'`. |
| `current_value` | `INTEGER` | `NOT NULL DEFAULT 0` | Current counter integer. |
| `padding` | `INTEGER` | `NOT NULL DEFAULT 4` | Minimum digit padding width (e.g. 4 gives `0001`). |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Last updated timestamp. |

---

### Table 3: `customers`
**Purpose:** Central customer directory and Know Your Customer (KYC) identity records.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal synthetic surrogate key. |
| `customer_code` | `TEXT` | `NOT NULL UNIQUE` | Human-readable ID (e.g., `'CUST-0001'`). |
| `name` | `TEXT` | `NOT NULL` | Full customer name (supports Unicode / Tamil). |
| `phone` | `TEXT` | `NOT NULL` | 10-digit primary mobile number. |
| `alternate_phone` | `TEXT` | `NULL` | Optional secondary contact phone number. |
| `address` | `TEXT` | `NULL` | Street address. |
| `city` | `TEXT` | `NULL` | City / Town / Village. |
| `pincode` | `TEXT` | `NULL` | 6-digit postal code. |
| `id_proof_type` | `TEXT` | `NULL` | Proof type: `'AADHAAR'`, `'PAN'`, `'VOTER_ID'`, `'DRIVING_LICENSE'`. |
| `id_proof_number` | `TEXT` | `NULL` | Official identification card number. |
| `photo_path` | `TEXT` | `NULL` | Local path to customer photo image. |
| `is_active` | `INTEGER` | `NOT NULL DEFAULT 1` | Active status flag (1=Active, 0=Inactive/Deleted). |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Record creation timestamp. |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Record last updated timestamp. |

* **Indexes & Constraints:**
  * Unique constraint on `customer_code`.
  * Index on `phone` and `name` for fast partial substring search.

---

### Table 4: `loans`
**Purpose:** Gold pawn pledge contracts, terms, valuations, and status tracking.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal surrogate loan ID. |
| `loan_number` | `TEXT` | `NOT NULL UNIQUE` | Human-readable loan number (e.g., `'L-0001'`). |
| `customer_id` | `INTEGER` | `NOT NULL REFERENCES customers(id) ON DELETE RESTRICT` | Customer foreign key. Deletion blocked if active loans exist. |
| `principal_amount_paise` | `INTEGER` | `NOT NULL CHECK (principal_amount_paise > 0)` | Disbursed principal in integer paise (₹1.00 = 100 paise). |
| `monthly_interest_rate_pct` | `DECIMAL(5,2)` | `NOT NULL CHECK (monthly_interest_rate_pct >= 0)` | Monthly interest rate percentage (e.g. 1.50 = 1.5%). |
| `interest_type` | `TEXT` | `NOT NULL DEFAULT 'MONTHLY'` | Frequency: `'MONTHLY'` or `'WEEKLY'`. |
| `interest_duration` | `INTEGER` | `NOT NULL DEFAULT 12` | Agreed term duration (months or weeks). |
| `loan_type` | `TEXT` | `NOT NULL DEFAULT 'FIXED'` | Loan classification: `'FIXED'` or `'OPEN'`. |
| `pledge_date` | `DATE` | `NOT NULL` | Date ornaments were pledged (YYYY-MM-DD). |
| `maturity_date` | `DATE` | `NULL` | Statutory due date (mandatory for FIXED, nullable for OPEN). |
| `status` | `TEXT` | `NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED'))` | Current lifecycle state. |
| `notes` | `TEXT` | `NULL` | Internal notes or remarks. |
| `closed_at` | `DATETIME` | `NULL` | Timestamp when loan was fully settled and closed. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Creation timestamp. |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Update timestamp. |

* **Constraints:**
  * `chk_fixed_due_date`: Enforces that `maturity_date` must not be null when `loan_type = 'FIXED'`.
  * `chk_maturity_after_pledge`: Enforces that `maturity_date >= pledge_date` when provided.

---

### Table 5: `loan_items`
**Purpose:** Itemized gold jewelry and articles pledged under a specific pawn contract.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal item ID. |
| `loan_id` | `INTEGER` | `NOT NULL REFERENCES loans(id) ON DELETE CASCADE` | Associated loan ID. Deleted automatically if loan is purged. |
| `ornament_type` | `TEXT` | `NOT NULL` | Article type (e.g., `'Ring'`, `'Chain'`, `'Bangle'`). |
| `description` | `TEXT` | `NULL` | Specific description (e.g. `'Hallmark 916 Solitaire'`). |
| `item_count` | `INTEGER` | `NOT NULL DEFAULT 1 CHECK (item_count > 0)` | Number of identical pieces. |
| `gross_weight_mg` | `INTEGER` | `NOT NULL CHECK (gross_weight_mg > 0)` | Total weight including stones in **integer milligrams** (1g = 1000mg). |
| `stone_weight_mg` | `INTEGER` | `NOT NULL DEFAULT 0 CHECK (stone_weight_mg >= 0)` | Weight of stones/enamel in **integer milligrams**. |
| `net_weight_mg` | `INTEGER` | `NOT NULL CHECK (net_weight_mg > 0)` | Pure gold weight in milligrams ($\text{Gross} - \text{Stone}$). |
| `purity` | `TEXT` | `NOT NULL DEFAULT '22K'` | Carat purity: `'24K'`, `'22K'`, `'20K'`, `'18K'`, `'OTHER'`. |
| `estimated_value_paise` | `INTEGER` | `NOT NULL DEFAULT 0` | Shop valuation in integer paise. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Creation timestamp. |

* **Constraints:**
  * `chk_weights`: Enforces `gross_weight_mg > stone_weight_mg`.
  * `chk_net_weight`: Enforces `net_weight_mg = gross_weight_mg - stone_weight_mg`.

---

### Table 6: `payments`
**Purpose:** Transaction ledger recording partial interest, principal repayments, and full settlements.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal payment ID. |
| `receipt_number` | `TEXT` | `NOT NULL UNIQUE` | Receipt sequence number (e.g., `'RCP-0001'`). |
| `loan_id` | `INTEGER` | `NOT NULL REFERENCES loans(id) ON DELETE RESTRICT` | Pledged loan ID. |
| `payment_date` | `DATE` | `NOT NULL` | Date payment was received (YYYY-MM-DD). |
| `total_amount_paise` | `INTEGER` | `NOT NULL CHECK (total_amount_paise > 0)` | Total collected cash/digital amount in integer paise. |
| `principal_component_paise`| `INTEGER` | `NOT NULL DEFAULT 0 CHECK (principal_component_paise >= 0)` | Allocation toward loan principal balance. |
| `interest_component_paise` | `INTEGER` | `NOT NULL DEFAULT 0 CHECK (interest_component_paise >= 0)` | Allocation toward accrued interest. |
| `penalty_component_paise`  | `INTEGER` | `NOT NULL DEFAULT 0 CHECK (penalty_component_paise >= 0)` | Allocation toward late/overdue penalty fees. |
| `payment_type` | `TEXT` | `NOT NULL CHECK (payment_type IN ('INTEREST', 'PRINCIPAL', 'SETTLEMENT'))` | Financial classification. |
| `payment_mode` | `TEXT` | `NOT NULL DEFAULT 'CASH'` | Method: `'CASH'`, `'UPI'`, `'BANK_TRANSFER'`, `'CHEQUE'`. |
| `reference_txn_id` | `TEXT` | `NULL` | UPI reference number or bank transaction UTR. |
| `notes` | `TEXT` | `NULL` | Payment notes or concession remarks. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Record timestamp. |

* **Constraints:**
  * `chk_total_components`: Enforces that `total_amount_paise = principal_component_paise + interest_component_paise + penalty_component_paise`.

---

### Table 7: `ornament_master`
**Purpose:** Pre-seeded and customizable catalog of recognized gold articles.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Item master ID. |
| `name` | `TEXT` | `NOT NULL UNIQUE COLLATE NOCASE` | Article name (case-insensitive unique). |
| `default_purity` | `TEXT` | `NOT NULL DEFAULT '22K'` | Standard purity assigned upon selection. |
| `is_active` | `INTEGER` | `NOT NULL DEFAULT 1` | Active flag. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Creation timestamp. |

* **Default Seed Records (10):**
  `Ring`, `Chain`, `Bangle`, `Necklace`, `Earring`, `Stud`, `Pendant`, `Anklet`, `Bracelet`, `Gold Coin`.

---

### Table 8: `app_settings`
**Purpose:** Key-value configuration storage for shop branding, default rates, and invoice text.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `key` | `TEXT` | `PRIMARY KEY` | Configuration key name. |
| `value` | `TEXT` | `NOT NULL` | Configuration value. |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Last updated timestamp. |

* **Standard Default Keys:**
  * `shop_name`: `'Sri Gold Pawn Shop'`
  * `shop_tagline`: `'Trusted Gold Loan & Pawn Services'`
  * `shop_phone`: `'9840123456'`
  * `shop_address`: `'124, Main Road, Tirunelveli, Tamil Nadu - 627001'`
  * `default_monthly_interest_pct`: `'1.5'`
  * `default_weekly_interest_pct`: `'0.5'`
  * `receipt_footer_notes`: `'Pledged ornaments can be redeemed upon full repayment of principal and accrued interest.'`

---

### Table 9: `backup_history`
**Purpose:** Audit log of all online SQLite backups created through the application.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Backup event ID. |
| `filename` | `TEXT` | `NOT NULL` | Backup file name. |
| `filepath` | `TEXT` | `NOT NULL` | Absolute disk path to the backup file. |
| `size_bytes` | `INTEGER` | `NOT NULL` | File size in bytes. |
| `status` | `TEXT` | `NOT NULL DEFAULT 'SUCCESS'` | Outcome: `'SUCCESS'` or `'FAILED'`. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Backup timestamp. |

---

### Table 10: `loan_status_history`
**Purpose:** State machine transition log auditing loan closures and status changes.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | History ID. |
| `loan_id` | `INTEGER` | `NOT NULL REFERENCES loans(id) ON DELETE CASCADE` | Associated loan. |
| `previous_status` | `TEXT` | `NOT NULL` | Status prior to transition (e.g. `'ACTIVE'`). |
| `new_status` | `TEXT` | `NOT NULL` | New status (e.g. `'CLOSED'`). |
| `reason` | `TEXT` | `NULL` | Reason or concession documentation. |
| `changed_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Transition timestamp. |

---

### Table 11: `audit_logs`
**Purpose:** High-level administrative security audit trail tracking CRUD operations.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Audit log entry ID. |
| `entity_type` | `TEXT` | `NOT NULL` | Target entity: `'customer'`, `'loan'`, `'payment'`, `'backup'`. |
| `entity_id` | `INTEGER` | `NOT NULL` | ID of the affected entity. |
| `action` | `TEXT` | `NOT NULL` | Action: `'CREATE'`, `'UPDATE'`, `'DELETE'`. |
| `details_json` | `TEXT` | `NULL` | JSON string containing changes or contextual details. |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Timestamp of event. |

---

## 4. Migration History & Versioning (v1 $\rightarrow$ v5)

All migrations are located in `electron/database/migrations/` and run sequentially within atomic transactions:

* **Baseline (Version 1):** Initial core table creation (`customers`, `loans`, `payments`, `sequences`).
* **Migration 002 (`002_business_schema.js` $\rightarrow$ Version 2):**
  * Added `loan_items` table with gross/stone/net weights.
  * Added `ornament_master` table with default seed items.
  * Added `audit_logs` table.
* **Migration 003 (`003_enhanced_loans.js` $\rightarrow$ Version 3):**
  * Added `loan_status_history` table.
  * Migrated ornament weights from grams to **integer milligrams** for precision.
* **Migration 004 (`004_settings_and_backups.js` $\rightarrow$ Version 4):**
  * Added `app_settings` key-value table and populated defaults.
  * Added `backup_history` table for tracking online database snapshots.
* **Migration 005 (`005_loan_types_and_payments.js` $\rightarrow$ Version 5):**
  * Added `loan_type` (`FIXED` vs `OPEN`) and `interest_type` (`MONTHLY` vs `WEEKLY`) columns to `loans`.
  * Added `chk_fixed_due_date` constraint allowing `NULL` maturity dates on OPEN loans.
  * Added `penalty_component_paise` and payment classification columns to `payments`.

---

## 5. Backup, Integrity & Recovery Architecture

1. **Consistent Online WAL Backup:**
   Backups are performed using `await db.backup(backupPath)`. Unlike raw file copies, `db.backup()` utilizes SQLite's native backup API, ensuring active Write-Ahead Log pages are locked, flushed, and written into a self-contained, crash-consistent destination database file without interrupting active users.
2. **Pre-Restore Safety Verification:**
   Before any backup file can be restored:
   * Confirms explicit authorization flag (`confirmed: true`).
   * Validates file existence and positive file size.
   * Opens the backup file in read-only mode and executes:
     ```sql
     PRAGMA integrity_check;
     PRAGMA foreign_key_check;
     ```
   * If the backup is corrupted or invalid, the operation is rejected before touching the active database.

