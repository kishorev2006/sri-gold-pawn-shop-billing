# TECHNOLOGY STACK VERIFICATION AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `package.json`, `package-lock.json`, `node_modules`, Electron runtime, C++ native modules  
**Auditor Classification:** P1 – Technical Stack Inconsistencies

---

### 1. Declared vs Installed Dependency Matrix

| Package Name | Category | `package.json` (Declared) | `package-lock.json` (Resolved) | `node_modules` (Installed) | Documented Version | Audit Status |
|---|---|---|---|---|---|---|
| **react** | Runtime | `^19.0.0` | `19.3.0` | `19.3.0` | `18.3.1` | **CONTRADICTED** |
| **react-dom** | Runtime | `^19.0.0` | `19.3.0` | `19.3.0` | `18.3.1` | **CONTRADICTED** |
| **electron** | Dev/Runtime | `^34.2.0` | `34.5.8` | `34.5.8` | `34.5.8` | **VERIFIED** |
| **better-sqlite3** | Native | `^11.8.0` | `11.10.0` | `11.10.0` | `11.8.1` | **CONTRADICTED** |
| **vite** | Dev/Build | `^6.1.0` | `6.4.3` | `6.4.3` | `6.2.0` / `6.4.3` | **PARTIALLY VERIFIED** |
| **react-router-dom**| Runtime | `^7.1.5` | `7.18.4` | `7.18.4` | `7.1.5` | **PARTIALLY VERIFIED** |
| **electron-builder**| Dev/Package | `^26.18.0` | `26.18.0` | `26.18.0` | `26.18.0` | **VERIFIED** |
| **jspdf** | Runtime | `^4.2.1` | `4.2.1` | `4.2.1` | `4.2.1` | **VERIFIED** |
| **html2canvas** | Runtime | `^1.4.1` | `1.4.1` | `1.4.1` | `1.4.1` | **VERIFIED** |
| **@electron/rebuild**| Dev/Build | `^3.6.0` | `3.7.1` | `3.7.1` | N/A | **VERIFIED** |
| **concurrently** | Dev/Script | `^9.1.2` | `9.1.2` | `9.1.2` | N/A | **VERIFIED** |
| **cross-env** | Dev/Script | `^7.0.3` | `7.0.3` | `7.0.3` | N/A | **VERIFIED** |
| **wait-on** | Dev/Script | `^8.0.2` | `8.0.3` | `8.0.3` | N/A | **VERIFIED** |

---

### 2. Analysis of the React Version Contradiction

Across multiple documentation files, the framework is described as **React 18.3.1**:
- `README.md` (Line 5): `Electron 34.5.8 + React 18.3.1`
- `PROJECT_ARCHITECTURE.md` (Line 25): `subgraph UI["React 18 Renderer Process"]`
- `FOLDER_STRUCTURE.md` (Line 41): `src/ # React 18 Frontend Application`
- `PROJECT_STATUS.md` (Line 14): `Electron 34.5.8 + React 18.3.1 + Vite 6.4.3`

**Physical Evidence from Codebase:**
- In `package.json` (lines 65–66):
  ```json
  "react": "^19.0.0",
  "react-dom": "^19.0.0"
  ```
- In `package-lock.json`:
  ```json
  "node_modules/react": {
    "version": "19.3.0"
  }
  ```
- In `node_modules/react/package.json`:
  ```json
  "version": "19.3.0"
  ```

**Conclusion:** The project is running **React 19.3.0**, NOT React 18.3.1. The documentation references to React 18 are historical artifacts from early project scaffolding that were never updated when React 19 was adopted.

---

### 3. Native Module ABI & Node.js Runtime Verification

- **Electron Version:** 34.5.8
- **Bundled Electron Node.js Version:** 20.19.1
- **Target `NODE_MODULE_VERSION` (ABI):** **132**
- **Host Development Node.js Version:** Node.js v26.13.0 (`NODE_MODULE_VERSION 147`)
- **Native Binary Inspected:** `node_modules/better-sqlite3/build/Release/better_sqlite3.node`

**Findings:**
1. Running scripts that load `better-sqlite3` using the host system `node` executable fails with:
   `Error: The module better_sqlite3.node was compiled against NODE_MODULE_VERSION 132. This version requires 147.`
2. This error is **proof** that the native binary is correctly compiled for Electron 34 (`NODE_MODULE_VERSION 132`).
3. Running scripts via `npx electron <script>` or within `npm run dev:electron` succeeds because Electron's internal Node runtime (v20.19.1 / ABI 132) matches the compiled binary.
4. `package.json` specifies `"npmRebuild": false` in the build configuration, which prevents `electron-builder` from attempting to recompile the pre-built native module during packaging.

---

### 4. CSS and Styling Framework Audit

- **Documentation Claims:** Previous summaries and references occasionally claimed "Tailwind CSS 4.0.0".
- **Source Code Evidence:**
  - `package.json` contains ZERO Tailwind packages (`tailwindcss`, `postcss`, `autoprefixer` are completely absent).
  - `src/styles/index.css` is a **1,453-line pure vanilla CSS design system** utilizing custom CSS variables (`--primary-color`, `--bg-sidebar`, `--gold-gradient`), flexbox, and grid layouts.
- **Conclusion:** There is no Tailwind CSS in this project. The application uses a completely bespoke CSS design system.

