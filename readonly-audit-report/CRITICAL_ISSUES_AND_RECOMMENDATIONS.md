# CRITICAL ISSUES, ACTION ITEMS & PRODUCTION ROADMAP
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Type:** Final Recommendations & Actionable Production Roadmap  
**Auditor Classification:** Strategic Engineering Plan

---

### 1. Prioritized Findings Register

#### Priority 0 (P0) — Immediate / High Risk
1. **Remove False Encryption Claims:** Update documentation immediately to remove statements that the database is "encrypted". Clarify that the SQLite database is stored locally in plaintext, relying on Windows user-profile filesystem isolation.
2. **Quarantine Stale Installer:** Delete or archive the outdated installer in `release/` (built Nov 5, 2026). It contains the old codebase that crashes on startup in packaged environments.

#### Priority 1 (P1) — Major Functional & Architectural Corrections
3. **Synchronize Version Claims:** Update all documentation referencing React 18.3.1 to reflect **React 19.3.0**.
4. **Fix Electron Non-Terminating Startup Error:** In `electron/main.js`, if `initDatabase()` throws an error in LIVE mode, show a fatal dialog (`dialog.showErrorBox`) and terminate cleanly via `app.quit()`, rather than launching a broken window with failing IPC handlers.
5. **Implement Standard `npm test` Script:** Integrate `test_all_possibilities_deep.js` into `package.json` under `"test": "electron scratch/test_all_possibilities_deep.js"`.
6. **Correct IPC Channel References:** Update documentation to list all 23 actual IPC channels and standardize on `window.api`.

#### Priority 2 (P2) — Operational & Policy Clarifications
7. **Confirm Weekly Loan Policy with Shop Owner:** Verify whether weekly loans should round up partial weeks to full weeks (`Math.ceil(days / 7)`) or pro-rate partial weeks daily.
8. **Document Thermal Printer Reality:** State clearly that printing relies on the Windows OS printer driver via `window.print()`, not low-level ESC/POS byte streams.

---

### 2. Feature Implementation Status Matrix

#### A. Genuinely Verified from Source Code
- [x] Multi-item loan pledge creation with gross, stone, and net weight calculations.
- [x] Weight storage in exact integer milligrams.
- [x] Money storage in exact integer paise.
- [x] Monotonic gap-free sequential IDs (`CUST-XXXX`, `L-XXXX`, `RCP-XXXX`).
- [x] Daily interest rate calculation with segmented principal reductions.
- [x] Partial repayment allocation waterfall.
- [x] Settlement guardrails preventing loan closure with outstanding balance.
- [x] Controlled online WAL database backups (`db.backup()`).
- [x] Disaster restore with pre-restore safety snapshot and automatic rollback.
- [x] CSV export with spreadsheet formula injection sanitization.
- [x] High-contrast Luxury Gold / Dark Mode design system.

#### B. Implemented but Awaiting Target Hardware Verification
- [ ] 2-inch and 3-inch thermal receipt paper layout on physical thermal receipt printers.
- [ ] NSIS installer setup wizard on a clean Windows 10/11 laptop without developer tools.
- [ ] Windows High-DPI scaling across varying display resolutions (1080p, 2K, 4K laptops).

#### C. Features Not Implemented / Out of Scope
- [ ] Database encryption at rest (SQLCipher).
- [ ] Multi-user role-based access control (Admin / Cashier logins).
- [ ] Cloud synchronization / Remote multi-branch data replication.
- [ ] SMS gateway integration for automated payment reminders.

---

### 3. Step-by-Step Roadmap to Production Deployment

```mermaid
flowchart TD
    Step1[Phase 1: Local Test Run] --> Step2[Phase 2: Visual UI Click-Through]
    Step2 --> Step3[Phase 3: Clean Production Build]
    Step3 --> Step4[Phase 4: Clean Laptop Smoke Test]
    Step4 --> Step5[Phase 5: Production Go-Live]
```

#### Step 1: Local Test Execution
Run the local automated test suite to confirm complete database isolation and mathematical integrity:
```bash
npx electron scratch/test_all_possibilities_deep.js
```
*Expected Result: 67/67 PASS, LIVE database untouched.*

#### Step 2: Visual UI Click-Through
Start the test environment and manually exercise all user workflows:
```bash
npm run dev:test
```
- Verify "DB Online [TEST MODE]" appears in the top navigation bar.
- Create a test customer with full details.
- Pledge a 2-item gold ornament loan.
- Record a partial interest repayment and observe principal/interest split.
- Test settlement and verify the loan transitions to CLOSED.
- Open Settings and create an automated backup.
- Toggle between Light and Dark modes.

#### Step 3: Clean Production Build
Once manual testing is verified, generate the new production installer:
```bash
npm run dist
```
*This will rebuild `dist/` and generate a fresh, up-to-date installer in `release/`.*

#### Step 4: Clean Laptop Smoke Test
Copy the new installer to a non-developer Windows 10/11 laptop:
1. Run the `.exe` installer.
2. Launch "Sri Gold Pawn Shop" from the desktop shortcut.
3. Confirm that the application opens with "DB Online" and initializes `%APPDATA%\sri-gold-pawn-shop-billing\sri_gold_pawn_shop.sqlite`.
4. Verify that no C++ runtime errors or missing DLL errors appear.

#### Step 5: Production Go-Live
1. Set up daily automated backups via Settings.
2. Instruct the shop administrator on the backup folder location.
3. Warn staff never to manually touch or delete SQLite files in Explorer.

