# Project Folder Structure & File-by-File Inventory

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Source Tree & Module Dependency Reference  

---

## 1. Complete Project Directory Tree

```text
C:\Users\Kishore\OneDrive\Desktop\siva\
├── .gitignore                                  # Git exclusion configuration
├── index.html                                  # HTML entry shell for Vite bundler
├── package.json                                # Node manifest, scripts & electron-builder config
├── package-lock.json                           # Pinned dependency lockfile
├── README.md                                   # Root project readme
├── run_test.bat                                # 1-Click Windows batch launcher for TEST mode
├── vite.config.js                              # Vite bundler configuration
│
├── electron\                                   # Electron Main Process & Native Backend
│   ├── main.js                                 # Main process entry, window creation & lifecycle
│   ├── preload.js                              # ContextBridge secure IPC bridge
│   ├── database\                               # Database abstraction & migration runner
│   │   ├── connection.js                       # SQLite connection manager & APP_ENV resolver
│   │   ├── schema.js                           # Migration orchestrator & sequence generator
│   │   └── migrations\                         # Transactional schema migrations
│   │       ├── 002_business_schema.js          # Migration 002 (sequences, items, audit_logs)
│   │       ├── 003_enhanced_loans.js           # Migration 003 (status history, weights in mg)
│   │       ├── 004_settings_and_backups.js     # Migration 004 (app_settings, backup_history)
│   │       └── 005_loan_types_and_payments.js  # Migration 005 (loan types, payment details)
│   └── ipc\                                    # Modular IPC domain handlers
│       ├── index.js                            # Central IPC handler aggregator
│       ├── customerHandler.js                  # Customer CRUD, search & validation IPC
│       ├── databaseHandler.js                  # DB status & health reporting IPC
│       ├── loanHandler.js                      # Loan pledge creation, directory & items IPC
│       ├── paymentHandler.js                   # Daily interest engine, repayments & settlement IPC
│       ├── reportHandler.js                    # Dashboard KPIs, registers & ledger IPC
│       └── settingHandler.js                   # Settings, WAL backup & restore IPC
│
├── src\                                        # React 19 Frontend Application
│   ├── App.jsx                                 # Route definitions & SPA page map
│   ├── main.jsx                                # React DOM root bootstrap & context providers
│   ├── components\                             # Reusable UI presentation components
│   │   ├── Header.jsx                          # App top bar (status beacon, theme, language)
│   │   ├── InvoiceModal.jsx                    # Bilingual pawn ticket & receipt generator
│   │   └── Sidebar.jsx                         # Main navigation sidebar with offline badge
│   ├── context\                                # Global application context providers
│   │   ├── LanguageContext.jsx                 # Tamil/English i18n context provider
│   │   └── ThemeContext.jsx                    # Light/Dark obsidian theme context provider
│   ├── i18n\                                   # Localization dictionaries
│   │   └── translations.js                     # Complete bilingual English & Tamil string catalog
│   ├── layouts\                                # UI page wrappers
│   │   └── MainLayout.jsx                      # App scaffold combining Sidebar, Header & Content
│   ├── pages\                                  # Top-level application views
│   │   ├── Customers.jsx                       # Customer directory & registration modal
│   │   ├── Dashboard.jsx                       # Financial metrics, KPIs & quick actions
│   │   ├── Loans.jsx                           # Gold loans directory & new pledge modal
│   │   ├── Payments.jsx                        # Payment recording, interest & settlements
│   │   ├── Reports.jsx                         # Loan/Collection registers & CSV exports
│   │   ├── Settings.jsx                        # Shop info, backup history & integrity check
│   │   └── Tasks.jsx                           # Overdue loans & upcoming maturity tracker
│   ├── services\                               # Frontend service abstraction layer
│   │   ├── customerService.js                  # Customer IPC service wrapper
│   │   ├── databaseService.js                  # Database status IPC service wrapper
│   │   ├── loanService.js                      # Loan & ornament IPC service wrapper
│   │   ├── paymentService.js                   # Payment & settlement IPC service wrapper
│   │   ├── reportService.js                    # Reporting & metrics IPC service wrapper
│   │   └── settingService.js                   # Settings & backup IPC service wrapper
│   └── styles\                                 # Global CSS & Design System
│       └── index.css                           # Luxury Gold / Obsidian Fintech styling & print media
│
├── release\                                    # Built production output
│   ├── Sri Gold Pawn Shop Billing Setup 1.0.0.exe # Windows x64 NSIS standalone installer
│   └── win-unpacked\                           # Unpacked portable executable & ASAR archive
│
├── scratch\                                    # Canonical Test Tools & Diagnostics
│   ├── all_possibilities_report.json           # Output report of deep verification test suite
│   ├── all_possibilities_test_output.txt       # Terminal log output of all-possibilities suite
│   ├── audit_asar_direct.js                    # Low-level ASAR archive inspector
│   ├── init_verification.json                  # Physical runtime verification log (LIVE mode)
│   ├── init_verification_test.json             # Physical runtime verification log (TEST mode)
│   ├── test_all_possibilities_deep.js          # 67-test exhaustive module boundary suite
│   ├── test_disposable_validation.js           # Disposable sandbox database validation test
│   ├── test_local_sqlite_fix_verification.js   # Local fix validation harness
│   ├── test_master_comprehensive_audit.js      # 89-test master quality & financial regression suite
│   ├── test_packaged_init_simulation.js        # Packaged runtime simulation test
│   ├── verify_live_clean.js                    # Read-only LIVE database baseline auditor
│   └── verify_packaged_asar.js                 # Packaged ASAR structure verifier
│
└── project-documentation\                      # Complete Technical Documentation Library
```

