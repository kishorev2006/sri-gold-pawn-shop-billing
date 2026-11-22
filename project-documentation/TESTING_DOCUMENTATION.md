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

