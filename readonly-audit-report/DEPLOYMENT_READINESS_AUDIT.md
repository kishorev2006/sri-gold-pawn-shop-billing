# DEPLOYMENT READINESS & INSTALLER AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `release/`, `package.json` build config, NSIS configuration, ASAR integrity  
**Auditor Classification:** P0 – Production Deployment & Packaging Audit

---

### 1. The Stale Installer Finding (CRITICAL P0)

**Physical Location:** [`release/Sri Gold Pawn Shop Billing Setup 1.0.0.exe`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/release/Sri%20Gold%20Pawn%20Shop%20Billing%20Setup%201.0.0.exe)  
**File Size:** 96,880,178 bytes (~92.4 MB)  
**Compilation Timestamp:** **November 5, 2026, 01:03 AM**

#### Critical Audit Finding:
The installer present in the `release/` directory is **STALE and OUTDATED**:
1. It was built on **November 5, 2026**.
2. **Missing Fixes in this Installer:**
   - The critical SQLite database initialization bug fix (`electron/database/connection.js` and `electron/main.js`). In the older code, launching the packaged app crashed because it attempted to write logs into a non-existent `scratch/` directory inside the read-only ASAR archive!
   - The UI Dark Mode contrast improvements (`src/styles/index.css`).
   - The enhanced restore rollback safety logic (`electron/ipc/settingHandler.js`).
   - Updated customer and loan UI pages.
3. **Severe Risk:** If this installer is deployed to the shop administrator's laptop, it will install the broken pre-fix version.
4. **Mandatory Action:** The existing `.exe` in `release/` must NOT be installed. A fresh build (`npm run dist`) must be generated ONLY AFTER complete local test verification is concluded.

---

### 2. Electron-Builder & NSIS Packaging Configuration

**Source File:** [`package.json`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/package.json) (Lines 22–60)

```json
"build": {
  "appId": "com.srigold.pawnshopbilling",
  "productName": "Sri Gold Pawn Shop Billing",
  "copyright": "Copyright © 2026 Sri Gold Pawn Shop",
  "npmRebuild": false,
  "directories": {
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "electron/**/*",
    "package.json",
    "!scratch/**/*",
    "!**/*.log",
    "!**/*.test.*"
  ],
  "asar": true,
  "asarUnpack": [
    "**/better-sqlite3/**"
  ],
  "win": {
    "target": [
      {
        "target": "nsis",
        "arch": [
          "x64"
        ]
      }
    ]
  },
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "createDesktopShortcut": true,
    "createStartMenuShortcut": true,
    "shortcutName": "Sri Gold Pawn Shop",
    "perMachine": false
  }
}
```

#### Evaluation:
1. **`asarUnpack: ["**/better-sqlite3/**"]` (VERIFIED):**
   - Correctly unpacks the C++ native `better-sqlite3` module into `resources/app.asar.unpacked/`.
   - Allows Electron to load `better_sqlite3.node` without extraction errors.
2. **Exclusion Rules (VERIFIED):**
   - Correctly excludes `scratch/**/*`, `**/*.log`, and `**/*.test.*` from being bundled into the ASAR file.
3. **NSIS Settings:**
   - `oneClick: false` allows the shop owner to select the installation path.
   - `createDesktopShortcut: true` places a convenient shortcut on the Windows desktop.
   - `perMachine: false` installs per-user, preventing Windows UAC permission prompt requirements when running the application.

---

### 3. Clean Windows 10/11 Laptop Compatibility

Will the application run on a shop laptop without Node.js or Git?
- **YES**, provided a clean installer is compiled.
- Electron bundles its own Chromium browser engine and Node.js runtime (v20.19.1).
- SQLite runs completely in-process within `better-sqlite3.node`. No external database server (MySQL, PostgreSQL) is required.
- However, the machine must have:
  - Windows 10 or 11 (64-bit).
  - Standard Microsoft Visual C++ 2015–2022 Redistributable (x64), which is required by any native C++ node addon on Windows. (If missing, the app will fail with `The specified module could not be found` on `better_sqlite3.node`).

---

### 4. Step-by-Step Prerequisites for Future Installer Build

Before running `npm run dist`:
1. **Confirm Local Test Status:** Run `npm run dev:test` and visually verify that all pages load cleanly.
2. **Build Clean React Dist:** Run `npm run build:react` to update `dist/`.
3. **Execute Build:** Run `npm run dist` outside the sandbox.
4. **Clean Machine Smoke Test:** Copy the newly generated `.exe` to a secondary non-developer PC:
   - Install to standard directory.
   - Launch app: Verify "DB Online" indicator appears.
   - Add a test customer and test loan.
   - Verify backup creation.
   - Close and restart the app to verify persistence.

