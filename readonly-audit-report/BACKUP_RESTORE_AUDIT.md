# DATABASE BACKUP & RESTORE AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `electron/ipc/settingHandler.js`, online WAL backup, disaster recovery protocol  
**Auditor Classification:** P0/P1 – Data Safety, Persistence & Disaster Recovery Review

---

### 1. Online Hot Backup Implementation

**Source File:** [`electron/ipc/settingHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/settingHandler.js) (Lines 71–125)

```javascript
// Perform online SQLite backup (captures WAL completely and consistently)
await db.backup(backupPath);
```

#### Verification Details:
1. **API Used:** `better-sqlite3` native `db.backup(destinationPath)`.
2. **WAL Consistency:** Calls the native SQLite Online Backup API (`sqlite3_backup_*`), which locks the database safely in small chunks without blocking concurrent readers or writers, copying committed pages from both the main DB and the `-wal` file into a clean, standalone, single-file SQLite database.
3. **Backup File Naming:**
   - Format: `sri_gold_backup_YYYY-MM-DDTHH-mm-ss-sssZ.sqlite`
   - In TEST mode: `sri_gold_test_backup_...`
4. **Backup Destination Separation:**
   - **LIVE Backups:** `%APPDATA%\sri-gold-pawn-shop-billing\backups\`
   - **TEST Backups:** `C:\Users\Kishore\OneDrive\Desktop\sri_gold_testing_backups\`
   - Isolation between LIVE and TEST backup archives is strictly maintained.
5. **Audit Logging:** Every successful backup is logged to:
   - `backup_history` table (`filename, filepath, size_bytes, status = 'SUCCESS', created_at`).
   - `audit_logs` administrative table.

---

### 2. Controlled Restore Sequence & Rollback Architecture

**Source File:** [`electron/ipc/settingHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/settingHandler.js) (Lines 195–359)

The restore process implements a 6-stage transaction-safe recovery protocol:

```mermaid
flowchart TD
    A[Request Restore with filepath & confirmed: true] --> B[Stage 1: Pre-validation of Selected Backup]
    B -->|Check PRAGMA integrity_check & foreign_key_check| C{Backup Valid?}
    C -- No --> D[Reject restore immediately without touching active DB]
    C -- Yes --> E[Stage 2: Create Safety Pre-Restore Snapshot of Active DB]
    E --> F[Stage 3: Checkpoint TRUNCATE & Close Database Connection]
    F --> G[Unlink active -wal and -shm files]
    G --> H[Stage 4: Copy backup file over active database file]
    H -->|Copy Error| I[Emergency Rollback to Safety Snapshot]
    H --> J[Stage 5: Reopen restored database & verify integrity]
    J -->|Reopen or Integrity Failed| K[Emergency Rollback & Re-initialize Safety Snapshot]
    J -->|Passed PRAGMA integrity_check & foreign_key_check| L[Stage 6: Record RESTORED in backup_history & audit_logs]
    L --> M[Restore Successful]
```

#### Step-by-Step Security Analysis:
1. **Pre-Validation (Lines 210–237):** Before modifying or closing the active database, the target backup file is opened in `readonly: true` mode. It runs `PRAGMA integrity_check`, `PRAGMA foreign_key_check`, and verifies that core tables (`loans`, `customers`, `payments`) exist. If corrupted, it aborts without touching the live system.
2. **Safety Snapshot (Lines 239–261):** The active database creates an emergency backup (`safety_prerestore_<timestamp>.sqlite`).
3. **WAL Checkpoint & Safe Unlink (Lines 263–281):** Calls `activeDb.pragma('wal_checkpoint(TRUNCATE)')` to flush WAL pages, then closes the database. It then deletes `-wal` and `-shm` before replacing the `.sqlite` file.
   - *Technical Note:* Removing old `-wal` and `-shm` files *after* a clean checkpoint and close is standard SQLite practice to prevent the database engine from replaying old WAL journals from the previous database over the newly restored database.
4. **Automatic Rollback (Lines 287–296, 303–331):** If copying fails or if the reopened restored database fails post-restore integrity checks, the system restores the safety snapshot and reconnects.

---

### 3. Critical Safety Warning on Manual WAL Deletion

> [!CAUTION]
> **NEVER MANUALLY DELETE SQLite `-wal` OR `-shm` FILES FROM WINDOWS EXPLORER WHILE THE APP IS RUNNING OR AFTER A CRASH.**
>
> In SQLite WAL mode:
> - The `-wal` file contains the most recent uncheckpointed transactions (recent loans, customer registrations, and payments).
> - If an administrator manually deletes the `-wal` file without running `wal_checkpoint(TRUNCATE)`:
>   1. All transactions stored in the WAL that were not yet flushed to the main `.sqlite` file are **permanently lost**.
>   2. The main database header and page cache will be out of sync, causing catastrophic **database corruption (`PRAGMA integrity_check` failure)**.
> - Only the application's internal restore routine is authorized to manage WAL/SHM files. Any documentation suggesting manual deletion must be explicitly flagged and corrected.

