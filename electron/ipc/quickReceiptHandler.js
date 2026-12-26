/**
 * Quick / Immediate Receipt IPC Handlers for Sri Gold Pawn Shop Billing.
 * Lets the admin issue an immediate receipt for existing borrowers paying
 * interest, principal, penalty, or settlement without creating a full customer/loan record.
 * Supports optional physical pawn-slip fields (metal, ornament, G.W., N.W., value, due date, surety).
 */

const { ipcMain } = require('electron');
const { getDb } = require('../database/connection');
const { getNextSequence } = require('../database/schema');

const ALLOWED_MODES = ['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE'];
const ALLOWED_METALS = ['GOLD', 'SILVER', 'OTHER'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toSafeInt(val) {
  if (val === undefined || val === null || val === '') return 0;
  const num = Number(val);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) return NaN;
  return num;
}

function toNullableSafeInt(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) return NaN;
  return num;
}

function derivePaymentType(principalPaise, interestPaise, penaltyPaise, isSettlement) {
  if (isSettlement) return 'SETTLEMENT';
  if (principalPaise > 0 && interestPaise > 0) return 'SETTLEMENT';
  if (principalPaise > 0) return 'PRINCIPAL';
  if (interestPaise > 0) return 'INTEREST';
  if (penaltyPaise > 0) return 'OTHER';
  return 'INTEREST';
}

function normalizeReceiptRow(row) {
  if (!row) return null;
  return {
    ...row,
    loan_number: row.loan_ref || 'MANUAL',
    is_quick_receipt: true,
    is_closed: row.payment_type === 'SETTLEMENT'
  };
}

