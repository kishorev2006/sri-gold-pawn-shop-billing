/**
 * Deep Exhaustive All-Possibilities Verification Suite
 * Sri Gold Pawn Shop Billing
 *
 * Tests every IPC handler, service, validation boundary, calculation,
 * and error scenario in the local TEST environment.
 * Target: C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite
 */

const { app, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

process.env.APP_ENV = 'test';

const logFile = path.resolve(__dirname, 'all_possibilities_test_output.txt');
fs.writeFileSync(logFile, '', 'utf8');

function log(msg) {
  fs.appendFileSync(logFile, msg + '\n', 'utf8');
  console.log(msg);
}

const liveDbPath = path.join(
  process.env.APPDATA || (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'AppData', 'Roaming') : ''),
  'sri-gold-pawn-shop-billing',
  'sri_gold_pawn_shop.sqlite'
);

const allTestCases = [];
let passCount = 0;
let failCount = 0;

function expectTest(id, moduleName, description, condition, actualResult, expectedDescription) {
  const passed = Boolean(condition);
  if (passed) {
    passCount++;
    log(`  ✓ [PASS] [${moduleName}] ${id}: ${description}`);
  } else {
    failCount++;
    log(`  ✗ [FAIL] [${moduleName}] ${id}: ${description}`);
    log(`      Expected: ${expectedDescription}`);
    log(`      Actual:   ${JSON.stringify(actualResult)}`);
  }
  allTestCases.push({ id, moduleName, description, passed, actual: actualResult, expected: expectedDescription });
}

