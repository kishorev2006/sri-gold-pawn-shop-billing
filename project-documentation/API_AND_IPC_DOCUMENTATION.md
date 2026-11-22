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

