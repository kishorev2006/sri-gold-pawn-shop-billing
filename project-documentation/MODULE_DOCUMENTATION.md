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