---

## 2. File-by-File Technical Inventory

### 2.1 Root Configuration & Launchers

#### `run_test.bat`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\run_test.bat`
* **Purpose:** 1-Click Windows batch script to launch the application safely in local TEST mode.
* **What it does:** Unsets `ELECTRON_RUN_AS_NODE`, sets `APP_ENV=test`, sets title to `Sri Gold Pawn Shop - TEST Mode Runner`, and executes `npm run dev:test`.
* **Dependencies:** Depended upon by developers and QA for daily manual testing without touching LIVE data.

#### `vite.config.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\vite.config.js`
* **Purpose:** Vite bundler and dev server configuration.
* **What it does:** Sets base path to `'./'` for relative asset resolution in packaged Electron applications, configures `@vitejs/plugin-react`, and sets dev server port to 5173.
* **Dependencies:** Used by `npm run dev:react` and `npm run build:react`.

#### `package.json`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\package.json`
* **Purpose:** Application manifest, dependencies, npm scripts, and `electron-builder` configuration.
* **What it does:** Declares Electron entry point (`electron/main.js`), scripts (`dev:test`, `build:react`, `dist`), packaging target (`nsis` x64), and ASAR unpack rules (`**/better-sqlite3/**`).
* **Dependencies:** Core project file required by Node.js, Vite, and Electron.

---

### 2.2 Electron Backend (`electron/`)

#### `electron/main.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\main.js`
* **Purpose:** Electron main process entry point.
* **What it does:** Handles app ready/closed lifecycle, sets custom `userData` directory, configures browser window, runs `initDatabase()` before window creation with fail-fast fatal error handling (native error dialog via `dialog.showErrorBox()` and `app.quit()` on failure), registers IPC handlers, implements startup diagnostic logging to `%APPDATA%\...\startup.log`, and manages dev/production URL loading.
* **Dependencies:** Imports `connection.js`, `ipc/index.js`. Depended on by Electron runtime.

