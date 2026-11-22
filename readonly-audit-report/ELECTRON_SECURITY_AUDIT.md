# ELECTRON ARCHITECTURE & SECURITY AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `electron/main.js`, `electron/preload.js`, `electron/ipc/`, process boundaries, IPC surface  
**Auditor Classification:** P1 – Architectural & Security Review

---

### 1. BrowserWindow & WebPreferences Security Configuration

**Source File:** [`electron/main.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/main.js) (Lines 75–80)

```javascript
webPreferences: {
  preload: path.join(__dirname, 'preload.js'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: false
}
```

#### Security Analysis:
1. `contextIsolation: true` (**VERIFIED - HIGH SECURITY**):
   - The React renderer runs in an isolated execution context.
   - Renderer scripts cannot access or tamper with Electron internal prototypes or preload globals directly.
2. `nodeIntegration: false` (**VERIFIED - HIGH SECURITY**):
   - Direct access to `require()`, `process`, `fs`, `path`, or native Node.js modules is completely disabled in the renderer window.
   - Any remote code execution vector in the React frontend cannot invoke arbitrary shell or filesystem commands directly.
3. `sandbox: false` (**IDENTIFIED WEAKNESS - P1**):
   - Electron's OS-level Chromium sandbox is explicitly turned OFF for the renderer process.
   - *Reason in current design:* When `sandbox: false`, the preload script retains access to Node.js APIs (`path`, `ipcRenderer`).
   - *Risk:* If Chromium renderer process is compromised via an engine exploit, OS sandbox confinement is absent.
   - *Recommendation:* Upgrade preload architecture to support `sandbox: true` using modern context bridge standards.

---

### 2. Preload Context Bridge Surface Audit

**Source File:** [`electron/preload.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/preload.js) (Lines 7–45)

The preload script exposes exactly one global object to the renderer window: **`window.api`** (NOT `window.electronAPI`).

#### Exposed Domains and Methods (23 Endpoints):
- `window.api.database.getStatus()`
- `window.api.customers.search(query)`
- `window.api.customers.getById(id)`
- `window.api.customers.create(payload)`
- `window.api.customers.update(payload)`
- `window.api.loans.list(filters)`
- `window.api.loans.getById(id)`
- `window.api.loans.create(payload)`
- `window.api.ornaments.getMaster()`
- `window.api.ornaments.addCustom(payload)`
- `window.api.payments.getLoanSummary(loanId)`
- `window.api.payments.record(payload)`
- `window.api.payments.list(filters)`
- `window.api.reports.getDashboardMetrics()`
- `window.api.reports.getLoanRegister(filters)`
- `window.api.reports.getCollectionReport(filters)`
- `window.api.reports.getCustomerLedger(customerId)`
- `window.api.settings.getAll()`
- `window.api.settings.save(payload)`
- `window.api.settings.createBackup()`
- `window.api.settings.listBackups()`
- `window.api.settings.verifyIntegrity()`
- `window.api.settings.restoreBackup(payload)`

#### Boundary Security Evaluation:
- **No Wildcard Channels:** The preload does NOT expose raw `ipcRenderer.send()`, `ipcRenderer.invoke()`, or `ipcRenderer.on()`.
- **No Arbitrary SQL Channel:** There is no `db:query` or `db:run` channel exposed. All database interactions are strictly mediated by domain-specific business IPC handlers in `electron/ipc/`.
- **Strict Parameter Boundaries:** The frontend cannot pass raw SQL statements or table names to the backend.

---

### 3. Startup & Error Handling Sequence

**Source File:** [`electron/main.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/main.js) (Lines 129–174)

```mermaid
sequenceDiagram
    autonumber
    participant App as Electron App
    participant Conn as connection.js
    participant IPC as IPC Registration
    participant Win as BrowserWindow

    App->>Conn: initDatabase()
    alt Database Connection Succeeded
        Conn-->>App: dbInstance (WAL & FKs enabled)
        App->>IPC: registerIpcHandlers()
        App->>Win: createWindow() -> load Vite / dist
    else Database Connection Threw Error
        Conn-->>App: Throws Error
        App->>App: logStartup('ERROR', safeErrorMsg)
        Note over App,Win: LIVE mode logs error but continues createWindow()!
    end
```

#### Identified Startup Flaw (P1):
In `electron/main.js` lines 154–161:
```javascript
  } catch (error) {
    const safeErrorMsg = error && error.message ? error.message : 'Unknown database initialization error';
    console.error('[Electron Main] Database initialization failed:', safeErrorMsg);
    logStartup('ERROR', `Database initialization failed: ${safeErrorMsg}`);
    if (isTest) {
      console.error('[Electron Main Fatal] Refusing to open application with invalid or failed TEST database.');
    }
  }
```
**Observation:**
- If running in TEST mode and DB init fails, it prints a fatal error to console, but **does not exit**.
- In LIVE mode, if DB init fails, it logs the error, but **still proceeds to call `registerIpcHandlers()` and `createWindow()`**!
- When the window loads, any customer or loan query will immediately crash with `Database has not been initialized. Call initDatabase() first.`
- **Recommendation:** If `initDatabase()` throws in either mode, Electron should display an explicit native `dialog.showErrorBox()` and terminate gracefully via `app.quit()`.

