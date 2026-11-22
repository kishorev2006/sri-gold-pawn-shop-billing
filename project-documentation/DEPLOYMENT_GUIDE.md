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

