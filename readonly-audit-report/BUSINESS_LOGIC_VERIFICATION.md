# BUSINESS LOGIC & CALCULATION VERIFICATION AUDIT
**Project:** Sri Gold Pawn Shop Billing & Gold Loan Management System  
**Audit Scope:** `electron/ipc/paymentHandler.js`, `loanHandler.js`, `customerHandler.js`  
**Auditor Classification:** P0/P1 – Core Financial Engine & Calculation Verification

---

### 1. Mathematical Formulas in Source Code

#### A. Gold Weight Calculation (Gross, Stone, Net)
- **Source File:** [`electron/ipc/loanHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/loanHandler.js) (Lines 335–356)
- **Implemented Code:**
  ```javascript
  const grossMg = parseInt(item.gross_weight_mg, 10);
  const stoneMg = parseInt(item.stone_weight_mg, 10) || 0;
  if (stoneMg >= grossMg) {
    return { success: false, error: `Item #${i + 1}: Stone weight cannot equal or exceed gross weight` };
  }
  const netMg = grossMg - stoneMg;
  ```
- **Formula:**
  $$\text{Net Weight (mg)} = \text{Gross Weight (mg)} - \text{Stone Weight (mg)}$$
  $$\text{Constraint:} \quad 0 \le \text{Stone Weight} < \text{Gross Weight}$$
- **Numerical Example:**
  - Item: 22K Gold Bangle
  - Gross Weight = $16.500\text{ g} = 16,500\text{ mg}$
  - Stone Weight = $0.750\text{ g} = 750\text{ mg}$
  - Net Weight = $16,500 - 750 = 15,750\text{ mg} = 15.750\text{ g}$.
- **Verification Status:** **VERIFIED IN SOURCE CODE**.

---

#### B. Monthly Loan: Daily Pro-Rata Interest Calculation
- **Source File:** [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js) (Lines 72–73, 92, 114, 127)
- **Implemented Code:**
  ```javascript
  const monthlyRatePct = loan.monthly_interest_rate_pct;
  const dailyRate = (monthlyRatePct / 100) / 30; // exact daily rate multiplier
  ...
  const segInterest = currentPrincipal * dailyRate * segDays;
  grossAccrued += segInterest;
  ...
  estimatedTotalAccruedInterestPaise = Math.round(grossAccrued);
  ```
- **Formula:**
  $$\text{Daily Rate} = \frac{\text{Monthly Rate \%}}{100 \times 30} = \frac{\text{Monthly Rate \%}}{3000}$$
  $$\text{Segment Interest (paise)} = \text{Current Principal (paise)} \times \left(\frac{\text{Monthly Rate \%}}{3000}\right) \times \text{Elapsed Days}$$
  $$\text{Total Accrued Interest (paise)} = \text{round}\left(\sum \text{Segment Interest}\right)$$
- **Numerical Example:**
  - Principal: ₹20,000 = $2,000,000\text{ paise}$
  - Monthly Rate: $1.5\%$ per month
  - Elapsed Days: 20 days
  - Daily Rate: $\frac{1.5}{3000} = 0.0005$ (0.05% per day)
  - Accrued Interest: $2,000,000 \times 0.0005 \times 20 = 20,000\text{ paise} = \text{₹}200.00$.
- **Verification Status:** **VERIFIED IN SOURCE CODE**.

---

#### C. Dated Segmented Intervals for Partial Principal Repayments
- **Source File:** [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js) (Lines 76–125)
- **Implemented Code:**
  ```javascript
  const principalEvents = payments
    .filter(p => (p.principal_component_paise || 0) > 0 && p.payment_date <= calcDate && p.payment_date >= pledgeDate)
    .map(p => ({ date: p.payment_date, amount: p.principal_component_paise }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  let currentPrincipal = loan.principal_amount_paise;
  let currentSegmentStart = pledgeDate;
  let grossAccrued = 0;

  for (const evt of principalEvents) {
    if (evt.date > currentSegmentStart) {
      const segDays = Math.floor((new Date(evt.date) - new Date(currentSegmentStart)) / (1000 * 60 * 60 * 24));
      if (segDays > 0) {
        grossAccrued += currentPrincipal * dailyRate * segDays;
      }
      currentSegmentStart = evt.date;
    }
    currentPrincipal = Math.max(0, currentPrincipal - evt.amount);
  }
  // Final segment from last event to calcDate
  if (calcDate > currentSegmentStart) {
    const segDays = Math.floor((new Date(calcDate) - new Date(currentSegmentStart)) / (1000 * 60 * 60 * 24));
    if (segDays > 0 && currentPrincipal > 0) {
      grossAccrued += currentPrincipal * dailyRate * segDays;
    }
  }
  ```
- **Numerical Example:**
  - Day 0 (Jan 1): Loan created for ₹10,000 ($1,000,000\text{ paise}$) @ 1.5%/month ($0.0005/\text{day}$).
  - Day 30 (Jan 31): Borrower pays ₹4,000 ($400,000\text{ paise}$) towards principal.
    - Segment 1 Interest: $1,000,000 \times 0.0005 \times 30 = 15,000\text{ paise}$ (₹150.00).
    - Reduced Principal: $1,000,000 - 400,000 = 600,000\text{ paise}$ (₹6,000).
  - Day 60 (Mar 2): Borrower settles loan.
    - Segment 2 Interest: $600,000 \times 0.0005 \times 30 = 9,000\text{ paise}$ (₹90.00).
  - Total Accrued Interest: $15,000 + 9,000 = 24,000\text{ paise}$ (₹240.00).
  - (Without segmentation, interest would incorrectly have been calculated on ₹10,000 for all 60 days = ₹300.00).
- **Verification Status:** **VERIFIED IN SOURCE CODE**.

---

#### D. Weekly Loan Interest Calculation
- **Source File:** [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js) (Lines 55–68)
- **Implemented Code:**
  ```javascript
  const elapsedWeeks = totalElapsedDays === 0 ? 0 : Math.max(1, Math.ceil(totalElapsedDays / 7));
  const ratePct = loan.monthly_interest_rate_pct;
  estimatedTotalAccruedInterestPaise = Math.round(
    (remainingPrincipalPaise * (ratePct / 100)) * elapsedWeeks
  );
  ```
- **Formula:**
  $$\text{Elapsed Weeks} = \begin{cases} 0 & \text{if } \text{Elapsed Days} = 0 \\ \max(1, \lceil \text{Elapsed Days} / 7 \rceil) & \text{if } \text{Elapsed Days} > 0 \end{cases}$$
- **Discrepancy / Policy Warning:**
  - Any partial week (e.g. 8 days) rounds UP to 2 full weeks (`Math.ceil(8 / 7) = 2`).
  - Weekly rate is stored inside the database column named `monthly_interest_rate_pct`.
  - **Action Required:** Confirm with shop owner whether partial weeks should be pro-rated daily or rounded up to full weeks.

---

#### E. Settlement Guardrails & Loan Closure
- **Source File:** [`electron/ipc/paymentHandler.js`](file:///c:/Users/Kishore/OneDrive/Desktop/siva/electron/ipc/paymentHandler.js) (Lines 270–307, 349–360)
- **Implemented Rules:**
  1. **Principal Overpayment Prevention:** If `principal_component_paise > remainingPrincipal`, payment is rejected.
  2. **Zero Total Payment Rejection:** `total_amount_paise <= 0` is rejected.
  3. **Strict Allocation Balance:** `total_amount_paise !== (principal + interest + penalty)` is rejected.
  4. **Closure Condition:** A loan is ONLY transitioned to `status = 'CLOSED'` if:
     - Full principal is cleared (`principal_component_paise === remainingPrincipal`).
     - AND full accrued interest is cleared (`(interest_component_paise + concession_paise) >= outstandingInterest`).
  5. **Interest Concession / Waiver Rule:**
     - If `concession_paise > 0`, an explicit reason of at least 3 characters is mandatory (`concession_reason.length >= 3`).
     - The concession and reason are recorded in both `loan_status_history` and `audit_logs`.
- **Verification Status:** **VERIFIED IN SOURCE CODE**.