app.whenReady().then(async () => {
  try {
    log('======================================================================');
    log('SRI GOLD PAWN SHOP — EXHAUSTIVE ALL-POSSIBILITIES TEST SUITE');
    log('======================================================================\n');

    // Baseline LIVE database check
    let liveStatBefore = null;
    if (fs.existsSync(liveDbPath)) {
      liveStatBefore = fs.statSync(liveDbPath);
    }
    log(`LIVE DB baseline size: ${liveStatBefore ? liveStatBefore.size : 'NOT_FOUND'} bytes\n`);

    // Intercept IPC handlers to invoke them directly in-process
    const ipcMap = new Map();
    const origHandle = ipcMain.handle.bind(ipcMain);
    ipcMain.handle = (channel, fn) => {
      ipcMap.set(channel, fn);
      try { origHandle(channel, fn); } catch (_) {}
    };

    // Load connection and register handlers
    const { 
      initDatabase, 
      getDb, 
      getDatabaseStatus, 
      getDatabasePath, 
      isTestMode, 
      closeDatabase 
    } = require('../electron/database/connection');

    const { registerDatabaseIpcHandlers } = require('../electron/ipc/databaseHandler');
    const { registerCustomerIpcHandlers } = require('../electron/ipc/customerHandler');
    const { registerLoanIpcHandlers } = require('../electron/ipc/loanHandler');
    const { registerPaymentIpcHandlers } = require('../electron/ipc/paymentHandler');
    const { registerReportIpcHandlers } = require('../electron/ipc/reportHandler');
    const { registerSettingIpcHandlers } = require('../electron/ipc/settingHandler');

    registerDatabaseIpcHandlers();
    registerCustomerIpcHandlers();
    registerLoanIpcHandlers();
    registerPaymentIpcHandlers();
    registerReportIpcHandlers();
    registerSettingIpcHandlers();

    // 1. Initialize DB in TEST Mode
    const db = initDatabase();
    const activePath = getDatabasePath();

    expectTest(
      'ENV-01', 'Environment', 'Strict TEST mode enforcement',
      isTestMode() === true && activePath.toLowerCase().includes('sri_gold_pawn_shop_testing.sqlite'),
      { isTest: isTestMode(), path: activePath },
      'isTestMode() is true and path points to Desktop test sqlite file'
    );

    const dbStatusRes = await ipcMap.get('db:get-status')();
    expectTest(
      'ENV-02', 'Environment', 'Database status reports connected: true',
      dbStatusRes.success && dbStatusRes.data.connected === true && dbStatusRes.data.schemaVersion === 5,
      dbStatusRes,
      'connected: true, schemaVersion: 5'
    );

    // =========================================================================
    // MODULE 1: CUSTOMER MANAGEMENT POSSIBILITIES & BOUNDARY TESTS
    // =========================================================================
    log('\n--- MODULE 1: CUSTOMER MANAGEMENT POSSIBILITIES & BOUNDARY TESTS ---');
    const custCreate = ipcMap.get('customers:create');
    const custGetById = ipcMap.get('customers:get-by-id');
    const custSearch = ipcMap.get('customers:search');
    const custUpdate = ipcMap.get('customers:update');

    // 1.1 Create valid customer with all fields
    const uniquePhone1 = '9' + Math.floor(100000000 + Math.random() * 900000000);
    const validCustPayload = {
      name: 'Deep Test Customer Alpha',
      phone: uniquePhone1,
      alternate_phone: '9876543210',
      address: '42 Main Bazaar Road',
      city: 'Tirunelveli',
      id_proof_type: 'AADHAAR',
      id_proof_number: '1234-5678-9012'
    };
    const c1Res = await custCreate(null, validCustPayload);
    expectTest('CUST-01', 'Customers', 'Create valid customer with full details', c1Res.success === true && c1Res.data.id > 0, c1Res, 'success: true with new customer ID');
    const custId1 = c1Res.data ? c1Res.data.id : null;

    // 1.2 Fetch customer by ID
    const fetchC1 = await custGetById(null, custId1);
    expectTest('CUST-02', 'Customers', 'Fetch customer by valid ID', fetchC1.success === true && fetchC1.data.name === validCustPayload.name, fetchC1, 'Customer record returned matching inserted name');

    // 1.3 Validation: Reject short name (< 2 chars)
    const shortNameRes = await custCreate(null, { name: 'A', phone: '9123456780' });
    expectTest('CUST-03', 'Customers', 'Reject customer name with < 2 characters', shortNameRes.success === false, shortNameRes, 'success: false with validation error');

    // 1.4 Validation: Reject empty name
    const emptyNameRes = await custCreate(null, { name: '', phone: '9123456780' });
    expectTest('CUST-04', 'Customers', 'Reject empty customer name', emptyNameRes.success === false, emptyNameRes, 'success: false');

    // 1.5 Validation: Reject invalid phone (less than 10 digits)
    const shortPhoneRes = await custCreate(null, { name: 'Valid Name', phone: '98765' });
    expectTest('CUST-05', 'Customers', 'Reject phone with < 10 digits', shortPhoneRes.success === false, shortPhoneRes, 'success: false');

    // 1.6 Validation: Reject non-numeric phone
    const nonNumPhoneRes = await custCreate(null, { name: 'Valid Name', phone: '98765ABCD0' });
    expectTest('CUST-06', 'Customers', 'Reject non-numeric phone', nonNumPhoneRes.success === false, nonNumPhoneRes, 'success: false');

    // 1.7 Validation: Reject invalid alternate phone
    const badAltPhoneRes = await custCreate(null, { name: 'Valid Name', phone: '9876543299', alternate_phone: '123' });
    expectTest('CUST-07', 'Customers', 'Reject invalid alternate phone', badAltPhoneRes.success === false, badAltPhoneRes, 'success: false');

    // 1.8 Validation: Reject invalid ID proof type
    const badProofRes = await custCreate(null, { name: 'Valid Name', phone: '9876543298', id_proof_type: 'PASSPORT' });
    expectTest('CUST-08', 'Customers', 'Reject unauthorized ID proof type', badProofRes.success === false, badProofRes, 'success: false');

    // 1.9 Validation: Reject duplicate active phone number
    const dupPhoneRes = await custCreate(null, { name: 'Duplicate Phone User', phone: uniquePhone1 });
    expectTest('CUST-09', 'Customers', 'Reject duplicate active phone number', dupPhoneRes.success === false && dupPhoneRes.error.includes('already exists'), dupPhoneRes, 'success: false with duplicate error');

    // 1.10 Search: blank query returns results
    const blankSearch = await custSearch(null, '');
    expectTest('CUST-10', 'Customers', 'Blank query search returns latest customers', blankSearch.success === true && Array.isArray(blankSearch.data) && blankSearch.data.length > 0, blankSearch, 'success: true with non-empty array');

    // 1.11 Search: partial match by name
    const nameSearch = await custSearch(null, 'Customer Alpha');
    expectTest('CUST-11', 'Customers', 'Search customer by partial name', nameSearch.success === true && nameSearch.data.some(c => c.id === custId1), nameSearch, 'Returns created customer in results');

    // 1.12 Search: SQL Injection resistance
    const sqlInjSearch = await custSearch(null, "' OR '1'='1");
    expectTest('CUST-12', 'Customers', 'SQL Injection string handled securely without syntax error', sqlInjSearch.success === true, sqlInjSearch, 'success: true (safe parameterized query)');

    // 1.13 Fetch non-existent customer ID
    const nonExistentCust = await custGetById(null, 999999);
    expectTest('CUST-13', 'Customers', 'Fetch non-existent customer returns error', nonExistentCust.success === false && nonExistentCust.error.includes('not found'), nonExistentCust, 'success: false with Customer not found');

    // 1.14 Update customer with valid data
    const updateRes = await custUpdate(null, {
      id: custId1,
      name: 'Deep Test Customer Alpha (UPDATED)',
      phone: uniquePhone1,
      alternate_phone: '9876543211',
      address: 'Updated Address 99',
      city: 'Madurai',
      id_proof_type: 'PAN',
      id_proof_number: 'ABCDE1234F'
    });
    expectTest('CUST-14', 'Customers', 'Update customer details', updateRes.success === true, updateRes, 'success: true');
    const verifyUpdate = await custGetById(null, custId1);
    expectTest('CUST-15', 'Customers', 'Verify updated customer details persisted', verifyUpdate.success && verifyUpdate.data.name === 'Deep Test Customer Alpha (UPDATED)' && verifyUpdate.data.city === 'Madurai', verifyUpdate, 'Persisted updated fields');

    // 1.15 Update: Reject duplicate phone collision with another customer
    const uniquePhone2 = '9' + Math.floor(100000000 + Math.random() * 900000000);
    const c2Res = await custCreate(null, { name: 'Customer Beta', phone: uniquePhone2 });
    const custId2 = c2Res.data.id;
    const dupPhoneUpdate = await custUpdate(null, { id: custId2, name: 'Customer Beta', phone: uniquePhone1 });
    expectTest('CUST-16', 'Customers', 'Reject update attempting to steal another customer active phone', dupPhoneUpdate.success === false, dupPhoneUpdate, 'success: false');

    // =========================================================================
    // MODULE 2: ORNAMENT MASTER POSSIBILITIES & BOUNDARY TESTS
    // =========================================================================
    log('\n--- MODULE 2: ORNAMENT MASTER POSSIBILITIES & BOUNDARY TESTS ---');
    const ornGetMaster = ipcMap.get('ornaments:get-master');
    const ornAddCustom = ipcMap.get('ornaments:add-custom');

    // 2.1 Get ornament master list
    const masterOrns = await ornGetMaster();
    expectTest('ORN-01', 'OrnamentMaster', 'Fetch default ornament master catalog', masterOrns.success === true && Array.isArray(masterOrns.data) && masterOrns.data.length >= 10, masterOrns, 'success: true with >= 10 items');

    // 2.2 Add custom ornament
    const customOrnName = 'Mookuthi ' + Math.floor(Math.random() * 1000);
    const addOrnRes = await ornAddCustom(null, { name: customOrnName, category: 'GOLD', default_purity: '22K' });
    expectTest('ORN-02', 'OrnamentMaster', 'Add custom ornament to master list', addOrnRes.success === true && addOrnRes.data.id > 0, addOrnRes, 'success: true with new ornament ID');

    // 2.3 Reject custom ornament with empty name
    const emptyOrnRes = await ornAddCustom(null, { name: '' });
    expectTest('ORN-03', 'OrnamentMaster', 'Reject empty custom ornament name', emptyOrnRes.success === false, emptyOrnRes, 'success: false');

    // 2.4 Reject duplicate custom ornament
    const dupOrnRes = await ornAddCustom(null, { name: customOrnName });
    expectTest('ORN-04', 'OrnamentMaster', 'Reject duplicate custom ornament name', dupOrnRes.success === false && dupOrnRes.error.includes('already exists'), dupOrnRes, 'success: false with already exists error');

    // =========================================================================
    // MODULE 3: PAWN LOAN CREATION & LIFECYCLE POSSIBILITIES
    // =========================================================================
    log('\n--- MODULE 3: PAWN LOAN CREATION & LIFECYCLE POSSIBILITIES ---');
    const loanCreate = ipcMap.get('loans:create');
    const loanGetById = ipcMap.get('loans:get-by-id');
    const loanList = ipcMap.get('loans:list');

    const todayDate = new Date().toISOString().split('T')[0];
    const nextYearDate = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0];

    // 3.1 Create valid FIXED loan with multi-item pledged ornaments
    const validFixedLoanPayload = {
      customer_id: custId1,
      principal_amount_paise: 6000000, // ₹60,000.00
      monthly_interest_rate_pct: 1.5,
      interest_type: 'MONTHLY',
      interest_duration: 12,
      loan_type: 'FIXED',
      pledge_date: todayDate,
      due_date: nextYearDate,
      notes: 'Test Pawn Loan Fixed 12M',
      items: [
        {
          ornament_type: 'Gold Bangle',
          description: '22K Traditional Bangle',
          purity: '22K',
          item_count: 2,
          gross_weight_mg: 16000,
          stone_weight_mg: 1000,
          net_weight_mg: 15000,
          estimated_value_paise: 7500000
        },
        {
          ornament_type: 'Gold Chain',
          description: '22K Hallmarked Rope Chain',
          purity: '22K',
          item_count: 1,
          gross_weight_mg: 12000,
          stone_weight_mg: 0,
          net_weight_mg: 12000,
          estimated_value_paise: 6000000
        }
      ]
    };
    const l1Res = await loanCreate(null, validFixedLoanPayload);
    expectTest('LOAN-01', 'Loans', 'Create valid FIXED pawn loan with multi-item ornaments', l1Res.success === true && l1Res.data.id > 0, l1Res, 'success: true with generated loan number and ID');
    const loanId1 = l1Res.data ? l1Res.data.id : null;
    const loanNumber1 = l1Res.data ? l1Res.data.loan_number : null;

    // 3.2 Fetch created loan by ID
    const fetchL1 = await loanGetById(null, loanId1);
    expectTest(
      'LOAN-02', 'Loans', 'Fetch loan details and verify total items & weights',
      fetchL1.success === true &&
      fetchL1.data.items.length === 2 &&
      fetchL1.data.total_gross_weight_mg === 28000 &&
      fetchL1.data.total_net_weight_mg === 27000 &&
      fetchL1.data.total_item_count === 3 &&
      fetchL1.data.status === 'ACTIVE',
      fetchL1.data,
      '2 items, 28000 gross mg, 27000 net mg, 3 total item count, ACTIVE'
    );

    // 3.3 Create valid OPEN loan (due_date can be null)
    const validOpenLoanPayload = {
      customer_id: custId1,
      principal_amount_paise: 3000000, // ₹30,000.00
      monthly_interest_rate_pct: 2.0,
      interest_type: 'MONTHLY',
      interest_duration: 12,
      loan_type: 'OPEN',
      pledge_date: todayDate,
      due_date: null,
      notes: 'Test Pawn Loan Open',
      items: [
        {
          ornament_type: 'Gold Ring',
          description: '22K Solitaire',
          purity: '22K',
          item_count: 1,
          gross_weight_mg: 6000,
          stone_weight_mg: 500,
          net_weight_mg: 5500,
          estimated_value_paise: 3500000
        }
      ]
    };
    const l2Res = await loanCreate(null, validOpenLoanPayload);
    expectTest('LOAN-03', 'Loans', 'Create valid OPEN loan with NULL due_date', l2Res.success === true && l2Res.data.loan_type === 'OPEN', l2Res, 'success: true with OPEN loan type');
    const loanId2 = l2Res.data ? l2Res.data.id : null;

    // 3.4 Create valid WEEKLY interest loan
    const validWeeklyLoanPayload = {
      customer_id: custId1,
      principal_amount_paise: 2000000,
      monthly_interest_rate_pct: 0.5,
      interest_type: 'WEEKLY',
      interest_duration: 8,
      loan_type: 'FIXED',
      pledge_date: todayDate,
      due_date: nextYearDate,
      items: [
        {
          ornament_type: 'Stud',
          description: '22K Stud',
          purity: '22K',
          item_count: 1,
          gross_weight_mg: 4000,
          stone_weight_mg: 0,
          net_weight_mg: 4000,
          estimated_value_paise: 2500000
        }
      ]
    };
    const l3Res = await loanCreate(null, validWeeklyLoanPayload);
    expectTest('LOAN-04', 'Loans', 'Create valid WEEKLY interest loan', l3Res.success === true && l3Res.data.interest_type === 'WEEKLY', l3Res, 'success: true with WEEKLY interest');
    const loanId3 = l3Res.data ? l3Res.data.id : null;

    // 3.5 Validation: Reject loan with non-existent customer
    const badCustLoanRes = await loanCreate(null, { ...validFixedLoanPayload, customer_id: 999999 });
    expectTest('LOAN-05', 'Loans', 'Reject loan with non-existent customer ID', badCustLoanRes.success === false, badCustLoanRes, 'success: false');

    // 3.6 Validation: Reject loan with 0 principal amount
    const zeroPrincipalRes = await loanCreate(null, { ...validFixedLoanPayload, principal_amount_paise: 0 });
    expectTest('LOAN-06', 'Loans', 'Reject loan with 0 principal amount', zeroPrincipalRes.success === false, zeroPrincipalRes, 'success: false');

    // 3.7 Validation: Reject loan with negative principal amount
    const negPrincipalRes = await loanCreate(null, { ...validFixedLoanPayload, principal_amount_paise: -50000 });
    expectTest('LOAN-07', 'Loans', 'Reject loan with negative principal amount', negPrincipalRes.success === false, negPrincipalRes, 'success: false');

    // 3.8 Validation: Reject loan with negative interest rate
    const negRateRes = await loanCreate(null, { ...validFixedLoanPayload, monthly_interest_rate_pct: -1.5 });
    expectTest('LOAN-08', 'Loans', 'Reject loan with negative interest rate', negRateRes.success === false, negRateRes, 'success: false');

    // 3.9 Validation: Reject loan with invalid interest type
    const badIntTypeRes = await loanCreate(null, { ...validFixedLoanPayload, interest_type: 'ANNUAL' });
    expectTest('LOAN-09', 'Loans', 'Reject invalid interest type', badIntTypeRes.success === false, badIntTypeRes, 'success: false');

    // 3.10 Validation: Reject loan with 0 items
    const noItemsRes = await loanCreate(null, { ...validFixedLoanPayload, items: [] });
    expectTest('LOAN-10', 'Loans', 'Reject loan with empty items array', noItemsRes.success === false, noItemsRes, 'success: false');

    // 3.11 Validation: Reject loan item with missing ornament type
    const noOrnTypeRes = await loanCreate(null, { 
      ...validFixedLoanPayload, 
      items: [{ ornament_type: '', gross_weight_mg: 5000, stone_weight_mg: 0, net_weight_mg: 5000 }] 
    });
    expectTest('LOAN-11', 'Loans', 'Reject loan item with missing ornament type', noOrnTypeRes.success === false, noOrnTypeRes, 'success: false');

    // 3.12 Validation: Reject loan item where stone weight >= gross weight
    const badWeightRes = await loanCreate(null, { 
      ...validFixedLoanPayload, 
      items: [{ ornament_type: 'Ring', gross_weight_mg: 5000, stone_weight_mg: 6000, net_weight_mg: -1000 }] 
    });
    expectTest('LOAN-12', 'Loans', 'Reject loan item where stone weight exceeds gross weight', badWeightRes.success === false, badWeightRes, 'success: false');

    // 3.13 Validation: Reject FIXED loan missing due_date
    const noDueDateFixedRes = await loanCreate(null, { ...validFixedLoanPayload, due_date: null });
    expectTest('LOAN-13', 'Loans', 'Reject FIXED loan without due date', noDueDateFixedRes.success === false, noDueDateFixedRes, 'success: false');

    // 3.14 Validation: Reject loan where due date < pledge date
    const pastDueDateRes = await loanCreate(null, { ...validFixedLoanPayload, pledge_date: '2026-05-10', due_date: '2026-05-01' });
    expectTest('LOAN-14', 'Loans', 'Reject loan where due date is before pledge date', pastDueDateRes.success === false, pastDueDateRes, 'success: false');

    // 3.15 List loans filter tests
    const listAll = await loanList(null, {});
    expectTest('LOAN-15', 'Loans', 'List loans returns all loans array', listAll.success === true && Array.isArray(listAll.data), listAll.data ? listAll.data.length : null, 'Array of loans');

    const listActive = await loanList(null, { status: 'ACTIVE' });
    expectTest('LOAN-16', 'Loans', 'Filter loans by ACTIVE status', listActive.success && listActive.data.every(l => l.status === 'ACTIVE'), listActive.data ? listActive.data.length : null, 'Only active loans returned');

    // =========================================================================
    // MODULE 4: REPAYMENTS, INTEREST CALCULATIONS & FULL SETTLEMENT
    // =========================================================================
    log('\n--- MODULE 4: REPAYMENTS, INTEREST CALCULATIONS & FULL SETTLEMENT ---');
    const paymentCalculate = ipcMap.get('payments:get-loan-summary');
    const paymentRecord = ipcMap.get('payments:record');
    const paymentList = ipcMap.get('payments:list');

    // 4.1 Calculate settlement for active loan
    const calcRes = await paymentCalculate(null, loanId1);
    expectTest('PAY-01', 'Payments', 'Calculate settlement for active loan', calcRes.success === true && typeof calcRes.data.remainingPrincipalPaise === 'number', calcRes.data, 'Calculated financial standing returned');

    // 4.2 Record INTEREST payment
    const intPayRes = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'INTEREST',
      payment_date: todayDate,
      total_amount_paise: 90000,
      interest_component_paise: 90000, // ₹900.00
      principal_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'CASH',
      notes: 'Monthly interest payment'
    });
    expectTest('PAY-02', 'Payments', 'Record INTEREST-only payment', intPayRes.success === true && intPayRes.data.receipt_number.startsWith('RCP-'), intPayRes, 'success: true with generated receipt number');

    // 4.3 Verify principal is NOT reduced after interest-only payment
    const postIntFetch = await loanGetById(null, loanId1);
    const postIntCalc = await paymentCalculate(null, loanId1);
    expectTest(
      'PAY-03', 'Payments', 'Verify principal unchanged after INTEREST payment',
      postIntCalc.data.remainingPrincipalPaise === 6000000,
      postIntCalc.data.remainingPrincipalPaise,
      '6000000 paise remaining (₹60,000.00)'
    );

    // 4.4 Record PARTIAL PRINCIPAL repayment
    const princPayRes = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'PRINCIPAL',
      payment_date: todayDate,
      total_amount_paise: 2000000,
      principal_component_paise: 2000000, // ₹20,000.00
      interest_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'UPI',
      notes: 'Partial principal reduction'
    });
    expectTest('PAY-04', 'Payments', 'Record partial principal repayment', princPayRes.success === true, princPayRes, 'success: true');

    // 4.5 Verify remaining principal is reduced accurately
    const postPrincCalc = await paymentCalculate(null, loanId1);
    expectTest(
      'PAY-05', 'Payments', 'Verify principal accurately reduced after repayment',
      postPrincCalc.data.remainingPrincipalPaise === 4000000,
      postPrincCalc.data.remainingPrincipalPaise,
      '4000000 paise remaining (₹40,000.00)'
    );

    // 4.6 Validation: Overpayment protection (cannot repay more than remaining principal)
    const overpayRes = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'PRINCIPAL',
      payment_date: todayDate,
      total_amount_paise: 5000000,
      principal_component_paise: 5000000, // Attempting ₹50,000 against ₹40,000 remaining
      interest_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'CASH'
    });
    expectTest(
      'PAY-06', 'Payments', 'Reject principal overpayment exceeding remaining balance',
      overpayRes.success === false && overpayRes.error.toLowerCase().includes('exceed'),
      overpayRes,
      'success: false with overpayment rejection'
    );

    // 4.7 Validation: Reject payment on non-existent loan
    const badLoanPay = await paymentRecord(null, {
      loan_id: 999999,
      payment_type: 'INTEREST',
      total_amount_paise: 5000,
      interest_component_paise: 5000,
      principal_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'CASH'
    });
    expectTest('PAY-07', 'Payments', 'Reject payment on non-existent loan', badLoanPay.success === false, badLoanPay, 'success: false');

    // 4.8 Validation: Reject payment with 0 amount
    const zeroPayRes = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'PRINCIPAL',
      total_amount_paise: 0,
      principal_component_paise: 0,
      interest_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'CASH'
    });
    expectTest('PAY-08', 'Payments', 'Reject payment with total amount of 0', zeroPayRes.success === false, zeroPayRes, 'success: false');

    // 4.9 Record FULL SETTLEMENT on Loan 1
    const outstandingInt = postPrincCalc.data.outstandingInterestPaise || 0;
    const settleRes = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'SETTLEMENT',
      is_settlement: true,
      payment_date: todayDate,
      total_amount_paise: 4000000 + outstandingInt,
      principal_component_paise: 4000000, // Remaining principal
      interest_component_paise: outstandingInt,
      penalty_component_paise: 0,
      payment_mode: 'BANK_TRANSFER',
      notes: 'Full final settlement'
    });
    expectTest('PAY-09', 'Payments', 'Record full settlement and close loan', settleRes.success === true, settleRes, 'success: true');

    // 4.10 Verify loan status changed to CLOSED and remaining principal is 0
    const closedLoanFetch = await loanGetById(null, loanId1);
    expectTest(
      'PAY-10', 'Payments', 'Verify loan status is CLOSED after settlement',
      closedLoanFetch.data.status === 'CLOSED' && closedLoanFetch.data.closed_at !== null,
      { status: closedLoanFetch.data.status, closed_at: closedLoanFetch.data.closed_at },
      'status: CLOSED with closed_at timestamp'
    );

    // 4.11 Reject any further payments on CLOSED loan
    const postClosePay = await paymentRecord(null, {
      loan_id: loanId1,
      payment_type: 'INTEREST',
      total_amount_paise: 5000,
      interest_component_paise: 5000,
      principal_component_paise: 0,
      penalty_component_paise: 0,
      payment_mode: 'CASH'
    });
    expectTest('PAY-11', 'Payments', 'Reject payment on already CLOSED loan', postClosePay.success === false, postClosePay, 'success: false');

    // 4.12 List payments filter test
    const listPayRes = await paymentList(null, { search: '' });
    expectTest('PAY-12', 'Payments', 'List payments returns history', listPayRes.success === true && Array.isArray(listPayRes.data) && listPayRes.data.length >= 3, listPayRes.data ? listPayRes.data.length : null, 'Payment history list returned');

    // =========================================================================
    // MODULE 5: REPORTS & DASHBOARD ANALYTICS
    // =========================================================================
    log('\n--- MODULE 5: REPORTS & DASHBOARD ANALYTICS ---');
    const getDashMetrics = ipcMap.get('reports:get-dashboard-metrics');
    const getLoanRegister = ipcMap.get('reports:get-loan-register');
    const getCollectionRegister = ipcMap.get('reports:get-collection-report');
    const getCustomerLedger = ipcMap.get('reports:get-customer-ledger');

    // 5.1 Dashboard metrics
    const dashMetrics = await getDashMetrics();
    expectTest(
      'REP-01', 'Reports', 'Dashboard metrics calculations',
      dashMetrics.success === true &&
      typeof dashMetrics.data.totalCustomers === 'number' &&
      typeof dashMetrics.data.totalActiveLoans === 'number' &&
      typeof dashMetrics.data.totalClosedLoans === 'number' &&
      typeof dashMetrics.data.totalPrincipalOutstandingPaise === 'number',
      dashMetrics.data,
      'Valid numerical dashboard metrics returned'
    );

    // 5.2 Loan register with CLOSED filter
    const closedRegister = await getLoanRegister(null, { status: 'CLOSED' });
    expectTest(
      'REP-02', 'Reports', 'Loan register filters CLOSED loans correctly',
      closedRegister.success === true && closedRegister.data && Array.isArray(closedRegister.data.items) && closedRegister.data.items.some(l => l.id === loanId1),
      closedRegister.data && closedRegister.data.items ? closedRegister.data.items.length : null,
      'Closed loan 1 present in closed loans register items'
    );

    // 5.3 Collection register today
    const collRegister = await getCollectionRegister(null, { start_date: todayDate, end_date: todayDate });
    expectTest(
      'REP-03', 'Reports', 'Collection register returns payments for date range',
      collRegister.success === true && collRegister.data && Array.isArray(collRegister.data.items) && collRegister.data.items.length >= 3,
      collRegister.data && collRegister.data.items ? collRegister.data.items.length : null,
      '>= 3 payments recorded today returned in collection register'
    );

    // 5.4 Customer Ledger report
    const ledgerRes = await getCustomerLedger(null, custId1);
    expectTest(
      'REP-04', 'Reports', 'Customer ledger returns customer loan & payment ledger',
      ledgerRes.success === true && Array.isArray(ledgerRes.data.loans) && Array.isArray(ledgerRes.data.payments),
      ledgerRes.data ? { loansCount: ledgerRes.data.loans.length, paymentsCount: ledgerRes.data.payments.length } : null,
      'Customer ledger returned with loans and payments arrays'
    );

    // =========================================================================
    // MODULE 6: SETTINGS, BACKUP & RESTORE INTEGRITY
    // =========================================================================
    log('\n--- MODULE 6: SETTINGS, BACKUP & RESTORE INTEGRITY ---');
    const getSettings = ipcMap.get('settings:get-all');
    const updateSettings = ipcMap.get('settings:save');
    const createBackup = ipcMap.get('settings:create-backup');
    const listBackups = ipcMap.get('settings:list-backups');
    const verifyIntegrity = ipcMap.get('settings:verify-integrity');
    const restoreBackup = ipcMap.get('settings:restore-backup');

    // 6.1 Get settings
    const settingsRes = await getSettings();
    expectTest('SET-01', 'Settings', 'Fetch application settings', settingsRes.success === true && settingsRes.data.shop_name !== undefined, settingsRes.data, 'Application settings object returned');

    // 6.2 Update settings
    const updateSetRes = await updateSettings(null, { shop_name: 'Sri Gold Pawn Shop (Test Verify)' });
    expectTest('SET-02', 'Settings', 'Update application settings', updateSetRes.success === true, updateSetRes, 'success: true');

    // 6.3 Verify integrity check PRAGMA
    const integrityRes = await verifyIntegrity();
    expectTest('SET-03', 'Settings', 'Verify database integrity check', integrityRes.success === true && integrityRes.data.healthy === true, integrityRes.data, 'healthy: true');

    // 6.4 Create online SQLite backup
    const backupRes = await createBackup();
    expectTest('SET-04', 'Settings', 'Create online SQLite backup', backupRes.success === true && fs.existsSync(backupRes.data.filepath), backupRes.data, 'Backup file successfully created on disk');

    // 6.5 List backup history
    const listBackupsRes = await listBackups();
    expectTest('SET-05', 'Settings', 'List backup history', listBackupsRes.success === true && Array.isArray(listBackupsRes.data) && listBackupsRes.data.length > 0, listBackupsRes.data ? listBackupsRes.data.length : null, 'Backup history returns list');

    // 6.6 Restore rejection: Non-existent file
    const badRestoreRes = await restoreBackup(null, { filepath: 'C:\\non_existent_folder_xyz\\corrupt.sqlite', confirmed: true });
    expectTest('SET-06', 'Settings', 'Reject restore from non-existent file path', badRestoreRes.success === false, badRestoreRes, 'success: false');

    // 6.7 Restore rejection: Unconfirmed request
    const unconfRestoreRes = await restoreBackup(null, { filepath: backupRes.data ? backupRes.data.filepath : '', confirmed: false });
    expectTest('SET-07', 'Settings', 'Reject unconfirmed restore request', unconfRestoreRes.success === false, unconfRestoreRes, 'success: false');

    // =========================================================================
    // MODULE 7: DATABASE PERSISTENCE, RESTART & RECOVERY
    // =========================================================================
    log('\n--- MODULE 7: DATABASE PERSISTENCE, RESTART & RECOVERY ---');

    // Close and reopen database
    closeDatabase();
    expectTest('PER-01', 'Persistence', 'Clean database closure resets connected status', getDatabaseStatus().connected === false, getDatabaseStatus(), 'connected: false');

    const reopenedDb = initDatabase();
    expectTest('PER-02', 'Persistence', 'Reopening database reconnects successfully', getDatabaseStatus().connected === true, getDatabaseStatus(), 'connected: true');

    // Verify created records persist
    const pCust = reopenedDb.prepare(`SELECT * FROM customers WHERE id = ?`).get(custId1);
    const pLoan = reopenedDb.prepare(`SELECT * FROM loans WHERE id = ?`).get(loanId1);
    expectTest('PER-03', 'Persistence', 'Customer and loan persist across database restart', pCust !== undefined && pLoan !== undefined && pLoan.status === 'CLOSED', { pCust: pCust ? pCust.name : null, pLoanStatus: pLoan ? pLoan.status : null }, 'Records exist and retain CLOSED status');

    // PRAGMA integrity & FK checks
    const integrityCheck = reopenedDb.pragma('integrity_check');
    const fkCheck = reopenedDb.pragma('foreign_key_check');
    expectTest('PER-04', 'Persistence', 'PRAGMA integrity_check passes on TEST database', integrityCheck.length === 1 && integrityCheck[0].integrity_check === 'ok', integrityCheck, 'integrity_check: ok');
    expectTest('PER-05', 'Persistence', 'PRAGMA foreign_key_check reports 0 violations', fkCheck.length === 0, fkCheck, '0 FK violations');

    // =========================================================================
    // MODULE 8: PRODUCTION DATABASE ISOLATION & IMMUTABILITY CHECK
    // =========================================================================
    log('\n--- MODULE 8: PRODUCTION DATABASE ISOLATION & IMMUTABILITY CHECK ---');
    let liveStatAfter = null;
    if (fs.existsSync(liveDbPath)) {
      liveStatAfter = fs.statSync(liveDbPath);
    }

    const liveUntouched = liveStatBefore && liveStatAfter && 
      (liveStatBefore.size === liveStatAfter.size) && 
      (liveStatBefore.size === 163840) &&
      (liveStatBefore.mtimeMs === liveStatAfter.mtimeMs);

    expectTest(
      'ISO-01', 'Isolation', 'LIVE database is completely untouched and preserved at 163,840 bytes',
      Boolean(liveUntouched),
      { beforeSize: liveStatBefore ? liveStatBefore.size : null, afterSize: liveStatAfter ? liveStatAfter.size : null },
      'Size remains 163,840 bytes and mtime unchanged'
    );

    // =========================================================================
    // CLEANUP TEMPORARY VERIFICATION ENTITIES
    // =========================================================================
    log('\n--- CLEANING UP TEMPORARY VERIFICATION ENTITIES FROM TEST DATABASE ---');
    const cleanTx = reopenedDb.transaction(() => {
      [loanId1, loanId2, loanId3].forEach(lid => {
        if (lid) {
          reopenedDb.prepare(`DELETE FROM payments WHERE loan_id = ?`).run(lid);
          reopenedDb.prepare(`DELETE FROM loan_items WHERE loan_id = ?`).run(lid);
          reopenedDb.prepare(`DELETE FROM loan_status_history WHERE loan_id = ?`).run(lid);
          reopenedDb.prepare(`DELETE FROM loans WHERE id = ?`).run(lid);
        }
      });
      [custId1, custId2].forEach(cid => {
        if (cid) {
          reopenedDb.prepare(`DELETE FROM audit_logs WHERE entity_type = 'customer' AND entity_id = ?`).run(cid);
          reopenedDb.prepare(`DELETE FROM customers WHERE id = ?`).run(cid);
        }
      });
      // Revert test setting
      reopenedDb.prepare(`UPDATE app_settings SET value = 'Sri Gold Pawn Shop' WHERE key = 'shop_name'`).run();
    });
    cleanTx();
    log('Temporary verification records cleaned cleanly from TEST database.');

    closeDatabase();

    // =========================================================================
    // SUMMARY
    // =========================================================================
    const total = allTestCases.length;
    log('\n======================================================================');
    log(`EXHAUSTIVE AUDIT COMPLETE: ${passCount} PASSED, ${failCount} FAILED out of ${total} total tests`);
    log(`OVERALL STATUS: ${failCount === 0 ? 'ALL POSSIBILITIES PASSED CLEANLY' : 'FAILURES DETECTED'}`);
    log('======================================================================\n');

    fs.writeFileSync(
      path.resolve(__dirname, 'all_possibilities_report.json'),
      JSON.stringify({ timestamp: new Date().toISOString(), passCount, failCount, total, tests: allTestCases }, null, 2),
      'utf8'
    );

    setTimeout(() => {
      app.quit();
      process.exit(failCount === 0 ? 0 : 1);
    }, 500);

  } catch (err) {
    log('\nFATAL EXCEPTION DURING SUITE EXECUTION: ' + err.stack);
    setTimeout(() => {
      app.quit();
      process.exit(1);
    }, 500);
  }
});
