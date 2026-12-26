import React, { useState, useEffect } from 'react';
import { quickReceiptService } from '../services/quickReceiptService';
import { useLanguage } from '../context/LanguageContext';

export function QuickReceiptModal({ isOpen, onClose, onCreated }) {
  const { t } = useLanguage();

  // Required / Payment Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [loanRef, setLoanRef] = useState('');
  const [principalInput, setPrincipalInput] = useState('0');
  const [interestInput, setInterestInput] = useState('');
  const [penaltyInput, setPenaltyInput] = useState('0');
  const [isSettlement, setIsSettlement] = useState(false);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [refTxnId, setRefTxnId] = useState('');
  const [notes, setNotes] = useState('');

  // Optional Manual Pawn Slip Details (matching physical receipt rows 2-7)
  const [showSlipDetails, setShowSlipDetails] = useState(false);
  const [metalType, setMetalType] = useState('GOLD');
  const [pledgeDate, setPledgeDate] = useState('');
  const [originalPrincipalInput, setOriginalPrincipalInput] = useState('');
  const [ornamentDescription, setOrnamentDescription] = useState('');
  const [grossWeightGrams, setGrossWeightGrams] = useState('');
  const [netWeightGrams, setNetWeightGrams] = useState('');
  const [estimatedValueInput, setEstimatedValueInput] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [suretyName, setSuretyName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setLoanRef('');
      setPrincipalInput('0');
      setInterestInput('');
      setPenaltyInput('0');
      setIsSettlement(false);
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setPaymentMode('CASH');
      setRefTxnId('');
      setNotes('');
      setShowSlipDetails(false);
      setMetalType('GOLD');
      setPledgeDate('');
      setOriginalPrincipalInput('');
      setOrnamentDescription('');
      setGrossWeightGrams('');
      setNetWeightGrams('');
      setEstimatedValueInput('');
      setDueDate('');
      setSuretyName('');
      setFormError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toPaise = (val) => Math.round((parseFloat(val) || 0) * 100);
  const toNullablePaise = (val) => {
    if (val === '' || val === null || val === undefined) return null;
    const num = parseFloat(val);
    if (!Number.isFinite(num) || num < 0) return NaN;
    return Math.round(num * 100);
  };
  const toNullableMg = (val) => {
    if (val === '' || val === null || val === undefined) return null;
    const num = parseFloat(val);
    if (!Number.isFinite(num) || num < 0) return NaN;
    return Math.round(num * 1000);
  };

  const totalPaise = toPaise(principalInput) + toPaise(interestInput) + toPaise(penaltyInput);

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setFormError(t('quick_receipt_name_required'));
      return;
    }

    if (trimmedPhone && !/^\d{10}$/.test(trimmedPhone)) {
      setFormError(t('quick_receipt_phone_invalid'));
      return;
    }

    const principalPaise = toPaise(principalInput);
    const interestPaise = toPaise(interestInput);
    const penaltyPaise = toPaise(penaltyInput);

    if (principalPaise < 0 || interestPaise < 0 || penaltyPaise < 0) {
      setFormError(t('quick_receipt_amount_invalid'));
      return;
    }

    if (principalPaise + interestPaise + penaltyPaise <= 0) {
      setFormError(t('quick_receipt_total_required'));
      return;
    }

    const grossWeightMg = toNullableMg(grossWeightGrams);
    const netWeightMg = toNullableMg(netWeightGrams);
    const originalPrincipalPaise = toNullablePaise(originalPrincipalInput);
    const estimatedValuePaise = toNullablePaise(estimatedValueInput);

    if (
      Number.isNaN(grossWeightMg) ||
      Number.isNaN(netWeightMg) ||
      Number.isNaN(originalPrincipalPaise) ||
      Number.isNaN(estimatedValuePaise)
    ) {
      setFormError(t('quick_receipt_slip_invalid'));
      return;
    }

    if (grossWeightMg !== null && netWeightMg !== null && netWeightMg > grossWeightMg) {
      setFormError(t('quick_receipt_weight_invalid'));
      return;
    }

    setSubmitting(true);
    try {
      const created = await quickReceiptService.create({
        customer_name: trimmedName,
        customer_phone: trimmedPhone,
        customer_address: customerAddress.trim(),
        loan_ref: loanRef.trim(),
        pledge_date: pledgeDate,
        metal_type: metalType,
        ornament_description: ornamentDescription.trim(),
        gross_weight_mg: grossWeightMg,
        net_weight_mg: netWeightMg,
        original_principal_paise: originalPrincipalPaise,
        estimated_value_paise: estimatedValuePaise,
        due_date: dueDate,
        surety_name: suretyName.trim(),
        payment_date: paymentDate,
        principal_component_paise: principalPaise,
        interest_component_paise: interestPaise,
        penalty_component_paise: penaltyPaise,
        payment_mode: paymentMode,
        reference_txn_id: refTxnId.trim(),
        notes: notes.trim(),
        is_settlement: isSettlement
      });

      if (onCreated) onCreated(created);
      onClose();
    } catch (err) {
      setFormError(err.message || 'Failed to generate immediate receipt');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '780px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>⚡ {t('quick_receipt_title')}</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div style={{
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              color: '#1e40af',
              borderRadius: '6px',
              padding: '0.65rem 0.9rem',
              fontSize: '0.85rem',
              marginBottom: '1.25rem'
            }}>
              {t('quick_receipt_helper')}
            </div>

            {formError && (
              <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                {formError}
              </div>
            )}

            {/* Row 1: Borrower Name, Phone, Ticket No., Address */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_borrower_name')} *</label>
                <input
                  type="text"
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t('quick_receipt_borrower_placeholder')}
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_phone')}</label>
                <input
                  type="tel"
                  className="form-control"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_loan_ref')}</label>
                <input
                  type="text"
                  className="form-control"
                  value={loanRef}
                  onChange={(e) => setLoanRef(e.target.value)}
                  placeholder={t('quick_receipt_loan_ref_placeholder')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('street_address')}</label>
                <input
                  type="text"
                  className="form-control"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder={t('quick_receipt_address_placeholder')}
                />
              </div>
            </div>

            {/* Optional Collapsible Manual Pawn Slip Details (matches physical slip rows 2-7) */}
            <div style={{
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              marginBottom: '1.15rem',
              overflow: 'hidden'
            }}>
              <button
                type="button"
                onClick={() => setShowSlipDetails((prev) => !prev)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.7rem 1rem',
                  backgroundColor: 'var(--bg-subtle, #f8fafc)',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  color: 'var(--text-heading, #1e293b)'
                }}
              >
                <span>📜 {t('quick_receipt_slip_section_title')}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)' }}>
                  {showSlipDetails ? '▲ Hide' : '▼ + Add'}
                </span>
              </button>

              {showSlipDetails && (
                <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '0.9rem' }}>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_metal_type')}</label>
                      <select
                        className="form-control"
                        value={metalType}
                        onChange={(e) => setMetalType(e.target.value)}
                      >
                        <option value="GOLD">{t('metal_gold')}</option>
                        <option value="SILVER">{t('metal_silver')}</option>
                        <option value="OTHER">{t('metal_other')}</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_pledge_date')}</label>
                      <input
                        type="date"
                        className="form-control"
                        value={pledgeDate}
                        onChange={(e) => setPledgeDate(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_original_principal')}</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control"
                        value={originalPrincipalInput}
                        onChange={(e) => setOriginalPrincipalInput(e.target.value)}
                        placeholder="4000.00"
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                    <label className="form-label">{t('quick_receipt_ornament_desc')}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ornamentDescription}
                      onChange={(e) => setOrnamentDescription(e.target.value)}
                      placeholder={t('quick_receipt_ornament_placeholder')}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '0.9rem' }}>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_gross_weight')}</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        className="form-control"
                        value={grossWeightGrams}
                        onChange={(e) => setGrossWeightGrams(e.target.value)}
                        placeholder="117.000"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_net_weight')}</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        className="form-control"
                        value={netWeightGrams}
                        onChange={(e) => setNetWeightGrams(e.target.value)}
                        placeholder="117.000"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_current_value')}</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control"
                        value={estimatedValueInput}
                        onChange={(e) => setEstimatedValueInput(e.target.value)}
                        placeholder="4500.00"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_due_date')}</label>
                      <input
                        type="date"
                        className="form-control"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('quick_receipt_surety_name')}</label>
                      <input
                        type="text"
                        className="form-control"
                        value={suretyName}
                        onChange={(e) => setSuretyName(e.target.value)}
                        placeholder={t('quick_receipt_surety_placeholder')}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Amounts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_principal')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  value={principalInput}
                  onChange={(e) => setPrincipalInput(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_interest')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('quick_receipt_penalty')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  value={penaltyInput}
                  onChange={(e) => setPenaltyInput(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="checkbox"
                id="quickReceiptSettlement"
                checked={isSettlement}
                onChange={(e) => setIsSettlement(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="quickReceiptSettlement" style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', margin: 0 }}>
                {t('quick_receipt_mark_settlement')}
              </label>
            </div>

            {/* Total Preview */}
            <div style={{
              backgroundColor: '#fef3c7',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem'
            }}>
              <div style={{ fontWeight: 600, color: '#92400e' }}>
                {t('total_received')}:
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#b45309' }}>
                {formatRupees(totalPaise)}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('date')}</label>
                <input
                  type="date"
                  className="form-control"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('payment_mode')}</label>
                <select
                  className="form-control"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                >
                  <option value="CASH">{t('mode_cash')}</option>
                  <option value="UPI">{t('mode_upi')}</option>
                  <option value="BANK_TRANSFER">{t('mode_bank')}</option>
                  <option value="CHEQUE">{t('mode_cheque')}</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">{t('ref_txn_id')}</label>
              <input
                type="text"
                className="form-control"
                value={refTxnId}
                onChange={(e) => setRefTxnId(e.target.value)}
                placeholder="UPI Txn ref or Cheque number"
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('notes_remarks')}</label>
              <textarea
                className="form-control"
                rows="2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('quick_receipt_notes_placeholder')}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || totalPaise <= 0}
            >
              {submitting ? t('recording') : t('quick_receipt_submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