#### `electron/preload.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\preload.js`
* **Purpose:** Secure context isolation bridge.
* **What it does:** Uses `contextBridge.exposeInMainWorld('api', { ... })` to expose safe IPC invoke wrappers across 6 domains (database, customers, loans, ornaments, payments, reports, settings).
* **Dependencies:** Imports `contextBridge`, `ipcRenderer` from `electron`. Depended on by all React services via `window.api`.

#### `electron/database/connection.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\database\connection.js`
* **Purpose:** SQLite connection factory and mode resolver.
* **What it does:** Evaluates `APP_ENV` (`live` vs `test`), resolves absolute database paths, connects via `better-sqlite3`, enables WAL mode and foreign keys, invokes `initializeSchema()`, and writes diagnostic logs to the physical database directory.
* **Dependencies:** Imports `better-sqlite3`, `schema.js`. Depended on by `main.js` and all IPC handlers.

#### `electron/database/schema.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\database\schema.js`
* **Purpose:** Transactional migration runner and sequence generator.
* **What it does:** Initializes `_schema_meta`, checks version against `TARGET_SCHEMA_VERSION = 5`, applies migrations sequentially within discrete transactions, and provides atomic `getNextSequence(db, name)` for document numbering.
* **Dependencies:** Imports migrations `002`, `003`, `004`, `005`. Depended on by `connection.js` and IPC handlers.

#### `electron/database/migrations/*.js`
* **Path:** `electron/database/migrations/002_business_schema.js` to `005_loan_types_and_payments.js`
* **Purpose:** Incremental schema migration scripts.
* **What they do:** Define `targetVersion` and transactional `up(db)` functions to create tables, alter columns, and insert seed catalogs idempotently.
* **Dependencies:** Depended on by `schema.js`.

#### `electron/ipc/customerHandler.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\ipc\customerHandler.js`
* **Purpose:** Customer domain IPC handlers.
* **What it does:** Implements `customers:search`, `customers:get-by-id`, `customers:create`, `customers:update`. Validates phone numbers (10 digits), prevents duplicate active phones, generates `CUST-XXXX`, and logs audit trails.
* **Dependencies:** Imports `connection.js`, `schema.js`. Depended on by `ipc/index.js`.

#### `electron/ipc/loanHandler.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\ipc\loanHandler.js`
* **Purpose:** Pawn loan and gold ornament IPC handlers.
* **What it does:** Implements `loans:create`, `loans:list`, `loans:get-by-id`, `ornaments:get-master`, `ornaments:add-custom`. Validates items, calculates net weight from gross and stone weight, enforces due date on FIXED loans, and atomically inserts multi-item pledges.
* **Dependencies:** Imports `connection.js`, `schema.js`. Depended on by `ipc/index.js`.

#### `electron/ipc/paymentHandler.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\ipc\paymentHandler.js`
* **Purpose:** Financial interest calculation engine, repayments, and loan settlement.
* **What it does:** Implements `calculateLoanInterestSummary()` (pure calculation function), `payments:get-loan-summary`, `payments:record`, `payments:list`. Enforces overpayment limits, checks settlement conditions, applies interest concessions, updates loan status to `CLOSED`, and generates `RCP-XXXX`.
* **Dependencies:** Imports `connection.js`, `schema.js`. Depended on by `ipc/index.js`.

#### `electron/ipc/reportHandler.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\ipc\reportHandler.js`
* **Purpose:** Reports and live dashboard analytics.
* **What it does:** Implements `reports:get-dashboard-metrics`, `reports:get-loan-register`, `reports:get-collection-report`, `reports:get-customer-ledger`. Sanitizes CSV formula injection.
* **Dependencies:** Imports `connection.js`. Depended on by `ipc/index.js`.

#### `electron/ipc/settingHandler.js`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\electron\ipc\settingHandler.js`
* **Purpose:** App settings, PRAGMA integrity verification, and WAL backups.
* **What it does:** Implements `settings:get-all`, `settings:save`, `settings:create-backup` (using `db.backup()`), `settings:list-backups`, `settings:verify-integrity`, `settings:restore-backup`.
* **Dependencies:** Imports `connection.js`. Depended on by `ipc/index.js`.

