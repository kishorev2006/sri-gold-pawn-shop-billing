# Sri Gold Pawn Shop Billing & Loan Management System
## Complete Master Documentation & Audit Report
**Generated on:** November 19, 2026  
**Application Version:** 1.0.0  
**Environment:** Electron 34.5.8 / React 19.3.0 / SQLite (better-sqlite3 11.10.0) / Vite 6.4.3  
**Author:** DeepMind Agentic Assistant (Audit & Verification Suite)

---

## Master Table of Contents
1. [Project Overview & Quick Start](#1-project-overview--quick-start)
2. [Project Architecture & System Design](#2-project-architecture--system-design)
3. [Folder Structure & File-by-File Inventory](#3-folder-structure--file-by-file-inventory)
4. [Database Architecture & Schema](#4-database-architecture--schema)
5. [Application Module Workflows](#5-application-module-workflows)
6. [Business Logic & Calculation Rules](#6-business-logic--calculation-rules)
7. [API & IPC Communication Layer](#7-api--ipc-communication-layer)
8. [Testing Suite & Verification History](#8-testing-suite--verification-history)
9. [Deployment, Installation & Operations Guide](#9-deployment-installation--operations-guide)
10. [Project Status & Known Issues Audit](#10-project-status--known-issues-audit)
11. [Security Architecture & Backup Policy](#11-security-architecture--backup-policy)
12. [Project Changelog & Revision History](#12-project-changelog--revision-history)

---


<div class="page-break"></div>


---

# Sri Gold Pawn Shop Billing & Gold Loan Management System

**Version:** 1.0.0  
**Target Platform:** Windows 10 / Windows 11 (64-bit Desktop)  
**Architecture:** Electron 34.5.8 + React 19.3.0 + SQLite 3 (better-sqlite3 11.10.0)  
**Operation Mode:** 100% Offline / Local-First  

---

## 1. Executive Summary

**Sri Gold Pawn Shop Billing** is an offline, banking-grade desktop billing, pledge loan management, daily interest calculation, repayment receipting, and statutory compliance reporting software. Specifically engineered for pawn brokers, jewellers, and money lenders in Tamil Nadu, India, it implements calculation rules aligned with the **Tamil Nadu Pawn Brokers Act** and Indian jewelry trade practices.

The application operates entirely on the local machine without requiring an active internet connection, cloud services, or remote database servers. All customer identities, gold pledge records, accounting transactions, and daily collection data remain stored locally in a process-isolated SQLite database protected by operating system user-profile access controls (unencrypted standard SQLite 3; database-level encryption is not implemented).

---

## 2. Key Capabilities & Technical Highlights

* **Local-First & Zero Cloud Dependency:** Completely functional offline with zero external network calls.
* **Agreed Daily Interest Calculation Engine:** Computes exact accrued interest on daily intervals ($\frac{\text{Monthly Rate} / 100}{30}$), handling dated segmented repayments and leap years automatically.
* **Strict Integer Monetary & Weight Precision:**
  * **Currency:** Stored and calculated in **integer paise** (e.g., ₹50,000.00 is stored as `5000000`), completely eliminating floating-point rounding errors.
  * **Gold Weights:** Stored and calculated in **integer milligrams** (e.g., 8.500 grams is stored as `8500` mg). Net weight is calculated as $\text{Gross Weight} - \text{Stone Weight}$.
* **Multi-Item Gold Pledge Management:** Pledges support multiple ornaments in a single loan pledge ticket with purity classification (22K / 916 Hallmark, 24K, 20K, 18K, Other).
* **Dual Loan Structuring:**
  * **FIXED Loans:** Fixed maturity date with statutory overdue monitoring.
  * **OPEN Loans:** Open-ended pawn pledges with flexible closure dates.
* **Settlement Safety Guardrails:** Prevents loan closure while outstanding principal or accrued interest remains unpaid. Concessions or waivers require explicit mandatory justification and audit logging.
* **Gap-Free Sequential Numbering:** Atomic document sequence generation backed by database transactions:
  * Customer IDs: `CUST-0001`, `CUST-0002`, ...
  * Pawn Loan Numbers: `L-0001`, `L-0002`, ...
  * Repayment Receipts: `RCP-0001`, `RCP-0002`, ...
* **Bilingual Tamil & English Interface:** Complete bilingual support with instant toggle for Tamil Nadu pawn shop operators.
* **Statutory Compliance & Invoice Generation:** Bilingual pawn tickets and repayment receipts adhering to Form F / Form G pawn ticket requirements, with browser printing and jsPDF export.
* **Online Consistent WAL Backups:** Hot database backup using SQLite's native `db.backup()` API capturing active Write-Ahead Logs consistently.
* **Fintech UI Theme:** High-contrast Luxury Gold and Midnight Obsidian theme with dedicated Dark and Light modes.

---

## 3. Quick Start Guide (Local Development & Testing)

The project operates under a strict **Local-First Development Policy**. Development and testing must always use the isolated **TEST database** located on the Desktop, ensuring the production **LIVE database** is never touched.

### Prerequisites
* Windows 10 or Windows 11 (64-bit)
* Node.js v20.x LTS or higher
* npm v10.x or higher

### Launching the Application in Local TEST Mode
Double-click the 1-click batch launcher in the project root:
```cmd
run_test.bat
```
Or execute from PowerShell / Command Prompt:
```cmd
npm run dev:test
```
This starts the Vite React dev server on port 5173 and boots Electron configured with:
* Window Title: `Sri Gold Pawn Shop Billing [TEST DATABASE]`
* Active Database: `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite`
* DB Status Banner: `● SQLite Connected (WAL Mode)`

---

## 4. Running the Verification Test Suites

To verify database integrity, interest calculations, security rules, and all module boundaries:

### Master Quality Audit (89 Tests)
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=& node_modules\electron\dist\electron.exe scratch\test_master_comprehensive_audit.js"
```
*Pass Rate: 89/89 (100%)*

### All-Possibilities Deep Verification (67 Tests)
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=& node_modules\electron\dist\electron.exe scratch\test_all_possibilities_deep.js"
```
*Pass Rate: 67/67 (100%)*

### Production Frontend Compilation
```cmd
cmd.exe /c "npm run build:react"
```
*Status: Clean build with Vite 6.4.3 (0 errors)*

---

## 5. Strict Project Operational Policies

1. **Local-First Rule:** Never generate a Windows installer after every modification. Test changes thoroughly in `npm run dev:test` first.
2. **Production Isolation:** Never open, modify, populate, migrate, or reset the production LIVE database (`%APPDATA%\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite`) during development.
3. **Database File Protection:** Never manually delete `.sqlite`, `.sqlite-wal`, or `.sqlite-shm` files.
4. **Native Module Preservation:** Do not run `npm rebuild` or `electron-rebuild` without explicit authorization. The bundled `better-sqlite3` native binary is matched to Electron 34.5.8 (`NODE_MODULE_VERSION 132`).
5. **Explicit Build Approval:** Production installers (`release/*.exe`) may only be generated after formal verification and explicit approval.

---

## 6. Documentation Directory Structure

This documentation package contains the complete technical specifications for the system:

| File | Description |
| :--- | :--- |
| [`PROJECT_ARCHITECTURE.md`](PROJECT_ARCHITECTURE.md) | Multi-tier Electron, IPC bridge, React frontend, and SQLite WAL architecture. |
| [`FOLDER_STRUCTURE.md`](FOLDER_STRUCTURE.md) | File-by-file inventory of every source file, component, service, and script. |
| [`DATABASE_DOCUMENTATION.md`](DATABASE_DOCUMENTATION.md) | Complete database schema (11 tables), column types, constraints, and migrations. |
| [`MODULE_DOCUMENTATION.md`](MODULE_DOCUMENTATION.md) | Workflows, validations, and UI specifications for all 14 application modules. |
| [`BUSINESS_LOGIC.md`](BUSINESS_LOGIC.md) | Daily interest math, segmented repayment rules, gold calculations, and concessions. |
| [`API_AND_IPC_DOCUMENTATION.md`](API_AND_IPC_DOCUMENTATION.md) | Full contract of all 18 Electron IPC channels, payload schemas, and service methods. |
| [`TESTING_DOCUMENTATION.md`](TESTING_DOCUMENTATION.md) | Test suites, test case inventory, regression results, and manual checklists. |
| [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) | New laptop setup, building installers, shop deployment, and disaster recovery. |
| [`PROJECT_STATUS.md`](PROJECT_STATUS.md) | Completed vs pending features, technical risk assessment, and packaging status. |
| [`SECURITY_AND_BACKUP.md`](SECURITY_AND_BACKUP.md) | Security threat model, injection defenses, and online WAL backup/restore workflows. |
| [`CHANGELOG.md`](CHANGELOG.md) | Complete chronological development history, bug fixes, and cleanup audit records. |
| `Sri_Gold_Pawn_Shop_Complete_Documentation.docx` | Comprehensive consolidated Word manual ready for printing or offline handover. |




<div class="page-break"></div>


---

# Project Architecture & System Design

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Technical Architecture Specification  

---

## 1. System Overview & Architectural Philosophy

Sri Gold Pawn Shop Billing is designed as a **Local-First, Offline Desktop Application**. The system eliminates the vulnerabilities, operational overhead, and network reliance of cloud-based web applications by coupling a hardened Electron main process with a reactive React frontend and an in-process C++ native SQLite database engine.

### Core Architectural Pillars
1. **Zero External Latency & 100% Offline Resilience:** No remote APIs, microservices, or internet connections are required. The application boots and operates entirely locally on the shop computer.
2. **Deterministic Data Integrity:** Synchronous transactional SQLite writes ensure zero race conditions, complete ACID compliance, and immediate durability.
3. **Strict Separation of Concerns:** Direct Node.js modules and filesystem APIs are completely isolated from the user-facing React renderer.
4. **Environment Isolation:** Complete separation between the production **LIVE database** and the development/staging **TEST database**, strictly enforced at the database connection manager level.

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    subgraph UI["React 19 Renderer Process (Sandboxed Browser)"]
        Pages["UI Pages\n(Dashboard, Customers, Loans, Payments, Reports, Settings, Tasks)"]
        Services["Frontend Services Layer\n(customerService, loanService, paymentService, etc.)"]
        Contexts["Context Providers\n(LanguageContext, ThemeContext)"]
        Pages --> Services
        Pages --> Contexts
    end

    subgraph Bridge["Electron Preload Boundary (preload.js)"]
        ContextBridge["contextBridge.exposeInMainWorld('api', { ... })"]
        IPCRenderer["ipcRenderer.invoke(channel, payload)"]
        Services --> ContextBridge
        ContextBridge --> IPCRenderer
    end

    subgraph Backend["Electron Main Process (Node.js 20.19.1)"]
        IPCMain["ipcMain.handle(channel, handler)"]
        IPCRenderer -->|"IPC (23 Channels)"| IPCMain
        
        Handlers["Domain Handlers\n(customerHandler, loanHandler, paymentHandler, reportHandler, settingHandler, databaseHandler)"]
        IPCMain --> Handlers
        
        ConnManager["Connection Manager (connection.js)\n• APP_ENV Mode Resolution\n• WAL Pragma Configuration\n• Physical Logging"]
        Handlers --> ConnManager
        
        SchemaRunner["Schema & Migration Runner (schema.js)\n• Incremental Migrations v1 -> v5\n• Atomic Sequences (CUST-, L-, RCP-)"]
        ConnManager --> SchemaRunner
    end

    subgraph Storage["Embedded Local Storage (C++ Native)"]
        BetterSQLite["better-sqlite3 v11.10.0\n(NODE_MODULE_VERSION 132)"]
        ConnManager --> BetterSQLite
        
        LiveDB[("LIVE Database (Unencrypted)\n%APPDATA%\\sri-gold-pawn-shop-billing\\\nsri_gold_pawn_shop.sqlite\n(WAL + SHM)")]
        TestDB[("TEST Database (Unencrypted)\nDesktop\\\nsri_gold_pawn_shop_testing.sqlite\n(WAL + SHM)")]
        
        BetterSQLite -->|"APP_ENV=live"| LiveDB
        BetterSQLite -->|"APP_ENV=test"| TestDB
    end
```

---

## 3. Tier-by-Tier Technical Breakdown

### 3.1 Tier 1: React Renderer Process (UI Layer)
* **Framework:** React 19 (declared `^19.0.0`, resolved/installed `19.3.0`) structured as a Single Page Application (SPA).
* **Routing:** Handled client-side via `HashRouter` from `react-router-dom` (declared `^7.1.5`, resolved/installed `7.18.4`). Hash routing is mandatory for Electron applications loaded from local files (`file://` protocol) to prevent route resolution errors when packaged into an ASAR archive.
* **State Management:** Local React hooks (`useState`, `useEffect`, `useCallback`) coupled with modular context providers:
  * `LanguageContext`: Manages bilingual state (English / Tamil), language persistence in `localStorage`, and reactive dictionary lookup `t(key)`.
  * `ThemeContext`: Manages Light Mode and Luxury Obsidian Gold Dark Mode, setting the `[data-theme="dark"]` attribute on `document.documentElement`.
* **Service Abstraction:** Pages never call `window.api` directly. All IPC invocations are encapsulated within dedicated frontend service files (`customerService.js`, `loanService.js`, `paymentService.js`, `reportService.js`, `settingService.js`, `databaseService.js`). This layer verifies bridge availability, validates input types, handles promise rejection, and formats response errors into human-readable messages.

### 3.2 Tier 2: Electron Preload & Context Isolation Layer
* **File:** [`electron/preload.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/preload.js)
* **Security Model:**
  * `contextIsolation: true`: Prevents scripts running in the renderer process from accessing Electron internals or prototype pollution vectors.
  * `nodeIntegration: false`: Renderer has zero direct access to Node.js built-ins (`fs`, `path`, `child_process`).
  * `sandbox: false`: Configured specifically on the browser window to permit the preload script to execute Node-based IPC bridges while keeping the renderer sandboxed.
* **Contract:** Exposes an immutable `window.api` object on the global scope containing only allowlisted domain methods across 23 channels.

### 3.3 Tier 3: Electron Main Process Layer
* **File:** [`electron/main.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/main.js)
* **Responsibilities:**
  1. **Lifecycle Management:** Controls application initialization, window creation, single-instance enforcement, and clean termination.
  2. **Startup Logging:** Implements `logStartup(level, message)` which records diagnostic events safely to `%APPDATA%\...\startup.log` without exposing sensitive customer information.
  3. **Deterministic UserData Configuration:** Sets custom `userData` directory based on active mode (`sri-gold-pawn-shop-billing` for LIVE, `sri-gold-pawn-shop-billing-testing` for TEST).
  4. **Fail-Fast Database Initialization & Startup Failure Handling (Phase 4A):**
     * `initDatabase()` executes inside `app.whenReady()` **before** registering IPC handlers and **before** creating the browser window.
     * **If Database Initialization Succeeds:**
       * Sets `dbInitialized = true`.
       * Logs `INFO` entry to `startup.log`.
       * Calls `registerIpcHandlers()` to register all 23 domain IPC handlers.
       * Calls `createWindow()` to initialize the browser window with environment-specific title.
     * **If Database Initialization Fails:**
       * Logs `[Electron Main Fatal]` with sanitized error to the console.
       * Writes a `FATAL` diagnostic entry to `startup.log`.
       * Displays a native Electron error dialog via `dialog.showErrorBox('Sri Gold Pawn Shop — Database Initialization Error', ...)`, presenting the error message, target database path, and termination explanation.
       * Calls `app.quit()` to terminate the process cleanly.
       * Performs an immediate early return from the `app.whenReady()` callback, guaranteeing that `registerIpcHandlers()` and `createWindow()` **never execute**.
  5. **Smart Dev/Production Loader:**
     * In development mode: Probes `http://localhost:5173` with automated retry delays (up to 4 attempts) to synchronize with Vite's dev server.
     * In production/packaged mode (or fallback): Loads pre-compiled HTML directly from `dist/index.html`.

### 3.4 Tier 4: Database Connection & Schema Management Layer
* **Files:** [`electron/database/connection.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/connection.js) and [`electron/database/schema.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/schema.js)
* **Driver:** `better-sqlite3` (declared `^11.8.0`, resolved/installed `11.10.0`). Uses synchronous C++ bindings compiled for Electron 34 (`NODE_MODULE_VERSION 132`).
* **Storage Encryption Note:** Standard SQLite 3 without database-level encryption (SQLCipher is not used). Security is enforced via operating system file access permissions on the user's profile directory.
* **Concurrence & Reliability Optimizations:**
  ```sql
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA synchronous = NORMAL;
  ```
  * **WAL (Write-Ahead Logging):** Allows concurrent readers while writing, prevents database locking errors during intense multi-record lookups, and provides crash durability.
  * **Foreign Key Enforcement:** Guarantees referential integrity at the database engine level (e.g., prevents deleting a customer who has active pledge loans).
* **Gap-Free Sequence Number Generator:**
  All document sequence numbering (`CUST-0001`, `L-0001`, `RCP-0001`) is executed inside an atomic SQLite transaction:
  ```javascript
  const getSeqTx = db.transaction(() => {
    db.prepare('UPDATE sequences SET current_value = current_value + 1 WHERE name = ?').run(name);
    const row = db.prepare('SELECT prefix, current_value, padding FROM sequences WHERE name = ?').get(name);
    return `${row.prefix}${String(row.current_value).padStart(row.padding, '0')}`;
  });
  ```

---

## 4. Environment Resolution & Dual Database Isolation

The application enforces absolute physical separation between development testing and production live data:

| Environment | Mode Flag (`APP_ENV`) | Target Database File Path | Window Title |
| :--- | :--- | :--- | :--- |
| **TEST Mode** | `APP_ENV=test` | `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite` | `Sri Gold Pawn Shop Billing [TEST DATABASE]` |
| **LIVE Mode** | `APP_ENV=live` (or default) | `C:\Users\Kishore\AppData\Roaming\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite` | `Sri Gold Pawn Shop Billing` |

### Fallback Protection Guardrail
In `connection.js`, if `isTestMode()` is active and the test database path cannot be resolved or its parent directory does not exist, the connection manager throws a fatal exception and halts. **It will never fall back to the LIVE database under any circumstance.**

---

## 5. Security & Isolation Architecture

1. **Parameter Sanitization:** Every SQL statement across all handlers uses parameterized query placeholders (`?`) exclusively. Dynamic SQL string concatenation is strictly banned, preventing SQL injection vulnerabilities.
2. **Formula Injection Defense:** In [`electron/ipc/reportHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/reportHandler.js), CSV export data fields starting with `= `, `+`, `-`, or `@` are escaped with a leading single quote (`'`), neutralizing spreadsheet formula execution attacks.
3. **ASAR Virtual Archive Protection:** In production, application code is packaged into `app.asar`. The application code guarantees that no runtime writes are attempted relative to `__dirname`, redirecting all logs, backups, and databases to the physical, writable `%APPDATA%` directory.




<div class="page-break"></div>


---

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
* **What it does:** Handles app ready/closed lifecycle, sets custom `userData` directory, configures browser window, runs `initDatabase()` before window creation, registers IPC handlers, implements startup error logging to `%APPDATA%\...\startup.log`, and manages dev/production URL loading.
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




<div class="page-break"></div>


---

# Database Architecture & Schema Documentation

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Database Engine:** SQLite 3 (Driver: `better-sqlite3` v11.8.1)  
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




<div class="page-break"></div>


---

# Application Module Documentation & Workflow Reference

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Functional Module & Operational Workflow Specification  

---

## 1. Dashboard Module

### Overview & Capabilities
The Dashboard provides the shop owner with a single-screen real-time command center displaying high-level gold loan portfolios, overdue loan alerts, daily repayment collections, directory counts, quick actions, and recent activity logs.

* **Primary UI View:** [`src/pages/Dashboard.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Dashboard.jsx)
* **Backend IPC Channel:** `reports:get-dashboard-metrics` in [`electron/ipc/reportHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/reportHandler.js)
* **Frontend Service:** `reportService.getDashboardMetrics()` in [`src/services/reportService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/reportService.js)
* **Database Tables Involved:** `loans`, `payments`, `customers`

### Key Functional Elements
1. **Portfolio Metric Cards:**
   * **Active Loans:** Count of loans currently with `status = 'ACTIVE'`.
   * **Overdue Loans:** Dynamic count of active loans where `maturity_date < CURRENT_DATE`. Highlighted with red visual indicator.
   * **Outstanding Principal:** Calculated as $\sum(\text{Active Original Principal}) - \sum(\text{Principal Repaid on Active Loans})$.
   * **Today's Collections:** Sum of total received amounts (`total_amount_paise`) for payments with `payment_date = CURRENT_DATE`.
   * **Customers:** Total count of registered customers in `customers` table.
2. **Quick Action Shortcuts:** Fast 1-click modal launchers for:
   * `+ New Gold Loan (Pledge)` $\rightarrow$ Navigates to `/loans` with creation modal open.
   * `💳 Record Payment` $\rightarrow$ Navigates to `/payments`.
   * `👤 Register Customer` $\rightarrow$ Navigates to `/customers`.
   * `📈 View Reports` $\rightarrow$ Navigates to `/reports`.
   * `⚠️ Tasks` $\rightarrow$ Navigates to `/tasks`.
3. **Recent Pledges & Collections Tables:** Displays the 5 most recent active pawn contracts and the 5 most recent payment receipts.
4. **System Health & Offline Banner:** Real-time badge verifying SQLite WAL status (`● SQLite Connected (WAL Mode)`), active language toggle, and shop address.

---

## 2. Customer Management Module

### Overview & Capabilities
Handles customer registration, KYC verification, identity search, contact updating, and customer loan history tracking.

* **Primary UI View:** [`src/pages/Customers.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Customers.jsx)
* **Backend IPC Channels:** `customers:search`, `customers:get-by-id`, `customers:create`, `customers:update` in [`electron/ipc/customerHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/customerHandler.js)
* **Frontend Service:** [`src/services/customerService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/customerService.js)
* **Database Tables Involved:** `customers`, `loans`, `audit_logs`, `sequences`

### Workflows & Validations
* **Customer Code Generation:** Monotonically generated via `getNextSequence(db, 'customer')`, formatting as `CUST-0001`, `CUST-0002`.
* **Validation Rules:**
  * Name: Required, minimum 2 characters. Supports Unicode / Tamil characters natively.
  * Primary Phone: Exactly 10 numeric digits. Duplicate active phone numbers are rejected.
  * Alternate Phone: Optional; if provided, must be exactly 10 digits.
  * ID Proof: Supports `'AADHAAR'`, `'PAN'`, `'VOTER_ID'`, `'DRIVING_LICENSE'`.
* **Customer Deletion Safety:** Customer deletion is blocked if the customer has existing loans (enforced by SQLite `ON DELETE RESTRICT` constraint).
* **Search Performance:** Indexed substring matching across customer name, phone number, and customer code with a `LIMIT 50` query guard.

---

## 3. Ornament Master Module

### Overview & Capabilities
Maintains the catalog of recognized gold jewelry types, purities, and standard definitions.

* **Primary UI View:** Integrated modal in [`src/pages/Loans.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Loans.jsx)
* **Backend IPC Channels:** `ornaments:get-master`, `ornaments:add-custom` in [`electron/ipc/loanHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/loanHandler.js)
* **Frontend Service:** `loanService.getOrnamentsMaster()`, `loanService.addCustomOrnament()`
* **Database Tables Involved:** `ornament_master`

### Default Catalog & Dynamic Additions
* **Default Seed Records (10):** Ring, Chain, Bangle, Necklace, Earring, Stud, Pendant, Anklet, Bracelet, Gold Coin. Default purity: `22K` (or `24K` for Coins, `OTHER` for Anklets).
* **Custom Ornament Creation:** When a pawn broker accepts a unique jewelry piece (e.g., *Kasumalai*, *Vanki*, *Oddiyanam*), they can select `+ Add Custom Ornament...` directly from the ornament dropdown.
* **Validation:** Case-insensitive duplicate check prevents creating duplicate entries for the same ornament name.

---

## 4. New Loan Pledge Module

### Overview & Capabilities
The core pledge origination workflow where jewelry articles are weighed, valued, pledged, and contractually formalized into a pawn loan.

* **Primary UI View:** New Loan Modal in [`src/pages/Loans.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Loans.jsx)
* **Backend IPC Channel:** `loans:create` in [`electron/ipc/loanHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/loanHandler.js)
* **Frontend Service:** `loanService.create()` in [`src/services/loanService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/loanService.js)
* **Database Tables Involved:** `loans`, `loan_items`, `customers`, `sequences`, `audit_logs`

### Multi-Item Weight Calculation & Storage
Pawn brokers can add multiple jewelry pieces to a single pawn loan. For each item:
$$\text{Net Weight (mg)} = \text{Gross Weight (mg)} - \text{Stone Weight (mg)}$$
* Inputs are entered in decimal grams in the UI (e.g. `8.500` g gross, `0.500` g stone) and immediately converted to integer milligrams (`8500` mg gross, `500` mg stone, `8000` mg net) before database storage.
* **Validation Guard:** $\text{Stone Weight} < \text{Gross Weight}$ is strictly enforced. $\text{Gross Weight} > 0$ is mandatory.

### Loan Classification
1. **FIXED Loans:** Mandatory maturity/due date. The database enforces `chk_fixed_due_date` (`maturity_date IS NOT NULL`). Rejects pledges where `due_date < pledge_date`.
2. **OPEN Loans:** Open-ended pledge without a fixed maturity deadline. `due_date = NULL` is permitted.

---

## 5. Loan Directory & Details Module

### Overview & Capabilities
Provides comprehensive filtering, inspection, and lifecycle tracking of all gold loans.

* **Primary UI View:** [`src/pages/Loans.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Loans.jsx)
* **Backend IPC Channels:** `loans:list`, `loans:get-by-id` in [`electron/ipc/loanHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/loanHandler.js)
* **Frontend Service:** `loanService.list()`, `loanService.getById()`
* **Database Tables Involved:** `loans`, `loan_items`, `customers`, `payments`

### Status Filtering Tabs
* **All Statuses:** Lists all recorded loans.
* **● Active Only:** Displays loans currently active with pledged ornaments in shop custody.
* **⚠️ Overdue Only:** Filters active loans where `maturity_date < CURRENT_DATE`.
* **✔ Closed Only:** Displays settled loans where principal and interest have been cleared and ornaments released.

---

## 6. Financial Interest Calculation Engine

### Overview & Capabilities
A high-precision financial engine implementing agreed pawn broker interest rules.

* **Implementation:** `calculateLoanInterestSummary()` in [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js)
* **Backend IPC Channel:** `payments:get-loan-summary`
* **Frontend Service:** `paymentService.getLoanSummary(loanId)`

### Core Mathematical Rules
* **Agreed Monthly Interest Rule:**
  $$\text{Daily Interest Rate} = \frac{\text{Monthly Rate} / 100}{30}$$
  $$\text{Daily Accrual (Paise)} = \text{Remaining Principal} \times \text{Daily Interest Rate} \times \text{Elapsed Days}$$
* **Dated Segmented Intervals:**
  When a borrower makes partial principal repayments on different dates, the engine divides the loan lifecycle into distinct dated segments:
  $$\text{Total Gross Accrued Interest} = \sum_{i=1}^{n} \left(\text{Principal}_i \times \text{Daily Rate} \times \text{Days}_i\right)$$
* **Rounding:** Cumulative gross accrued interest is rounded to the nearest integer paise using `Math.round()`.
* **Outstanding Interest Calculation:**
  $$\text{Outstanding Interest} = \max\left(0, \text{Total Accrued Interest} - \text{Total Previously Paid Interest}\right)$$

---

## 7. Payments & Repayments Module

### Overview & Capabilities
Records repayments, splits payments between interest and principal, prevents overpayments, and issues sequential payment receipts.

* **Primary UI View:** [`src/pages/Payments.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Payments.jsx)
* **Backend IPC Channels:** `payments:record`, `payments:list` in [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js)
* **Frontend Service:** [`src/services/paymentService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/paymentService.js)
* **Database Tables Involved:** `payments`, `loans`, `sequences`, `audit_logs`

### Payment Classification
* **`INTEREST`:** Covers accrued monthly or weekly interest. Does not reduce loan principal.
* **`PRINCIPAL`:** Reduces outstanding loan principal. Recomputes future daily interest accrual on the lowered balance.
* **`SETTLEMENT`:** Clears all remaining principal and outstanding interest simultaneously, closing the loan contract.
* **Validation Guard:** $\text{Total Amount} = \text{Principal} + \text{Interest} + \text{Penalty}$. Payments with total amount $\le 0$ or mismatched component sums are rejected.

---

## 8. Loan Settlement & Closure Module

### Overview & Capabilities
Manages the final redemption and release of pledged gold ornaments upon complete loan balance clearance.

### Settlement Safety Guardrails
1. **Principal Clearance:** Principal payment component must exactly equal remaining principal balance.
2. **Interest Clearance:** $\text{Interest Component} + \text{Authorized Concession} \ge \text{Outstanding Accrued Interest}$.
3. **Concession / Waiver Rule:** If an interest concession or discount is applied, `concession_reason` must be provided (minimum 3 characters) and is recorded in the audit trail.
4. **Atomic Closure:** When settlement conditions are verified within a transaction:
   * Sets `loans.status = 'CLOSED'` and populates `loans.closed_at = CURRENT_TIMESTAMP`.
   * Inserts transition record into `loan_status_history`.
   * Any further payment attempts against the closed loan are permanently rejected.

---

## 9. Bilingual Receipt & Invoice Generation Module

### Overview & Capabilities
Generates legal pawn tickets (upon pledge creation) and repayment receipts (upon payment) conforming to Tamil Nadu statutory pawn broker formats.

* **Component:** [`src/components/InvoiceModal.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/components/InvoiceModal.jsx)
* **Dependencies:** `jspdf` v4.2.1, `html2canvas` v1.4.1
* **Modes:**
  * `LOAN` (Pawn Ticket / அடகு ரசீது): Pledged ornament specifications, weights, valuation, loan amount, monthly rate, and terms.
  * `PAYMENT` (Repayment Receipt / பற்று ரசீது): Principal/interest breakdown, remaining balance, and receipt number.
* **Output Capabilities:** Native OS printing dialog (`window.print()`) and client-side high-resolution PDF download.

---

## 10. Reports & Analytics Module

### Overview & Capabilities
Generates compliance registers, cash collection summaries, customer ledgers, and secure CSV data exports.

* **Primary UI View:** [`src/pages/Reports.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Reports.jsx)
* **Backend IPC Channels:** `reports:get-loan-register`, `reports:get-collection-report`, `reports:get-customer-ledger`
* **Frontend Service:** [`src/services/reportService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/reportService.js)
* **Security:** Neutralizes CSV formula injection starting with `=`, `+`, `-`, or `@`.

---

## 11. Settings & Shop Configuration Module

### Overview & Capabilities
Stores shop identity, default rates, PRAGMA database health checks, and database backup management.

* **Primary UI View:** [`src/pages/Settings.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Settings.jsx)
* **Backend IPC Channels:** `settings:get-all`, `settings:save`, `settings:create-backup`, `settings:list-backups`, `settings:verify-integrity`, `settings:restore-backup`
* **Frontend Service:** [`src/services/settingService.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/services/settingService.js)

---

## 12. Tasks & Reminders Module

### Overview & Capabilities
Tracks operational deadlines and overdue pawn loans requiring follow-up notices.

* **Primary UI View:** [`src/pages/Tasks.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/pages/Tasks.jsx)
* **Core Views:**
  * **Overdue Follow-up List:** Active loans past their maturity date.
  * **Upcoming Maturity Alerts:** Active loans maturing within the next 15 days.

---

## 13. Bilingual Tamil/English Language Module

* **Implementation:** [`src/context/LanguageContext.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/context/LanguageContext.jsx) & [`src/i18n/translations.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/i18n/translations.js)
* **Features:** 100% dictionary coverage across all navigation labels, table headers, form inputs, status badges, and legal receipt terms. Persisted in `localStorage`.

---

## 14. Light / Dark Fintech Theme System

* **Implementation:** [`src/context/ThemeContext.jsx`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/context/ThemeContext.jsx) & [`src/styles/index.css`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/src/styles/index.css)
* **Palettes:**
  * **Light Theme:** Banking slate and warm amber accents.
  * **Dark Theme:** Midnight Obsidian (`#0b0f19`, `#141c2e`) with Luxury Gold branding (`#f59e0b`, `#fbbf24`). High-contrast typography ensures zero invisible text in search dropdowns and tables.




<div class="page-break"></div>


---

# Implemented Financial & Business Logic Rules

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Business Rules & Financial Mathematical Engine Specification  

---

## 1. Mathematical Formulas & Financial Engine (Implemented in Code)

The financial calculation logic is implemented in [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js) in the pure function `calculateLoanInterestSummary(loan, payments, calculationDateStr)`.

### 1.1 Agreed Monthly Interest Rule (Daily Pro-Rata)
Interest accrues on a daily basis using an agreed 30-day commercial month basis:

$$\text{Daily Interest Rate} = \frac{\text{Monthly Rate (\%)} / 100}{30}$$

$$\text{Daily Interest (Paise)} = \text{Outstanding Principal (Paise)} \times \left(\frac{\text{Monthly Rate} / 100}{30}\right)$$

$$\text{Gross Interest (Paise)} = \text{Daily Interest} \times \text{Elapsed Days}$$

#### Concrete Example:
* Principal: ₹50,000.00 (`5000000` paise)
* Monthly Rate: 1.5%
* Daily Rate: $\frac{0.015}{30} = 0.0005$ (0.05% per day)
* Daily Accrual: $5,000,000 \times 0.0005 = 2,500\text{ paise} = ₹25.00\text{ / day}$
* At 10 Days: $2,500 \times 10 = 25,000\text{ paise} = ₹250.00$
* At 30 Days: $2,500 \times 30 = 75,000\text{ paise} = ₹750.00$
* At 33 Days: $2,500 \times 33 = 82,500\text{ paise} = ₹825.00$

---

### 1.2 Dated Segmented Intervals for Partial Principal Repayments
When a borrower makes partial principal repayments on dates between the pledge date and the settlement date, interest is calculated across distinct dated intervals.

Let the pledge date be $D_0$ with initial principal $P_0$. Let there be $k$ partial principal repayment events at dates $D_1 < D_2 < \dots < D_k \le D_{\text{calc}}$ with repayments $R_1, R_2, \dots, R_k$:

1. **Segment 1 ($D_0 \rightarrow D_1$):** Duration $\Delta t_1 = D_1 - D_0$. Principal $P_0$.
   $$\text{Interest}_1 = P_0 \times \text{Daily Rate} \times \Delta t_1$$
   $$\text{Principal}_1 = P_0 - R_1$$

2. **Segment $i$ ($D_{i-1} \rightarrow D_i$):** Duration $\Delta t_i = D_i - D_{i-1}$. Principal $P_{i-1}$.
   $$\text{Interest}_i = P_{i-1} \times \text{Daily Rate} \times \Delta t_i$$
   $$\text{Principal}_i = P_{i-1} - R_i$$

3. **Final Segment ($D_k \rightarrow D_{\text{calc}}$):** Duration $\Delta t_{\text{final}} = D_{\text{calc}} - D_k$. Current balance $P_k$.
   $$\text{Interest}_{\text{final}} = P_k \times \text{Daily Rate} \times \Delta t_{\text{final}}$$

4. **Gross Accrued Interest:**
   $$\text{Gross Accrued Interest} = \text{round}\left(\sum_{i=1}^{k} \text{Interest}_i + \text{Interest}_{\text{final}}\right)$$

5. **Outstanding Accrued Interest:**
   $$\text{Outstanding Interest} = \max\left(0, \text{Gross Accrued Interest} - \sum \text{Previously Paid Interest}\right)$$

---

### 1.3 Weekly Interest Calculation Rule
For short-term or weekly pledge loans (`interest_type = 'WEEKLY'`):
* Elapsed days are converted into elapsed weeks:
  $$\text{Elapsed Weeks} = \begin{cases} 0 & \text{if } \text{Elapsed Days} = 0 \\ \max\left(1, \lceil\text{Elapsed Days} / 7\rceil\right) & \text{if } \text{Elapsed Days} > 0 \end{cases}$$
* Accrued interest is computed as:
  $$\text{Weekly Accrued Interest (Paise)} = \text{round}\left(\text{Remaining Principal} \times \left(\frac{\text{Weekly Rate (\%)}}{100}\right) \times \text{Elapsed Weeks}\right)$$

---

### 1.4 Leap Year & Calendar Day Count Logic
* Day counts are calculated using standard ISO UTC date arithmetic:
  $$\text{Elapsed Days} = \lfloor(T_{\text{calc}} - T_{\text{pledge}}) / (1000 \times 60 \times 60 \times 24)\rfloor$$
* **Leap Years:** Exact calendar days are honored:
  * February 1, 2024 to March 1, 2024 = **29 elapsed days** (Leap Year).
  * February 1, 2025 to March 1, 2025 = **28 elapsed days** (Standard Year).

---

### 1.5 Rounding & Financial Precision
1. **Paise Rounding:** All fractional interest paise generated by floating-point multipliers are rounded to the nearest integer paise using standard rounding: `Math.round(grossAccrued)`.
2. **Component Equality:**
   $$\text{total\_amount\_paise} = \text{principal\_component\_paise} + \text{interest\_component\_paise} + \text{penalty\_component\_paise}$$
   Any payment transaction where the total does not match the sum of its parts is rejected by the database constraint `chk_total_components`.

---

### 1.6 Gold Jewelry Weight Arithmetic
1. **Integer Milligrams:** All weights are converted from decimal grams to integer milligrams upon entry:
   $$\text{Weight in mg} = \text{round}(\text{Weight in Grams} \times 1000)$$
2. **Net Weight Calculation:**
   $$\text{Net Weight (mg)} = \text{Gross Weight (mg)} - \text{Stone Weight (mg)}$$
3. **Weight Validation Constraint:**
   $$\text{Gross Weight} > \text{Stone Weight} \ge 0$$
   $$\text{Net Weight} > 0$$

---

## 2. Section A: Rules Confirmed in Source Code

The following business rules are verified to be fully implemented, constrained by SQLite checks, and tested across all suites:

| Rule Code | Rule Description | Enforcing File |
| :--- | :--- | :--- |
| **BR-01** | Primary mobile number must contain exactly 10 digits. | `customerHandler.js` |
| **BR-02** | Duplicate active phone numbers for different customers are prohibited. | `customerHandler.js` |
| **BR-03** | Customer deletion is blocked if the customer has any pledge loans (`RESTRICT`). | `loans` table FK |
| **BR-04** | A FIXED loan must have a non-null maturity date. | `chk_fixed_due_date` |
| **BR-05** | An OPEN loan may have a `NULL` maturity date. | `loans` table schema |
| **BR-06** | Loan maturity date must be equal to or greater than pledge date. | `chk_maturity_after_pledge` |
| **BR-07** | Pledged ornaments must have $\text{Gross Weight} > \text{Stone Weight}$. | `chk_weights` |
| **BR-08** | Principal repayments cannot exceed remaining outstanding principal balance. | `paymentHandler.js` |
| **BR-09** | Interest-only payments reduce accrued interest but leave principal unchanged. | `paymentHandler.js` |
| **BR-10** | A loan cannot close while unpaid principal balance remains ($>0$). | `paymentHandler.js` |
| **BR-11** | A loan cannot close while unpaid accrued interest remains without an authorized concession. | `paymentHandler.js` |
| **BR-12** | Interest concessions/waivers require a mandatory text reason ($\ge 3$ characters). | `paymentHandler.js` |
| **BR-13** | Once a loan is `CLOSED`, all subsequent payments against it are rejected. | `paymentHandler.js` |
| **BR-14** | Overdue loans are defined as active loans where `maturity_date < CURRENT_DATE`. | `reportHandler.js` |

---

## 3. Section B: Business Decisions Recommended for Shop Owner Alignment

The following aspects are configurable or follow standard assumptions, but should be confirmed with the shop owner:

1. **Default Interest Rates:** Current defaults in `app_settings` are `1.5%` per month for monthly loans and `0.5%` per week for weekly loans. *Confirm if the shop owner uses different standard rates.*
2. **Grace Period for Overdue Loans:** The system currently marks a loan overdue immediately on the day after the maturity date. *Confirm if a 7-day or 15-day grace period is customarily allowed before formal notice generation.*
3. **Overdue Penalty Interest Rate:** The database includes a `penalty_component_paise` field, but does not auto-assess an automated penalty percentage. Penalties are currently entered manually during repayment. *Confirm if an automated penalty rule (e.g. additional 0.5% per month) should be applied.*
4. **Standard Loan Tenor:** Default duration is currently 12 months for monthly loans and 12 weeks for weekly loans. *Confirm if different standard terms are preferred.*

---

## 4. Section C: Unimplemented / Out-of-Scope Business Rules

The following features were identified as not currently implemented in the codebase:
1. **Partial Ornament Release:** Releasing 1 out of 3 pledged items upon partial principal reduction is not currently supported; all items remain pledged until full settlement.
2. **Statutory Auction Workflow:** Formal public auction recording, bidder logging, auction notice printing, and surplus remittance under the Tamil Nadu Pawn Brokers Act are not currently automated.
3. **Compound Interest / Capitalization:** The system strictly uses simple interest with segmented daily accrual; accrued interest is never capitalized into principal.




<div class="page-break"></div>


---

# API & IPC Interface Documentation

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** IPC Bridge Contract & Channel Specification  

---

## 1. IPC Bridge Architecture & Envelope Format

Communication between the React renderer and the Electron main process is routed through allowlisted asynchronous IPC channels using `ipcRenderer.invoke()` and `ipcMain.handle()`.

### Standard Response Envelope
All IPC handlers return a standardized envelope object:

```typescript
interface IpcResponse<T = any> {
  success: boolean;       // true if operation succeeded, false on error
  data?: T;               // payload returned on success
  error?: string;         // human-readable error message on failure
  message?: string;       // optional confirmation or notification message
}
```

---

## 2. Complete IPC Channel Reference (23 Channels)

The table below catalogs all 23 allowlisted IPC channels exposed through `window.api` across 6 functional domains:

| # | IPC Channel Name | Preload Invoker (`window.api`) | Domain Handler | Purpose |
|---|---|---|---|---|
| 1 | `db:get-status` | `database.getStatus()` | `databaseHandler.js` | Retrieves SQLite connection state, mode (TEST/LIVE), DB path, schema version |
| 2 | `customers:search` | `customers.search(query)` | `customerHandler.js` | Substring search across name, phone, customer code |
| 3 | `customers:get-by-id` | `customers.getById(id)` | `customerHandler.js` | Fetches single customer with pledge history |
| 4 | `customers:create` | `customers.create(payload)` | `customerHandler.js` | Validates & registers customer with auto `CUST-XXXX` |
| 5 | `customers:update` | `customers.update(payload)` | `customerHandler.js` | Updates existing customer KYC and contact fields |
| 6 | `loans:list` | `loans.list(filters)` | `loanHandler.js` | Fetches loans with status filter and customer joins |
| 7 | `loans:get-by-id` | `loans.getById(id)` | `loanHandler.js` | Fetches loan contract details and ornament items |
| 8 | `loans:create` | `loans.create(payload)` | `loanHandler.js` | Transactional pledge creation with items and `L-XXXX` |
| 9 | `ornaments:get-master` | `ornaments.getMaster()` | `loanHandler.js` | Lists master gold ornament types |
| 10 | `ornaments:add-custom` | `ornaments.addCustom(payload)` | `loanHandler.js` | Adds new custom ornament category to master table |
| 11 | `payments:get-loan-summary` | `payments.getLoanSummary(loanId)` | `paymentHandler.js` | Computes pro-rata daily accrued interest & payoff balance |
| 12 | `payments:record` | `payments.record(payload)` | `paymentHandler.js` | Records interest/principal payment, auto `RCP-XXXX` |
| 13 | `payments:list` | `payments.list(filters)` | `paymentHandler.js` | Lists collection transactions with date range filters |
| 14 | `reports:get-dashboard-metrics` | `reports.getDashboardMetrics()` | `reportHandler.js` | Aggregates active loans, collections, overdue counts |
| 15 | `reports:get-loan-register` | `reports.getLoanRegister(filters)`| `reportHandler.js` | Generates detailed loan registry with totals |
| 16 | `reports:get-collection-report` | `reports.getCollectionReport(filters)`| `reportHandler.js` | Generates collection history breakdown |
| 17 | `reports:get-customer-ledger` | `reports.getCustomerLedger(customerId)` | `reportHandler.js` | Generates comprehensive individual customer ledger |
| 18 | `settings:get-all` | `settings.getAll()` | `settingHandler.js` | Loads shop configuration key-value dictionary |
| 19 | `settings:save` | `settings.save(payload)` | `settingHandler.js` | Persists shop branding and interest rate settings |
| 20 | `settings:create-backup` | `settings.createBackup()` | `settingHandler.js` | Triggers SQLite online WAL backup to file |
| 21 | `settings:list-backups` | `settings.listBackups()` | `settingHandler.js` | Lists historical backups from `backup_history` |
| 22 | `settings:verify-integrity` | `settings.verifyIntegrity()` | `settingHandler.js` | Runs `PRAGMA integrity_check` & `foreign_key_check` |
| 23 | `settings:restore-backup` | `settings.restoreBackup(payload)` | `settingHandler.js` | Restores database from verified backup file |

---

### 2.1 Database Health Domain

#### `db:get-status`
* **Preload API:** `window.api.database.getStatus()`
* **Service:** `databaseService.getStatus()`
* **Handler:** [`electron/ipc/databaseHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/databaseHandler.js)
* **Payload:** None.
* **Response Data:**
  ```json
  {
    "connected": true,
    "mode": "TEST",
    "path": "C:\\Users\\Kishore\\OneDrive\\Desktop\\sri_gold_pawn_shop_testing.sqlite",
    "schemaVersion": 5,
    "error": null
  }
  ```

---

### 2.2 Customer Domain

#### `customers:search`
* **Preload API:** `window.api.customers.search(query)`
* **Service:** `customerService.search(query)`
* **Handler:** [`electron/ipc/customerHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/customerHandler.js)
* **Payload:** `query` (string) — matches name, phone, or `customer_code`.
* **Response Data:** Array of customer objects (`LIMIT 50`).

#### `customers:get-by-id`
* **Preload API:** `window.api.customers.getById(id)`
* **Service:** `customerService.getById(id)`
* **Handler:** `customerHandler.js`
* **Payload:** `id` (integer)
* **Response Data:** Full customer record with nested `loans` array.

#### `customers:create`
* **Preload API:** `window.api.customers.create(payload)`
* **Service:** `customerService.create(payload)`
* **Handler:** `customerHandler.js`
* **Payload Schema:**
  ```json
  {
    "name": "Ramesh Kumar",
    "phone": "9876543210",
    "alternate_phone": "9840123456",
    "address": "42 Bazaar Street",
    "city": "Tirunelveli",
    "pincode": "627001",
    "id_proof_type": "AADHAAR",
    "id_proof_number": "123456789012"
  }
  ```
* **Response Data:** Created customer object with auto-generated `customer_code` (e.g. `'CUST-0001'`).

#### `customers:update`
* **Preload API:** `window.api.customers.update(payload)`
* **Service:** `customerService.update(payload)`
* **Handler:** `customerHandler.js`
* **Payload Schema:** Customer object containing `id` and updated fields.

---

### 2.3 Loan & Ornament Domain

#### `loans:list`
* **Preload API:** `window.api.loans.list(filters)`
* **Service:** `loanService.list(filters)`
* **Handler:** [`electron/ipc/loanHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/loanHandler.js)
* **Payload Schema:**
  ```json
  {
    "status": "ACTIVE",      // "ALL" | "ACTIVE" | "OVERDUE" | "CLOSED"
    "search": "L-0001"       // optional substring filter
  }
  ```
* **Response Data:** Array of loan objects decorated with `customer_name`, `customer_phone`, and total weights.

#### `loans:get-by-id`
* **Preload API:** `window.api.loans.getById(id)`
* **Service:** `loanService.getById(id)`
* **Handler:** `loanHandler.js`
* **Payload:** `id` (integer)
* **Response Data:** Loan contract record with itemized `items` array and customer details.

#### `loans:create`
* **Preload API:** `window.api.loans.create(payload)`
* **Service:** `loanService.create(payload)`
* **Handler:** `loanHandler.js`
* **Payload Schema:**
  ```json
  {
    "customer_id": 1,
    "principal_amount_paise": 5000000,
    "monthly_interest_rate_pct": 1.5,
    "interest_type": "MONTHLY",
    "interest_duration": 12,
    "loan_type": "FIXED",
    "pledge_date": "2026-11-17",
    "due_date": "2027-11-17",
    "notes": "Pledged 2 gold ornaments",
    "items": [
      {
        "ornament_type": "Ring",
        "description": "22K Solitaire",
        "purity": "22K",
        "item_count": 1,
        "gross_weight_mg": 8500,
        "stone_weight_mg": 500,
        "net_weight_mg": 8000,
        "estimated_value_paise": 4800000
      }
    ]
  }
  ```
* **Response Data:** Newly created loan record with auto-generated `loan_number` (e.g. `'L-0001'`).

#### `ornaments:get-master`
* **Preload API:** `window.api.ornaments.getMaster()`
* **Service:** `loanService.getOrnamentsMaster()`
* **Handler:** `loanHandler.js`
* **Payload:** None.
* **Response Data:** Array of active ornament types from `ornament_master`.

#### `ornaments:add-custom`
* **Preload API:** `window.api.ornaments.addCustom(payload)`
* **Service:** `loanService.addCustomOrnament(payload)`
* **Handler:** `loanHandler.js`
* **Payload Schema:** `{ "name": "Vanki", "default_purity": "22K" }`

---

### 2.4 Payment & Interest Domain

#### `payments:get-loan-summary`
* **Preload API:** `window.api.payments.getLoanSummary(loanId)`
* **Service:** `paymentService.getLoanSummary(loanId)`
* **Handler:** [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js)
* **Payload:** `loanId` (integer)
* **Response Data:**
  ```json
  {
    "loan": { ... },
    "payments": [ ... ],
    "totalPaidPrincipalPaise": 2000000,
    "totalPaidInterestPaise": 75000,
    "totalPaidPenaltyPaise": 0,
    "remainingPrincipalPaise": 3000000,
    "elapsedDays": 30,
    "accruedInterestPaise": 75000,
    "outstandingInterestPaise": 0,
    "totalOutstandingPaise": 3000000,
    "segmentBreakdown": [ ... ],
    "isClosed": false
  }
  ```

#### `payments:record`
* **Preload API:** `window.api.payments.record(payload)`
* **Service:** `paymentService.record(payload)`
* **Handler:** `paymentHandler.js`
* **Payload Schema:**
  ```json
  {
    "loan_id": 1,
    "payment_type": "INTEREST",
    "payment_date": "2026-11-17",
    "total_amount_paise": 75000,
    "principal_component_paise": 0,
    "interest_component_paise": 75000,
    "penalty_component_paise": 0,
    "payment_mode": "CASH",
    "reference_txn_id": null,
    "notes": "Monthly interest payment",
    "is_settlement": false,
    "interest_concession_paise": 0,
    "concession_reason": ""
  }
  ```
* **Response Data:** Created payment record with auto-generated `receipt_number` (e.g. `'RCP-0001'`) and `is_closed` boolean.

#### `payments:list`
* **Preload API:** `window.api.payments.list(filters)`
* **Service:** `paymentService.list(filters)`
* **Handler:** `paymentHandler.js`
* **Payload Schema:** `{ "start_date": "2026-11-01", "end_date": "2026-11-17", "search": "" }`

---

### 2.5 Reports & Dashboard Domain

#### `reports:get-dashboard-metrics`
* **Preload API:** `window.api.reports.getDashboardMetrics()`
* **Service:** `reportService.getDashboardMetrics()`
* **Handler:** [`electron/ipc/reportHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/reportHandler.js)
* **Response Data:** Aggregated counts (`totalCustomers`, `totalActiveLoans`, `totalClosedLoans`, `totalOverdueLoans`, `totalPrincipalOutstandingPaise`, `todayCollections`, `recentLoans`, `recentPayments`).

#### `reports:get-loan-register`
* **Preload API:** `window.api.reports.getLoanRegister(filters)`
* **Service:** `reportService.getLoanRegister(filters)`
* **Handler:** `reportHandler.js`
* **Payload Schema:** `{ "status": "ACTIVE", "start_date": "", "end_date": "", "interest_type": "ALL", "search": "" }`
* **Response Data:** `{ "items": [ ... ], "totals": { "count": 10, "sumPrincipalPaise": 50000000, ... } }`

#### `reports:get-collection-report`
* **Preload API:** `window.api.reports.getCollectionReport(filters)`
* **Service:** `reportService.getCollectionReport(filters)`
* **Handler:** `reportHandler.js`
* **Payload Schema:** `{ "start_date": "2026-11-01", "end_date": "2026-11-17", "payment_mode": "ALL", "search": "" }`

#### `reports:get-customer-ledger`
* **Preload API:** `window.api.reports.getCustomerLedger(customerId)`
* **Service:** `reportService.getCustomerLedger(customerId)`
* **Handler:** `reportHandler.js`
* **Payload:** `customerId` (integer)
* **Response Data:** `{ "customer": { ... }, "loans": [ ... ], "payments": [ ... ] }`

---

### 2.6 Settings & Backup Domain

#### `settings:get-all`
* **Preload API:** `window.api.settings.getAll()`
* **Service:** `settingService.getAll()`
* **Handler:** [`electron/ipc/settingHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/settingHandler.js)
* **Response Data:** Key-value dictionary of all rows from `app_settings`.

#### `settings:save`
* **Preload API:** `window.api.settings.save(settingsObj)`
* **Service:** `settingService.save(settingsObj)`
* **Handler:** `settingHandler.js`
* **Payload Schema:** Key-value object of settings to update/insert.

#### `settings:create-backup`
* **Preload API:** `window.api.settings.createBackup()`
* **Service:** `settingService.createBackup()`
* **Handler:** `settingHandler.js`
* **Response Data:** `{ "filename": "sri_gold_backup_...", "filepath": "...", "size_bytes": 163840 }`

#### `settings:list-backups`
* **Preload API:** `window.api.settings.listBackups()`
* **Service:** `settingService.listBackups()`
* **Handler:** `settingHandler.js`
* **Response Data:** Recent 50 backup history records from `backup_history`.

#### `settings:verify-integrity`
* **Preload API:** `window.api.settings.verifyIntegrity()`
* **Service:** `settingService.verifyIntegrity()`
* **Handler:** `settingHandler.js`
* **Response Data:** `{ "integrity": "OK", "foreign_keys": "OK", "healthy": true }`

#### `settings:restore-backup`
* **Preload API:** `window.api.settings.restoreBackup(payload)`
* **Service:** `settingService.restoreBackup(payload)`
* **Handler:** `settingHandler.js`
* **Payload Schema:** `{ "filepath": "C:\\path\\to\\backup.sqlite", "confirmed": true }`




<div class="page-break"></div>


---

# Testing & Quality Assurance Documentation

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Test Strategy, Automated Suites & Quality Audit Reference  

---

## 1. Testing Philosophy & Verification Strategy

The application employs a layered verification strategy to guarantee financial correctness, data isolation, and crash resilience:

```mermaid
graph TD
    A["Layer 1: Unit & Calculation Engine Tests\n(Pure math, daily interest, leap years, paise rounding)"] --> B["Layer 2: Database Schema & Migration Tests\n(Fresh DB v1->v5, FK checks, atomic sequences)"]
    B --> C["Layer 3: IPC Boundary & Validation Tests\n(Input guards, SQL injection, overpayment blocks)"]
    C --> D["Layer 4: Packaging & ASAR Simulation Tests\n(Path resolution, read-only ASAR compliance, direct ASAR audit)"]
    D --> E["Layer 5: Local Manual UI Testing\n(npm run dev:test on isolated Desktop database)"]
```

---

## 2. Automated Test Suite Inventory

All canonical verification harnesses are maintained in the [`scratch/`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch) directory and run via Electron:

| Test Harness File | Test Count | Execution Time | Purpose & Scope | Latest Result |
| :--- | :---: | :---: | :--- | :---: |
| [`test_master_comprehensive_audit.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/test_master_comprehensive_audit.js) | **89** | ~1.2s | End-to-end regression audit covering fresh DB init, migrations 1 $\rightarrow$ 5, Unicode Tamil strings, foreign key enforcement, leap years, interest math, partial payments, settlement guardrails, CSV formula injection, and 500-record benchmarks. | **89 / 89 PASSED (100%)** |
| [`test_all_possibilities_deep.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/test_all_possibilities_deep.js) | **67** | ~2.8s | Exhaustive boundary suite testing customer validations (bad phones, bad names), custom ornaments, FIXED/OPEN loan constraints, weight checks ($\text{gross} > \text{stone}$), principal overpayments, settlement closures, reports, settings, online WAL backups, and restart persistence. | **67 / 67 PASSED (100%)** |
| [`audit_asar_direct.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/audit_asar_direct.js) | **6** | ~0.5s | Low-level archive inspector directly auditing `release/win-unpacked/resources/app.asar`. Confirms zero scratch files, zero `.sqlite` files, zero test files, presence of `dist/index.html`, and absence of `fs.mkdirSync(scratchDir)`. | **6 / 6 PASSED (100%)** |
| [`test_disposable_validation.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/test_disposable_validation.js) | **7** | ~0.8s | Tests database initialization inside an isolated disposable directory path, ensuring full lifecycle operations succeed without writing to `__dirname`. | **7 / 7 PASSED (100%)** |
| [`test_packaged_init_simulation.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/test_packaged_init_simulation.js) | **4** | ~0.6s | Simulates packaged execution (`app.isPackaged = true`) to verify clean SQLite initialization and log generation in the physical database folder. | **4 / 4 PASSED (100%)** |
| [`verify_live_clean.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/verify_live_clean.js) | **1** | ~0.4s | Read-only auditor verifying the production LIVE database (`%APPDATA%`) remains exactly at 163,840 bytes with 1 customer, 0 loans, and 0 payments. | **VERIFIED CLEAN** |
| [`verify_packaged_asar.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/scratch/verify_packaged_asar.js) | **3** | ~0.5s | Inspects unpacked resources and directory listings in packaged releases. | **VERIFIED CLEAN** |

**Total Automated Test Coverage:** **156 Core Tests — 100% Passing**.

---

## 3. How to Execute Test Suites

### 3.1 Running the Master Quality Audit (89 Tests)
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=& node_modules\electron\dist\electron.exe scratch\test_master_comprehensive_audit.js"
```

### 3.2 Running the All-Possibilities Deep Suite (67 Tests)
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=& node_modules\electron\dist\electron.exe scratch\test_all_possibilities_deep.js"
```

### 3.3 Running the Direct ASAR Archive Audit
```cmd
cmd.exe /c "node scratch\audit_asar_direct.js"
```

### 3.4 Running the LIVE Database Cleanliness Check
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=1& node_modules\electron\dist\electron.exe scratch\verify_live_clean.js"
```

---

## 4. Manual UI Verification Checklist

Before releasing a production build or deploying to the shop owner's laptop, execute this manual testing checklist using `run_test.bat` (local TEST mode):

### Checklist Items
- [ ] **Launch & Mode Banner:**
  - Launch application using `run_test.bat`.
  - Verify window title displays: `Sri Gold Pawn Shop Billing [TEST DATABASE]`.
  - Verify top header shows `● SQLite Connected (WAL Mode)` in green.
- [ ] **Bilingual Language Switch:**
  - Click `IN தமிழ்` in the header; verify all page headings, navigation tabs, and buttons switch to Tamil.
  - Click `GB English`; verify instant reversion to English.
- [ ] **Dark Mode Contrast Check (Recent Fix Verification):**
  - Switch to `🌙 Dark` theme.
  - Open **Loans** $\rightarrow$ Click `+ New Gold Loan (Pledge)`.
  - Type a name into "Search Existing Customer". Verify the dropdown list appears on a dark card (`var(--bg-card)`) with crisp, readable text (confirming no disappearing white-on-white text).
  - Verify the Net Gold Weight column text is bright and readable (`var(--text-dark)`).
- [ ] **Pawn Loan Pledge Creation:**
  - Register a new customer or select an existing test customer.
  - Enter Principal Amount (e.g. ₹40,000).
  - Add two jewelry items (e.g. Ring gross 8.5g stone 0.5g; Chain gross 15.0g stone 0.0g).
  - Verify computed net gold weight equals 23.000g.
  - Submit loan; verify receipt preview modal opens with `L-XXXX` loan number.
- [ ] **Repayment & Settlement:**
  - Navigate to **Payments** $\rightarrow$ Record an interest payment (₹600.00). Verify remaining principal remains unchanged.
  - Record a partial principal repayment (₹10,000.00). Verify remaining principal decreases to ₹30,000.00.
  - Click "Full Settlement"; verify loan closes and status changes to `CLOSED`.
- [ ] **Receipt Print & PDF Export:**
  - In the invoice preview modal, click `Print Receipt`. Verify print dialog opens with clean margins.
  - Click `Download PDF`. Verify a `.pdf` file downloads containing the bilingual pledge ticket.
- [ ] **Online Database Backup:**
  - Navigate to **Settings** $\rightarrow$ Click `Create Database Backup Now`.
  - Verify a new backup entry appears in the list with positive file size (~163 KB).

---

## 5. Untested Workflows & Known Testing Limitations

1. **Physical Thermal Printer Hardware:** While browser printing (`window.print()`) and standard A4/A5 PDF generation are fully tested, physical testing on dedicated 80mm ESC/POS thermal receipt printers must be verified on-site with the shop's specific hardware.
2. **Multi-User Network Concurrency:** The application is architected strictly as a standalone single-machine offline desktop app. Simultaneous multi-workstation network sharing over SMB is out of scope and untested.




<div class="page-break"></div>


---

# Deployment & Administration Guide

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Target Platform:** Windows 10 / Windows 11 (64-bit)  
**Document Type:** Production Deployment, Setup & Disaster Recovery Manual  

---

## 1. System Requirements & Prerequisites

### Minimum Hardware Specifications (Shop Computer)
* **Processor:** Intel Core i3 / AMD Ryzen 3 (Dual-Core 2.0 GHz or higher).
* **RAM:** 4 GB minimum (8 GB recommended for heavy reporting).
* **Storage:** 500 MB free disk space for application files + 5 GB free for database backups.
* **Display:** $1280 \times 800$ resolution or higher (1080p recommended).
* **Peripherals:** USB Laser/Inkjet or Thermal Printer for receipts.

### Software Prerequisites
* **Operating System:** Windows 10 (Build 19041+) or Windows 11 64-bit.
* **Development Environment (For Building):**
  * Node.js v20.x LTS (64-bit).
  * Git for Windows.

---

## 2. Setting Up the Development Machine

1. **Clone the Repository:**
   ```cmd
   git clone <repository-url> "C:\Users\Kishore\OneDrive\Desktop\siva"
   cd "C:\Users\Kishore\OneDrive\Desktop\siva"
   ```
2. **Install Dependencies:**
   ```cmd
   npm install
   ```
   *Note: Do NOT run `npm rebuild` or `electron-rebuild`.* The repository bundles the pre-compiled `better-sqlite3` native binary for Electron 34.5.8.
3. **Launch Local TEST Mode:**
   Double-click `run_test.bat` or run:
   ```cmd
   npm run dev:test
   ```
4. **Verify TEST Mode Isolation:**
   * Verify window title reads: `Sri Gold Pawn Shop Billing [TEST DATABASE]`.
   * Verify active database file on Desktop:
     `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite`

---

## 3. Building the Windows Production Installer (Instructions Only)

> [!IMPORTANT]
> **Strict Policy Reminder:** Do not build the installer without prior explicit authorization from the project owner. Perform all testing locally first.

When authorized to generate the production installer:

1. **Compile the React Production Bundle:**
   ```cmd
   cmd.exe /c "npm run build:react"
   ```
   *Verify that Vite exits with code 0 and generates `dist/index.html`.*

2. **Generate the Standalone NSIS Installer:**
   ```cmd
   cmd.exe /c "npx electron-builder --win nsis --x64"
   ```
   *Output generated in:* `release\Sri Gold Pawn Shop Billing Setup 1.0.0.exe` (~92 MB).

3. **Verify the Built ASAR Package:**
   ```cmd
   cmd.exe /c "node scratch\audit_asar_direct.js"
   ```
   *Ensure all 6 checks report PASS (zero scratch files, zero `.sqlite` files, safe logging enabled).*

---

## 4. Production Installation on the Shop Owner Laptop

1. **Transfer the Installer:**
   Copy `Sri Gold Pawn Shop Billing Setup 1.0.0.exe` to the shop owner's laptop via a secure USB drive.
2. **Execute Installation:**
   * Double-click `Sri Gold Pawn Shop Billing Setup 1.0.0.exe`.
   * Choose installation directory (Default: `C:\Users\<User>\AppData\Local\Programs\sri-gold-pawn-shop-billing`).
   * Check "Create Desktop Shortcut".
   * Click **Install**.
3. **First-Time Launch (Production LIVE Mode):**
   * Launch from the desktop shortcut: **Sri Gold Pawn Shop**.
   * The application automatically initializes the production database at:
     ```text
     %APPDATA%\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite
     ```
   * The dashboard will display: `● SQLite Connected (WAL Mode)`.

---

## 5. Initial Shop Configuration

Upon initial launch on the production laptop:
1. Navigate to **Settings** (`⚙️ Settings` in sidebar).
2. Configure **Shop Identity:**
   * **Shop Name:** e.g., `Sri Gold Pawn Shop & Jewellers`
   * **Shop Tagline:** e.g., `Licensed Pawn Broker & Gold Loan Services`
   * **Shop Phone:** e.g., `9840123456`
   * **Shop Address:** Full physical address with Pincode.
3. Configure **Default Interest Rates:**
   * Default Monthly Rate: `1.5`%
   * Default Weekly Rate: `0.5`%
4. Configure **Receipt Legal Disclaimer:**
   * Customize terms regarding redemption timeframes and notice periods under the Tamil Nadu Pawn Brokers Act.
5. Click **Save Settings**.

---

## 6. Daily Backup Strategy & Procedures

### Automated Online Backup (Recommended Daily at Shop Closing)
1. In the application, navigate to **Settings** $\rightarrow$ Click **Create Database Backup Now**.
2. The system executes `db.backup()`, capturing all committed WAL data consistently into:
   ```text
   %APPDATA%\sri-gold-pawn-shop-billing\backups\sri_gold_backup_YYYY-MM-DD-HH-mm-ss.sqlite
   ```
3. A confirmation notification will display the backup filename and exact size.

### Off-Site Backup Procedure (Weekly / Monthly)
To protect against laptop hardware failure or physical loss:
1. Insert an external USB flash drive.
2. Copy the entire `%APPDATA%\sri-gold-pawn-shop-billing\backups\` folder to the external drive.
3. Store the flash drive safely off-site.

---

## 7. Disaster Recovery & Emergency Database Restore

In the event of accidental data corruption, OS reinstallation, or laptop replacement:

### Scenario A: In-App Validated Restore
1. Launch application $\rightarrow$ Navigate to **Settings**.
2. Under "Recent Backup Snapshots", locate the desired backup file.
3. Click **Restore**.
4. Read the warning prompt and check: `[x] I understand this will replace newer records`.
5. Click **Confirm Restore**.
6. The system verifies PRAGMA integrity, creates an automatic safety pre-backup, replaces the database, and reboots SQLite cleanly.

### Scenario B: Manual File-Level Cold Recovery
If the application cannot open:
1. Ensure the application process is completely closed (check Task Manager for `Sri Gold Pawn Shop Billing.exe`).
2. Navigate to: `%APPDATA%\sri-gold-pawn-shop-billing\`
3. If temporary WAL files exist (`sri_gold_pawn_shop.sqlite-wal`, `-shm`), delete them.
4. Rename `sri_gold_pawn_shop.sqlite` to `sri_gold_pawn_shop_corrupt.sqlite.bak`.
5. Copy the most recent verified backup from the `backups\` folder into `%APPDATA%\sri-gold-pawn-shop-billing\`.
6. Rename the copied file to `sri_gold_pawn_shop.sqlite`.
7. Launch the application from the desktop shortcut.

---

## 8. Safe Application Update Procedure (Zero Data Loss)

When deploying a new application release:
1. **Never delete the user's `%APPDATA%` directory.**
2. Close the running application.
3. Run the new installer: `Sri Gold Pawn Shop Billing Setup <new-version>.exe`.
4. The installer updates only the application binaries inside `%LOCALAPPDATA%\Programs\...`.
5. All database records, customer data, loan pledges, and past backups in `%APPDATA%` remain untouched.
6. When the new version boots, `initializeSchema()` checks `_schema_meta` and transactionally applies any new incremental migrations (e.g. v5 $\rightarrow$ v6) automatically.




<div class="page-break"></div>


---

# Current Project Status & Technical Audit

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Audit Date:** November 19, 2026  
**Document Type:** Project Health, Risk & Release Readiness Assessment  

---

## 1. Feature Completion Matrix

| Module / Capability | Status | Evidence / Verification | Readiness / Verification Status |
| :--- | :---: | :--- | :---: |
| **1. Core Runtime Architecture** | **Completed** | Electron 34.5.8 + React 19.3.0 + Vite 6.4.3 + better-sqlite3 11.10.0 clean build. | **Verified in TEST mode** |
| **2. Database & Schema Migrations** | **Completed** | Schema version 5, 11 tables, WAL mode, PRAGMA integrity OK, 0 FK errors. Standard unencrypted SQLite. | **Verified in TEST mode** |
| **3. Customer Directory & KYC** | **Completed** | 16/16 boundary tests passed, phone uniqueness, Unicode Tamil support. | **Verified in TEST mode** |
| **4. Gold Ornament Master** | **Completed** | 10 default items seeded, dynamic custom ornament modal verified. | **Verified in TEST mode** |
| **5. New Loan Pledge Workflow** | **Completed** | Multi-item atomic pledges, mg integer arithmetic, FIXED/OPEN loans. | **Verified in TEST mode** |
| **6. Agreed Daily Interest Engine** | **Completed** | Exact daily calculation ($\text{Rate}/100/30$), segmented dated accrual. | **Verified in TEST mode** |
| **7. Repayments & Collections** | **Completed** | Interest vs Principal split, overpayment protection, receipts generated. | **Verified in TEST mode** |
| **8. Loan Settlement & Closure** | **Completed** | Full balance guardrails, concessions with justification, atomic closure. | **Verified in TEST mode** |
| **9. Bilingual Pawn Ticket & Invoicing**| **Completed** | Conforms to Tamil Nadu Form F/G format; browser `window.print()` & jsPDF. | **PENDING physical printer test** |
| **10. Reports & Compliance Registers** | **Completed** | Loan register, collection report, ledger, formula-injection safe CSV. | **Verified in TEST mode** |
| **11. Settings & Online WAL Backups** | **Completed** | Key-value settings, `db.backup()` WAL hot backup, pre-restore check. | **Verified in TEST mode** |
| **12. Tasks & Overdue Alerts** | **Completed** | Dynamic overdue filtering and 15-day forward maturity horizon alerts. | **Verified in TEST mode** |
| **13. Bilingual Language System** | **Completed** | 100% dictionary coverage in English and Tamil with instant toggle. | **Verified in TEST mode** |
| **14. Fintech Theme System** | **Completed** | Light and Luxury Obsidian Dark modes; contrast tokens verified. | **Verified in TEST mode** |
| **15. Statutory Regulatory Compliance**| **Implemented**| Tamil Nadu Pawn Brokers Act calculation rules and receipt templates. | **PENDING shop owner review** |
| **16. Production Standalone Installer** | **Built (Stale)**| Existing installer built on Nov 5, 2026 in `release/`. | **PENDING fresh rebuild** |

---

## 2. Recent Bug Fixes & Technical Resolutions

### 2.1 Packaged SQLite Initialization Failure (Resolved)
* **Observed Symptom:** In the packaged installer, the app launched but displayed `DB Offline` and `Database has not been initialized. Call initDatabase() first.`
* **Root Cause:** [`electron/database/connection.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/database/connection.js) unconditionally attempted `fs.mkdirSync(scratchDir)`. In the packaged build, `scratchDir` resolved inside the read-only `app.asar` archive, throwing `ENOTDIR` and aborting initialization before SQLite could connect.
* **Resolution:**
  * Removed unconditional `mkdirSync` inside ASAR.
  * Added `if (!app.isPackaged)` to gate scratch directory writes to development mode only.
  * Moved diagnostic verification logs to the physical, writable database parent folder under `%APPDATA%\sri-gold-pawn-shop-billing\init_verification.json`.
  * Restructured [`electron/main.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/main.js) to initialize database before serving IPC requests.
* **Verification:** Confirmed clean via `test_disposable_validation.js`, `test_packaged_init_simulation.js`, and direct ASAR audit.

### 2.2 Dark Mode Text Invisibility & Contrast Issues (Resolved)
* **Observed Symptom:** In Dark Mode, letters disappeared inside the customer search dropdown, selected customer banner, and table headers.
* **Root Cause:** Hardcoded light background styles (`background: '#fff'`, `background: '#f8fafc'`, and `color: '#0f172a'`) in `src/pages/Loans.jsx`, `Customers.jsx`, and `Settings.jsx` caused white text to render on white backgrounds or dark text on dark backgrounds.
* **Resolution:**
  * Replaced all hardcoded colors with responsive design tokens: `var(--bg-card)`, `var(--bg-subtle)`, `var(--border-color)`, `var(--text-dark)`, and `var(--text-muted)`.
  * Verified in `src/styles/index.css` that `.btn-secondary`, `.form-control`, `.modal-content`, and `.table-card-header` have dedicated dark-mode overrides.

### 2.3 Database Startup Failure Handling (Phase 4A - Resolved)
* **Observed Symptom:** If database initialization failed during application startup, Electron previously proceeded to register IPC handlers or open an empty browser window against a non-functioning database.
* **Root Cause:** In `electron/main.js`, `initDatabase()` errors were caught by a simple console log without displaying an error dialog to the operator, without logging fatal diagnostics to `startup.log`, and without cleanly halting application bootstrap before IPC registration and window creation.
* **Resolution:**
  * Imported native `dialog` from `electron`.
  * Restructured startup in `app.whenReady()` to wrap `initDatabase()` with fail-fast fatal handling:
    - On failure, logs `[Electron Main Fatal]` to console with sanitized error.
    - Appends a `FATAL` diagnostic entry to `%APPDATA%\...\startup.log`.
    - Displays native Electron modal error box via `dialog.showErrorBox('Sri Gold Pawn Shop — Database Initialization Error', ...)`.
    - Calls `app.quit()` to exit cleanly.
    - Immediately returns, guaranteeing that `registerIpcHandlers()` and `createWindow()` never execute on a failed database.
  * On success, logs `INFO` to `startup.log`, registers all 23 IPC handlers, and creates the window.
* **Verification:**
  - Syntax check passed: `node --check electron/main.js` (exit code 0).
  - Manual TEST mode verification passed: `cmd.exe /c "set ELECTRON_RUN_AS_NODE=& npm.cmd run dev:test"`. Application initialized `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite`, opened browser window, loaded dashboard, and exited cleanly with zero records changed.

---

## 3. Technical Risks & Mitigation Strategies

| Risk Item | Severity | Mitigation Implemented |
| :--- | :---: | :--- |
| **Accidental Production DB Overwrite** | **HIGH** | Strict database isolation in `connection.js`. `isTestMode()` prevents fallback to LIVE DB. LIVE DB is located exclusively in `%APPDATA%`, while TEST DB is on Desktop. |
| **Database Corruption during Crash** | **MEDIUM** | SQLite configured with `PRAGMA journal_mode = WAL` and `PRAGMA synchronous = NORMAL`. In-flight writes are protected by WAL log files. |
| **Native Module ABI Mismatch** | **HIGH** | Native `better-sqlite3` binary SHA256 is pinned and verified (`46A6EE...` for Electron 34 / ABI 132). `npmRebuild: false` prevents accidental recompilation. |
| **CSV Spreadsheet Injection** | **LOW** | All exported string cells starting with `=`, `+`, `-`, or `@` are sanitized with leading single-quote prefix in `reportHandler.js`. |
| **Database Encryption** | **LOW** | **NOT ENCRYPTED**: Database operates on standard SQLite 3; relies on Windows OS file permissions and user profile segregation. SQLCipher is not installed. |
| **Physical Printer Compatibility** | **MEDIUM** | **PENDING**: Printing uses system print dialog via `window.print()` and client-side jsPDF; physical thermal POS printer integration is not verified against hardware. |

---

## 4. Current Status Summary & Next Actions

1. **Local Development Status:** Clean, stabilized, and passing 100% of automated regression tests (156/156 passed).
2. **Database Status:**
   * **LIVE DB:** 163,840 bytes, exactly intact with 1 baseline customer, 0 loans, 0 payments.
   * **TEST DB:** Active on Desktop with test pledge loans and customers for QA testing.
3. **Installer Status:** An existing installer built on Nov 5 (`92.39 MB`) exists in `release/`. A new installer should be built once final visual manual testing is approved.
4. **Immediate Pending Action:** Shop owner / developer visual manual review using `run_test.bat` (`npm run dev:test`).




<div class="page-break"></div>


---

# Security Architecture & Backup Integrity Guide

**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Version:** 1.0.0  
**Document Type:** Security Posture, Data Protection & Disaster Prevention Manual  

---

## 1. Local Desktop Security Architecture

Unlike cloud applications that are subject to DDoS, credential stuffing, API key exposure, and remote eavesdropping, Sri Gold Pawn Shop Billing operates under an **Air-Gapped / Local-First Desktop Threat Model**:

* **Zero Inbound/Outbound Network Ports:** The application binds no public network ports and opens no outbound telemetry or HTTP connections.
* **No Remote Cloud Storage:** All customer identity data, pledged gold weights, and cash transaction records reside exclusively on the shop computer's local physical disk.
* **Process Boundary Hardening:** The Electron browser window is configured with `contextIsolation: true` and `nodeIntegration: false`. The user interface runs in a sandboxed Chromium renderer with zero access to Node.js `process`, `child_process`, or direct filesystem APIs.

---

## 2. Threat Vector Analysis & Implemented Defenses

### 2.1 SQL Injection Protection
* **Threat:** Malicious inputs in search fields, customer names, or notes attempting to terminate SQL strings and execute arbitrary database commands (e.g. `' OR '1'='1' --`).
* **Implementation:** Every database interaction across all 6 IPC handlers uses parameterized prepared statements exclusively:
  ```javascript
  // SECURE IMPLEMENTATION (electron/ipc/customerHandler.js)
  const stmt = db.prepare(`
    SELECT * FROM customers 
    WHERE is_active = 1 AND (name LIKE ? OR phone LIKE ? OR customer_code LIKE ?)
  `);
  stmt.all(`%${query}%`, `%${query}%`, `%${query}%`);
  ```
* **Verification:** Verified by test cases `CUST-12` and Phase 13 in the master quality audit, confirming SQL injection payloads are stored verbatim as text without executing.

### 2.2 CSV Formula Injection (Spreadsheet Exploitation)
* **Threat:** When generating CSV exports for Excel or Google Sheets, a customer name or loan note starting with `=`, `+`, `-`, or `@` could trigger dynamic command execution (DDE) when opened by an accountant.
* **Implementation:** In [`electron/ipc/reportHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/reportHandler.js), all exported values are passed through a sanitization filter:
  ```javascript
  function sanitizeCsvValue(val) {
    if (typeof val === 'string' && /^[=+\-@]/.test(val)) {
      return `'${val}`; // Prepend single quote to force Excel to treat as raw text
    }
    return val;
  }
  ```
* **Verification:** Verified by test case `Phase 10` in `test_master_comprehensive_audit.js`.

### 2.3 Cross-Site Scripting (XSS) Prevention
* **Threat:** Customer names containing HTML tags or `<script>` payloads attempting to execute code within the React DOM.
* **Implementation:** React's JSX syntax automatically escapes all interpolated variables by default. Direct DOM injection methods like `dangerouslySetInnerHTML` are completely avoided across the application.

---

## 3. Database Backup & Disaster Recovery Architecture

```mermaid
sequenceDiagram
    participant User as Shop Operator
    participant UI as React Settings Page
    participant IPC as Electron Main (settingHandler.js)
    participant SQLite as SQLite WAL Engine (better-sqlite3)
    participant Disk as Physical Storage (%APPDATA%/backups/)

    User->>UI: Clicks "Create Database Backup Now"
    UI->>IPC: invoke('settings:create-backup')
    IPC->>SQLite: db.backup(destinationPath)
    Note over SQLite,Disk: Native SQLite Online Backup Locks & Flushes Active WAL Pages Consistently
    SQLite->>Disk: Writes self-contained *.sqlite backup file
    IPC->>SQLite: Logs entry into backup_history & audit_logs
    IPC-->>UI: Returns { success: true, filename, size_bytes }
    UI-->>User: Displays success notification with backup size
```

### 3.1 Online WAL Hot Backup Implementation
* Standard operating system file copies (`fs.copyFileSync`) are unsafe for SQLite databases running in WAL mode, as in-flight transactions in the `-wal` file can produce corrupted, unreadable snapshots.
* The system utilizes `await db.backup(backupPath)`. This native SQLite C-level API creates a transactionally consistent, checkpointed, standalone destination `.sqlite` file without disconnecting active users or locking out the shop UI.

### 3.2 Pre-Restore Safety Guardrails
Restoring a database replaces active shop records. To prevent accidental data loss:
1. **Explicit Confirmation Guard:** The restore IPC channel (`settings:restore-backup`) strictly requires `{ confirmed: true }`. Unconfirmed requests are aborted immediately.
2. **Path & Size Validation:** The target backup file must exist and possess a positive file size ($>0$ bytes).
3. **Pre-Restore Integrity Check:** The application opens the candidate backup file in read-only mode and executes:
   ```sql
   PRAGMA integrity_check;
   PRAGMA foreign_key_check;
   ```
   If the backup file is truncated, damaged, or exhibits foreign key violations, the restore operation is aborted before touching the live database.
4. **Safety Pre-Backup:** Immediately before replacing the database, the system takes an automated snapshot of the current state (`pre_restore_safety_backup.sqlite`), ensuring instant rollback capability.




<div class="page-break"></div>


---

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



