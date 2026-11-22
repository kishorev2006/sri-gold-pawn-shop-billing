# Project Changelog & Evolution History

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Current Release Candidate:** Version 1.0.0  
**Document Type:** Chronological Technical Changelog & Audit Log  

---

## [1.0.0] - November 2026

### Major Fixes & Enhancements

#### 1. Packaged SQLite Initialization Resolution (Phase 6 Fix)
* **Problem:** Packaged NSIS installer built with electron-builder failed to initialize the SQLite database on startup, presenting `DB Offline` and `Database has not been initialized. Call initDatabase() first.`
* **Root Cause:** In [`electron/database/connection.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/connection.js), `initDatabase()` unconditionally executed `fs.mkdirSync(scratchDir)`. In the packaged build, `scratchDir` resolved inside the virtual, read-only `app.asar` archive, throwing `ENOTDIR` and aborting database startup.
* **Fix Applied:**
  * Removed unconditional `mkdirSync` from production code.
  * Added `if (!app.isPackaged)` to gate scratch directory writing to development only.
  * Moved startup verification and diagnostic logs to the physical database parent directory under `%APPDATA%\sri-gold-pawn-shop-billing\init_verification.json`.
  * Added structured startup error logging to `%APPDATA%\sri-gold-pawn-shop-billing\startup.log` in [`electron/main.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/main.js).
  * Guaranteed that `initDatabase()` completes before window creation and before IPC requests are served.

#### 2. Dark Mode Contrast & UI Visibility Improvements
* **Problem:** In Dark Mode, customer search results in the New Loan modal, selected customer details, and net gold weight column text were rendered with invisible or white-on-white text.
* **Root Cause:** Hardcoded light background styles (`background: '#fff'`, `background: '#f8fafc'`, and `color: '#0f172a'`) in `src/pages/Loans.jsx`, `Customers.jsx`, and `Settings.jsx`.
* **Fix Applied:**
  * Converted hardcoded light background colors and borders to responsive design tokens: `var(--bg-card)`, `var(--bg-subtle)`, `var(--border-color)`, `var(--text-dark)`, and `var(--text-muted)`.
  * Updated `.btn-secondary`, `.form-control`, `.modal-content`, and `.table-card-header` in [`src/styles/index.css`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/styles/index.css) to support seamless dark theme transitions.

#### 3. Financial Engine & Settlement Guardrails
* **Agreed Daily Interest Rule:** Implemented $\text{Daily} = \frac{\text{Principal} \times \text{Rate} / 100}{30}$ across dated segmented intervals defined by historical partial repayments.
* **Paise & Milligram Rounding:** Cumulative gross interest rounded to integer paise; ornament weights tracked in integer milligrams.
* **Settlement Guardrails:** Enforced that a loan cannot close while unpaid principal or interest remains. Supported explicit interest concessions requiring mandatory justification and audit logging.

#### 4. Automated Testing Suite Expansion
* **Master Comprehensive Quality Audit (`test_master_comprehensive_audit.js`):** Implemented 89 automated tests covering migrations v1 $\rightarrow$ v5, foreign keys, transaction rollbacks, Tamil Unicode, leap years, interest calculations, CSV formula injection, and 500-record query benchmarks.
* **All Possibilities Deep Verification (`test_all_possibilities_deep.js`):** Implemented 67 boundary and edge-case tests across all 8 modules.
* **Current Automated Test Status:** 156 / 156 Tests Passing (100%).

#### 5. Codebase Cleanup & Redundancy Removal
* **Removed:** 77 confirmed redundant files (stale log files, temporary debugging PowerShell scripts, superseded early test runners from October 2026, and an outdated backup binary).
* **Cleaned:** 19 ephemeral test sandbox folders (`test_sandbox_*`, `disposable_restore_sandbox`, `test_tmp`, `test_exports`) reclaiming ~11.94 MB of disk space.
* **Preserved:** Zero changes to working application files, business logic, or LIVE database baseline (163,840 bytes).

#### 6. Database Startup Failure Handling (Phase 4A Fix - November 19, 2026)
* **Problem:** If database connection or schema migration threw an error during startup, Electron previously attempted to register IPC handlers and open an empty browser window against a broken/uninitialized database state.
* **Root Cause:** In `electron/main.js`, database initialization errors were caught only with a console log; the startup lifecycle did not halt or notify the operator.
* **Fix Applied:**
  * Imported native `dialog` from `electron`.
  * Wrapped `initDatabase()` with fail-fast exception handling in `app.whenReady()`.
  * On failure: logs `[Electron Main Fatal]` to console and `FATAL` to `startup.log`, presents a native modal error dialog via `dialog.showErrorBox()` with failure details and target path, calls `app.quit()`, and immediately returns.
  * Guarantees `registerIpcHandlers()` and `createWindow()` never execute on a failed database.
  * Dynamic window title implemented: `Sri Gold Pawn Shop Billing [TEST DATABASE]` in TEST mode vs `Sri Gold Pawn Shop Billing` in LIVE mode.
* **Verification:** Validated syntax via `node --check electron/main.js` and empirically confirmed via TEST mode launch (`npm run dev:test`). Zero database records or baseline files modified.

---

## [0.5.0] - October 2026

### Added
* Migration 005 (`005_loan_types_and_payments.js`):
  * Added `loan_type` (`FIXED` vs `OPEN`) and `interest_type` (`MONTHLY` vs `WEEKLY`).
  * Added `chk_fixed_due_date` constraint allowing `NULL` maturity dates on OPEN loans.
  * Added penalty paise and payment classification to `payments`.
* Migration 004 (`004_settings_and_backups.js`):
  * Added `app_settings` key-value store with default shop branding.
  * Added `backup_history` audit table.
* Online SQLite WAL hot backup implementation via `db.backup()`.

---

## [0.3.0] - October 2026

### Added
* Migration 003 (`003_enhanced_loans.js`):
  * Added `loan_status_history` state machine audit table.
  * Migrated ornament weights from grams to integer milligrams.
* Migration 002 (`002_business_schema.js`):
  * Added itemized multi-ornament `loan_items` table.
  * Added `ornament_master` catalog with 10 seed gold jewelry items.
  * Added `audit_logs` administrative table.
* Atomic sequence generator `getNextSequence(db, name)` for `CUST-XXXX`, `L-XXXX`, and `RCP-XXXX`.

---

## [0.1.0] - September 2026

### Initial Prototype Scaffolding
* Initialized Electron desktop application with Vite and React 18.
* Connected `better-sqlite3` native database engine with initial baseline schema (Version 1).
* Created basic Customer and Loan management forms.

