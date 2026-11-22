# Sri Gold Pawn Shop Billing & Gold Loan Management System

**Version:** 1.0.0  
**Target Platform:** Windows 10 / Windows 11 (64-bit Desktop)  
**Architecture:** Electron 34.5.8 + React 19.3.0 + SQLite 3 (better-sqlite3 11.10.0) + Vite 6.4.3  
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
| [`API_AND_IPC_DOCUMENTATION.md`](API_AND_IPC_DOCUMENTATION.md) | Full contract of all 23 Electron IPC channels, payload schemas, and service methods. |
| [`TESTING_DOCUMENTATION.md`](TESTING_DOCUMENTATION.md) | Test suites, test case inventory, regression results, and manual checklists. |
| [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) | New laptop setup, building installers, shop deployment, and disaster recovery. |
| [`PROJECT_STATUS.md`](PROJECT_STATUS.md) | Completed vs pending features, technical risk assessment, and packaging status. |
| [`SECURITY_AND_BACKUP.md`](SECURITY_AND_BACKUP.md) | Security threat model, injection defenses, and online WAL backup/restore workflows. |
| [`CHANGELOG.md`](CHANGELOG.md) | Complete chronological development history, bug fixes, and cleanup audit records. |
| `Sri_Gold_Pawn_Shop_Complete_Documentation.docx` | Comprehensive consolidated Word manual ready for printing or offline handover. |

