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

