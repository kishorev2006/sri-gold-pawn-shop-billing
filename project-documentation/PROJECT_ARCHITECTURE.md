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
* **Contract:** Exposes an immutable `window.api` object on the global scope containing exactly 23 allowlisted domain methods.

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

