# Sri Gold Pawn Shop Billing System

An offline, desktop pawn-shop billing and gold loan management application built with **React 19**, **Vite**, **Electron**, and **SQLite (`better-sqlite3`)**.

---

## 🛠️ Technology Stack & Verified Versions

| Component | Declared in `package.json` | Resolved in `package-lock.json` | Installed / Runtime | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Electron** | `^34.2.0` | `34.5.8` | `34.5.8` (Bundled Node `20.19.1`) | Verified |
| **React** | `^19.0.0` | `19.3.0` | `19.3.0` | Verified |
| **React DOM** | `^19.0.0` | `19.3.0` | `19.3.0` | Verified |
| **better-sqlite3** | `^11.8.0` | `11.10.0` | `11.10.0` (ABI 132) | Verified |
| **Vite** | `^6.1.0` | `6.4.3` | `6.4.3` | Verified |
| **react-router-dom** | `^7.1.5` | `7.18.4` | `7.18.4` | Verified |
| **jspdf** | `^4.2.1` | `4.2.1` | `4.2.1` | Verified |
| **html2canvas** | `^1.4.1` | `1.4.1` | `1.4.1` | Verified |
| **electron-builder** | `^26.18.0` | `26.18.0` | `26.18.0` | Verified |

---

## 🏗️ Architecture & Communication Flow

The application follows a strict process-isolated desktop architecture:

```text
React 19 UI  -->  Frontend Services  -->  Preload Bridge (window.api)  -->  Electron IPC  -->  SQLite Database
 (src/pages)        (src/services)           (electron/preload.js)          (electron/ipc)      (better-sqlite3)
```

1. **Renderer Process (React 19)**: User interface, bilingual contexts (Tamil / English), theme provider (Luxury Obsidian Gold Dark / Light), and input validation.
2. **Preload Security Boundary**: Securely exposes `window.api` via `contextBridge.exposeInMainWorld()`. Direct access to Node.js built-ins (`fs`, `child_process`) and raw database handles is completely prevented (`contextIsolation: true`, `nodeIntegration: false`).
3. **IPC Channel Layer**: 23 allowlisted asynchronous IPC channels across 6 domains (Database, Customers, Loans, Ornaments, Payments, Reports, Settings).
4. **Electron Main Process**: Lifecycle management, window configuration, and database connection coordination.
5. **Database Storage**: Embedded SQLite 3 database operating in Write-Ahead Logging (`WAL`) mode with foreign key enforcement (`PRAGMA foreign_keys = ON`).

---

## 🗄️ Database Configuration & Environment Isolation

The application strictly separates testing from live production data:

| Environment | Mode Flag (`APP_ENV`) | Target Database File Path | UserData Folder | Window Title |
| :--- | :--- | :--- | :--- | :--- |
| **TEST Mode** | `APP_ENV=test` | `C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite` | `%APPDATA%\sri-gold-pawn-shop-billing-testing\` | `Sri Gold Pawn Shop Billing [TEST DATABASE]` |
| **LIVE Mode** | `APP_ENV=live` | `C:\Users\Kishore\AppData\Roaming\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite` | `%APPDATA%\sri-gold-pawn-shop-billing\` | `Sri Gold Pawn Shop Billing` |

### Safety Guardrail
When running in TEST mode (`APP_ENV=test`), `electron/database/connection.js` validates that the test database path and directory exist. If resolution fails, the application aborts immediately and **never falls back to the LIVE database**.

---

## ⚡ Startup Lifecycle & Failure Handling (Phase 4A)

Electron startup sequencing in `electron/main.js` strictly enforces fail-fast database initialization:

1. **Startup Event**: `app.whenReady()` triggers on launch.
2. **UserData Configuration**: Sets the deterministic `userData` directory based on the resolved `APP_ENV`.
3. **Database Initialization**: `initDatabase()` is called inside a `try/catch` block **before** registering IPC handlers and **before** creating the browser window.
4. **On Initialization Failure**:
   - Logs `[Electron Main Fatal]` to the console.
   - Appends a `FATAL` diagnostic entry to `startup.log` in the active `userData` directory.
   - Displays a native Electron modal error dialog via `dialog.showErrorBox()` informing the user of the initialization error and target database path.
   - Invokes `app.quit()`.
   - The startup callback returns immediately, guaranteeing that `registerIpcHandlers()` and `createWindow()` **never execute**.
5. **On Initialization Success**:
   - Logs `INFO` entry to `startup.log`.
   - Registers all 23 domain IPC handlers (`registerIpcHandlers()`).
   - Creates the application `BrowserWindow` with the environment-specific title and loads the user interface.

*Verification Note: Syntax validation (`node --check electron/main.js`) and empirical TEST-mode manual verification passed successfully.*

---

## 🚀 Launch Instructions

### 1. Running in TEST Mode (Standard Development & QA)

Always run development and QA testing in TEST mode to protect the LIVE database:

**Option A (Recommended 1-Click Launcher):**
Double-click `run_test.bat` in the project root.

**Option B (Command Line):**
```cmd
cmd.exe /c "set ELECTRON_RUN_AS_NODE=& npm.cmd run dev:test"
```
*(Clears the `ELECTRON_RUN_AS_NODE` environment variable to ensure Electron opens the graphical window, and executes Vite dev server on port 5173 alongside Electron).*

### 2. Running in LIVE Mode (Production Only)

> [!CAUTION]
> Never run in LIVE mode during feature development or exploratory testing. Use only when explicitly authorized for production data operations.

```cmd
npm run dev:live
```

---

## 📋 Preload API & IPC Channels (`window.api`)

The bridge in `electron/preload.js` exposes **23 channels**:

- **Database (1):** `window.api.database.getStatus()`
- **Customers (4):** `search(query)`, `getById(id)`, `create(payload)`, `update(payload)`
- **Loans (3):** `list(filters)`, `getById(id)`, `create(payload)`
- **Ornaments (2):** `getMaster()`, `addCustom(payload)`
- **Payments (3):** `getLoanSummary(loanId)`, `record(payload)`, `list(filters)`
- **Reports (4):** `getDashboardMetrics()`, `getLoanRegister(filters)`, `getCollectionReport(filters)`, `getCustomerLedger(customerId)`
- **Settings (6):** `getAll()`, `save(payload)`, `createBackup()`, `listBackups()`, `verifyIntegrity()`, `restoreBackup(payload)`

---

## ⚠️ Current Known Limitations & Verification Status

1. **Database Storage Encryption**: **NOT ENCRYPTED**. The application uses standard SQLite 3 via `better-sqlite3`. SQLCipher or database-level encryption is not implemented; security relies on operating system file permissions and user profile access controls.
2. **Physical Receipt Printing**: **PENDING HARDWARE VERIFICATION**. Receipt generation uses browser-standard `window.print()` and client-side PDF rendering (`jsPDF` / `html2canvas`). Direct hardware thermal printer communication (ESC/POS) is not implemented.
3. **Statutory Compliance**: **PENDING SHOP OWNER SIGN-OFF**. Loan pledge calculation rules and Tamil Nadu Form F/G templates are implemented, but formal legal compliance requires validation by the pawn shop owner/legal counsel.
4. **Existing Packaged Installer**: **STALE (PENDING REBUILD)**. The installer in `release/` was built on Nov 5, 2026, and does not include recent database connection and UI improvements. Rebuilding the installer requires explicit authorization.