---

### 2.3 React Frontend (`src/`)

#### `src/main.jsx` & `src/App.jsx`
* **Path:** `src/main.jsx` and `src/App.jsx`
* **Purpose:** React mounting point and route dispatcher.
* **What they do:** Wrap the root component inside `ThemeProvider`, `LanguageProvider`, and `HashRouter`. Define routes to all 7 pages nested within `MainLayout`.
* **Dependencies:** Depend on `LanguageContext`, `ThemeContext`, `MainLayout`, and all page components.

#### `src/layouts/MainLayout.jsx`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\src\layouts\MainLayout.jsx`
* **Purpose:** Global application scaffold.
* **What it does:** Renders the fixed `Sidebar` on the left, the dynamic `Header` at the top, and an `<Outlet />` content container. Computes localized page titles from the current URL path.
* **Dependencies:** Imports `Sidebar`, `Header`, `LanguageContext`. Depended on by `App.jsx`.

#### `src/components/Header.jsx`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\src\components\Header.jsx`
* **Purpose:** Application top header bar.
* **What it does:** Displays current page title, segmented theme toggle (Light / Dark), segmented language toggle (English / Tamil), and real-time database connection status badge (`● SQLite Connected`).
* **Dependencies:** Imports `databaseService`, `LanguageContext`, `ThemeContext`. Depended on by `MainLayout.jsx`.

#### `src/components/Sidebar.jsx`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\src\components\Sidebar.jsx`
* **Purpose:** Left navigation drawer.
* **What it does:** Renders brand badge, localized navigation links with active state styling, and offline desktop indicator in the footer.
* **Dependencies:** Imports `LanguageContext`. Depended on by `MainLayout.jsx`.

#### `src/components/InvoiceModal.jsx`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\src\components\InvoiceModal.jsx`
* **Purpose:** Statutory bilingual pawn ticket and repayment receipt print/export modal.
* **What it does:** Renders standard Tamil Nadu pawn broker layout with bilingual terms, item breakdown, customer details, and barcode/receipt header. Provides native printing via `window.print()` and client-side PDF export via `jspdf` and `html2canvas`.
* **Dependencies:** Imports `jspdf`, `html2canvas`, `LanguageContext`. Depended on by `Loans.jsx` and `Payments.jsx`.

#### `src/pages/*.jsx` (7 Pages)
* **`Dashboard.jsx`:** Financial KPI cards, quick-action shortcuts, recent pledges and collections tables.
* **`Customers.jsx`:** Customer directory, search input, customer detail modal with loan history, and customer registration modal.
* **`Loans.jsx`:** Active/overdue/closed loan registers, multi-item pawn creation modal, custom ornament modal, and invoice preview.
* **`Payments.jsx`:** Payment recording modal, auto-calculation of interest standing, payment mode selection, and receipt preview.
* **`Tasks.jsx`:** Overdue loans list and upcoming maturity alerts (15-day forward horizon).
* **`Reports.jsx`:** Searchable loan and collection registers, customer ledger view, and CSV data export.
* **`Settings.jsx`:** Shop branding configuration, interest rate defaults, PRAGMA integrity verification, and database backup list.

#### `src/services/*.js` (6 Service Modules)
* **Purpose:** Decoupled API abstraction layer wrapping `window.api`.
* **What they do:** Validate bridge availability, invoke IPC channels, handle errors gracefully, and return unmarshalled data objects to React pages.

#### `src/styles/index.css`
* **Path:** `C:\Users\Kishore\OneDrive\Desktop\siva\src\styles\index.css`
* **Purpose:** Master design system and print stylesheet.
* **What it does:** Defines CSS custom properties for Light and Luxury Obsidian Dark themes, banking-grade data table styles, modal backdrops, typography, form controls, and `@media print` rules.