function registerQuickReceiptIpcHandlers() {
  /**
   * Create an immediate receipt for an existing borrower
   * Channel: 'quick-receipts:create'
   */
  ipcMain.handle('quick-receipts:create', async (event, payload = {}) => {
    try {
      const db = getDb();

      const customerName = typeof payload.customer_name === 'string' ? payload.customer_name.trim() : '';
      const customerPhone = typeof payload.customer_phone === 'string' ? payload.customer_phone.trim() : '';
      const customerAddress = typeof payload.customer_address === 'string' ? payload.customer_address.trim() : '';
      const loanRef = typeof payload.loan_ref === 'string' ? payload.loan_ref.trim() : '';
      const pledgeDate = typeof payload.pledge_date === 'string' ? payload.pledge_date.trim() : '';
      const dueDate = typeof payload.due_date === 'string' ? payload.due_date.trim() : '';
      const metalType = typeof payload.metal_type === 'string' && payload.metal_type.trim()
        ? payload.metal_type.trim().toUpperCase()
        : 'GOLD';
      const ornamentDescription = typeof payload.ornament_description === 'string' ? payload.ornament_description.trim() : '';
      const suretyName = typeof payload.surety_name === 'string' ? payload.surety_name.trim() : '';
      const paymentDate = typeof payload.payment_date === 'string' && payload.payment_date.trim()
        ? payload.payment_date.trim()
        : new Date().toISOString().split('T')[0];
      const paymentMode = typeof payload.payment_mode === 'string' ? payload.payment_mode.trim().toUpperCase() : 'CASH';
      const refTxnId = typeof payload.reference_txn_id === 'string' ? payload.reference_txn_id.trim() : '';
      const notes = typeof payload.notes === 'string' ? payload.notes.trim() : '';
      const isSettlement = Boolean(payload.is_settlement);

      if (!customerName || customerName.length < 2) {
        return { success: false, error: 'Borrower name is required and must be at least 2 characters.' };
      }

      if (customerPhone && !/^\d{10}$/.test(customerPhone)) {
        return { success: false, error: 'If provided, mobile number must be a valid 10-digit number.' };
      }

      if (!DATE_RE.test(paymentDate)) {
        return { success: false, error: 'Payment date must be in YYYY-MM-DD format.' };
      }

      if (pledgeDate && !DATE_RE.test(pledgeDate)) {
        return { success: false, error: 'Original pledge date must be in YYYY-MM-DD format.' };
      }

      if (dueDate && !DATE_RE.test(dueDate)) {
        return { success: false, error: 'Due / renewal date must be in YYYY-MM-DD format.' };
      }

      if (!ALLOWED_MODES.includes(paymentMode)) {
        return { success: false, error: 'Invalid payment mode.' };
      }

      if (!ALLOWED_METALS.includes(metalType)) {
        return { success: false, error: 'Invalid metal type. Choose GOLD, SILVER, or OTHER.' };
      }

      const principalPaise = toSafeInt(payload.principal_component_paise);
      const interestPaise = toSafeInt(payload.interest_component_paise);
      const penaltyPaise = toSafeInt(payload.penalty_component_paise);

      if (Number.isNaN(principalPaise) || Number.isNaN(interestPaise) || Number.isNaN(penaltyPaise)) {
        return { success: false, error: 'Payment amounts must be valid non-negative values.' };
      }

      const totalAmountPaise = principalPaise + interestPaise + penaltyPaise;
      if (totalAmountPaise <= 0) {
        return { success: false, error: 'Total receipt amount must be greater than ₹0.00.' };
      }

      const grossWeightMg = toNullableSafeInt(payload.gross_weight_mg);
      const netWeightMg = toNullableSafeInt(payload.net_weight_mg);
      const originalPrincipalPaise = toNullableSafeInt(payload.original_principal_paise);
      const estimatedValuePaise = toNullableSafeInt(payload.estimated_value_paise);

      if (
        Number.isNaN(grossWeightMg) ||
        Number.isNaN(netWeightMg) ||
        Number.isNaN(originalPrincipalPaise) ||
        Number.isNaN(estimatedValuePaise)
      ) {
        return { success: false, error: 'Optional weight and value fields must be valid non-negative numbers.' };
      }

      if (grossWeightMg !== null && netWeightMg !== null && netWeightMg > grossWeightMg) {
        return { success: false, error: 'Net weight (N.W.) cannot exceed gross weight (G.W.).' };
      }

      const paymentType = derivePaymentType(principalPaise, interestPaise, penaltyPaise, isSettlement);

      const createTx = db.transaction(() => {
        const receiptNumber = getNextSequence(db, 'quick_receipt');

        const insertResult = db.prepare(`
          INSERT INTO quick_receipts (
            receipt_number, customer_name, customer_phone, customer_address, loan_ref,
            pledge_date, metal_type, ornament_description, gross_weight_mg, net_weight_mg,
            original_principal_paise, estimated_value_paise, due_date, surety_name,
            payment_date, payment_type, principal_component_paise, interest_component_paise,
            penalty_component_paise, total_amount_paise, payment_mode, reference_txn_id, notes
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          receiptNumber,
          customerName,
          customerPhone || null,
          customerAddress || null,
          loanRef || null,
          pledgeDate || null,
          metalType,
          ornamentDescription || null,
          grossWeightMg,
          netWeightMg,
          originalPrincipalPaise,
          estimatedValuePaise,
          dueDate || null,
          suretyName || null,
          paymentDate,
          paymentType,
          principalPaise,
          interestPaise,
          penaltyPaise,
          totalAmountPaise,
          paymentMode,
          refTxnId || null,
          notes || null
        );

        const createdId = insertResult.lastInsertRowid;

        db.prepare(`
          INSERT INTO audit_logs (entity_type, entity_id, action, details_json, created_at)
          VALUES ('quick_receipt', ?, 'CREATE', ?, CURRENT_TIMESTAMP)
        `).run(
          createdId,
          JSON.stringify({
            receipt_number: receiptNumber,
            customer_name: customerName,
            loan_ref: loanRef || null,
            metal_type: metalType,
            payment_type: paymentType,
            total_amount_paise: totalAmountPaise,
            payment_mode: paymentMode
          })
        );

        return db.prepare(`SELECT * FROM quick_receipts WHERE id = ?`).get(createdId);
      });

      const created = createTx();
      return { success: true, data: normalizeReceiptRow(created) };
    } catch (error) {
      console.error('[IPC Handler quick-receipts:create Error]:', error);
      return { success: false, error: error.message || 'Failed to create immediate receipt' };
    }
  });

  /**
   * List immediate receipts with optional search and date filters
   * Channel: 'quick-receipts:list'
   */
  ipcMain.handle('quick-receipts:list', async (event, filters = {}) => {
    try {
      const db = getDb();
      const startDate = filters.start_date || '';
      const endDate = filters.end_date || '';
      const search = typeof filters.search === 'string' ? filters.search.trim() : '';

      let sql = `SELECT * FROM quick_receipts WHERE 1=1`;
      const params = [];

      if (startDate) {
        sql += ` AND payment_date >= ?`;
        params.push(startDate);
      }
      if (endDate) {
        sql += ` AND payment_date <= ?`;
        params.push(endDate);
      }
      if (search) {
        sql += ` AND (
          receipt_number LIKE ?
          OR customer_name LIKE ?
          OR COALESCE(customer_phone, '') LIKE ?
          OR COALESCE(loan_ref, '') LIKE ?
          OR COALESCE(ornament_description, '') LIKE ?
          OR COALESCE(surety_name, '') LIKE ?
        )`;
        const pattern = `%${search}%`;
        params.push(pattern, pattern, pattern, pattern, pattern, pattern);
      }

      sql += ` ORDER BY id DESC LIMIT 100`;

      const rows = db.prepare(sql).all(...params).map(normalizeReceiptRow);
      return { success: true, data: rows };
    } catch (error) {
      console.error('[IPC Handler quick-receipts:list Error]:', error);
      return { success: false, error: error.message || 'Failed to list immediate receipts' };
    }
  });

  /**
   * Fetch single immediate receipt by ID
   * Channel: 'quick-receipts:get-by-id'
   */
  ipcMain.handle('quick-receipts:get-by-id', async (event, id) => {
    try {
      const receiptId = parseInt(id, 10);
      if (!receiptId || receiptId <= 0) {
        return { success: false, error: 'Valid receipt ID is required.' };
      }
      const db = getDb();
      const row = db.prepare(`SELECT * FROM quick_receipts WHERE id = ?`).get(receiptId);
      if (!row) {
        return { success: false, error: 'Immediate receipt not found.' };
      }
      return { success: true, data: normalizeReceiptRow(row) };
    } catch (error) {
      console.error('[IPC Handler quick-receipts:get-by-id Error]:', error);
      return { success: false, error: error.message || 'Failed to fetch immediate receipt' };
    }
  });
}

module.exports = {
  registerQuickReceiptIpcHandlers
};
