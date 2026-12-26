import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paymentService } from '../services/paymentService';
import { quickReceiptService } from '../services/quickReceiptService';
import { settingService } from '../services/settingService';
import { loanService } from '../services/loanService';
import { useLanguage } from '../context/LanguageContext';
import { InvoiceModal } from '../components/InvoiceModal';
import { QuickReceiptModal } from '../components/QuickReceiptModal';

export function Payments() {
  const { t, language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('LOAN_PAYMENTS'); // 'LOAN_PAYMENTS' | 'QUICK_RECEIPTS'
  const [payments, setPayments] = useState([]);
  const [quickReceipts, setQuickReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Quick Receipt Modal
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Payment Recording Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeLoans, setActiveLoans] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [loanSummary, setLoanSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Form inputs
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [principalInput, setPrincipalInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [penaltyInput, setPenaltyInput] = useState('0');
  const [refTxnId, setRefTxnId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSettlement, setIsSettlement] = useState(false);
  const [concessionAuthorized, setConcessionAuthorized] = useState(false);
  const [concessionReason, setConcessionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Receipt Modal
  const [receiptData, setReceiptData] = useState(null);
  const [shopSettings, setShopSettings] = useState(null);

  useEffect(() => {
    settingService.getAll()
      .then((s) => setShopSettings(s || null))
      .catch(() => {});
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = {
        search: searchTerm,
        start_date: startDate,
        end_date: endDate
      };
      const [loanPayData, quickData] = await Promise.all([
        paymentService.list(filters),
        quickReceiptService.list(filters)
      ]);
      setPayments(loanPayData);
      setQuickReceipts(quickData);
    } catch (err) {
      console.error('Failed to fetch payments:', err);
      setError(err.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [searchTerm, startDate, endDate]);

  useEffect(() => {
    if (location.state?.openQuickReceipt) {
      setActiveTab('QUICK_RECEIPTS');
      setIsQuickModalOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  const loadActiveLoans = async () => {
    try {
      const res = await loanService.list({ status: 'ACTIVE' });
      setActiveLoans(res || []);
    } catch (err) {
      console.error('Failed to load active loans:', err);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
    setSelectedLoanId('');
    setLoanSummary(null);
    setPrincipalInput('');
    setInterestInput('');
    setPenaltyInput('0');
    setRefTxnId('');
    setNotes('');
    setIsSettlement(false);
    setConcessionAuthorized(false);
    setConcessionReason('');
    setFormError(null);
    setPaymentDate(new Date().toISOString().split('T')[0]);
    loadActiveLoans();
  };

  const handleSelectLoan = async (loanId) => {
    setSelectedLoanId(loanId);
    if (!loanId) {
      setLoanSummary(null);
      return;
    }

    setLoadingSummary(true);
    setFormError(null);
    try {
      const summary = await paymentService.getLoanSummary(loanId);
      setLoanSummary(summary);

      // Pre-fill default interest repayment
      const outstandingInterestRupees = (summary.outstandingInterestPaise / 100).toFixed(2);
      setInterestInput(outstandingInterestRupees);
      setPrincipalInput('0');
      setPenaltyInput('0');
      setIsSettlement(false);
    } catch (err) {
      setFormError(err.message || 'Failed to calculate loan details');
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleToggleSettlement = (checked) => {
    setIsSettlement(checked);
    if (checked && loanSummary) {
      // Full settlement: prefill exact remaining principal and outstanding interest
      const remainingPrincipalRupees = (loanSummary.remainingPrincipalPaise / 100).toFixed(2);
      const outstandingInterestRupees = (loanSummary.outstandingInterestPaise / 100).toFixed(2);
      setPrincipalInput(remainingPrincipalRupees);
      setInterestInput(outstandingInterestRupees);
    }
  };

  const calculateTotalInputPaise = () => {
    const pPaise = Math.round((parseFloat(principalInput) || 0) * 100);
    const iPaise = Math.round((parseFloat(interestInput) || 0) * 100);
    const penPaise = Math.round((parseFloat(penaltyInput) || 0) * 100);
    return pPaise + iPaise + penPaise;
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedLoanId) {
      setFormError('Please select a loan');
      return;
    }

    const principalPaise = Math.round((parseFloat(principalInput) || 0) * 100);
    const interestPaise = Math.round((parseFloat(interestInput) || 0) * 100);
    const penaltyPaise = Math.round((parseFloat(penaltyInput) || 0) * 100);
    const totalAmountPaise = principalPaise + interestPaise + penaltyPaise;

    if (totalAmountPaise <= 0) {
      setFormError('Total payment amount must be greater than ₹0.00');
      return;
    }

    if (principalPaise > loanSummary.remainingPrincipalPaise) {
      setFormError(`Principal payment cannot exceed the remaining balance of ₹${(loanSummary.remainingPrincipalPaise / 100).toFixed(2)}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await paymentService.record({
        loan_id: selectedLoanId,
        payment_date: paymentDate,
        total_amount_paise: totalAmountPaise,
        principal_component_paise: principalPaise,
        interest_component_paise: interestPaise,
        penalty_component_paise: penaltyPaise,
        payment_mode: paymentMode,
        reference_txn_id: refTxnId,
        notes: notes,
        is_settlement: isSettlement,
        interest_concession_authorized: concessionAuthorized,
        interest_concession_reason: concessionReason
      });

      setSuccessMsg(`Payment recorded successfully! Receipt #${res.receipt_number}`);
      setIsModalOpen(false);
      fetchPayments();

      // Show receipt
      setReceiptData({
        ...res,
        customer_name: loanSummary.loan.customer_name,
        customer_phone: loanSummary.loan.customer_phone,
        loan_number: loanSummary.loan.loan_number,
        pledge_date: loanSummary.loan.pledge_date
      });
    } catch (err) {
      setFormError(err.message || 'Payment submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleQuickReceiptCreated = (created) => {
    setSuccessMsg(`${t('quick_receipt_created_msg')} Receipt #${created.receipt_number}`);
    setActiveTab('QUICK_RECEIPTS');
    fetchPayments();
    setReceiptData(created);
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div>
          <h2 className="page-title">{t('payments_title')}</h2>
          <p className="page-subtitle">{t('payments_subtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-success"
            onClick={() => setIsQuickModalOpen(true)}
          >
            {t('action_immediate_receipt')}
          </button>
          <button className="btn btn-primary" onClick={handleOpenModal}>
            + {t('record_payment_submit')}
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          type="button"
          className={`btn ${activeTab === 'LOAN_PAYMENTS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('LOAN_PAYMENTS')}
        >
          {t('tab_loan_payments')} ({payments.length})
        </button>
        <button
          type="button"
          className={`btn ${activeTab === 'QUICK_RECEIPTS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('QUICK_RECEIPTS')}
        >
          {t('tab_quick_receipts')} ({quickReceipts.length})
        </button>
      </div>

      {successMsg && (
        <div className="alert" style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', marginBottom: '1.25rem' }}>
          {successMsg}
        </div>
      )}

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group">
            <label className="form-label">{t('search')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={t('search_payment_placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">{t('from_date')}</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">{t('to_date')}</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(searchTerm || startDate || endDate) && (
            <button
              className="btn btn-secondary"
              onClick={() => { setSearchTerm(''); setStartDate(''); setEndDate(''); }}
            >
              {t('reset')}
            </button>
          )}
        </div>
      </div>

      {/* Payments / Immediate Receipts Table */}
      {activeTab === 'LOAN_PAYMENTS' ? (
        <div className="table-card">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading recorded payments...
            </div>
          ) : payments.length === 0 ? (
            <div style={{ padding: '3.5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-dark)' }}>No Payments Recorded</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Click "+ Record Payment / Settlement" to collect interest or principal.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('receipt_number')}</th>
                    <th>{t('date')}</th>
                    <th>{t('payment_type')}</th>
                    <th>{t('loan_number')}</th>
                    <th>{t('customer')}</th>
                    <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                    <th style={{ textAlign: 'right' }}>{t('interest_rate')}</th>
                    <th style={{ textAlign: 'right' }}>{t('total_received')}</th>
                    <th>{t('payment_mode')}</th>
                    <th style={{ textAlign: 'center', width: '150px' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                        {p.receipt_number}
                      </td>
                      <td>{p.payment_date}</td>
                      <td>
                        <span className="badge" style={{
                          fontSize: '0.725rem',
                          backgroundColor: p.payment_type === 'SETTLEMENT' ? '#ecfdf5' : (p.payment_type === 'PRINCIPAL' ? '#fef3c7' : '#eff6ff'),
                          color: p.payment_type === 'SETTLEMENT' ? '#065f46' : (p.payment_type === 'PRINCIPAL' ? '#92400e' : '#1e40af'),
                          border: `1px solid ${p.payment_type === 'SETTLEMENT' ? '#a7f3d0' : (p.payment_type === 'PRINCIPAL' ? '#fde68a' : '#bfdbfe')}`
                        }}>
                          {p.payment_type || (p.is_settlement ? 'SETTLEMENT' : (p.principal_component_paise > 0 ? 'PRINCIPAL' : 'INTEREST'))}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary-color)', fontFamily: 'monospace' }}>
                        {p.loan_number}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{p.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.customer_phone}</div>
                      </td>
                      <td className="num-col" style={{ textAlign: 'right' }}>
                        {formatRupees(p.principal_component_paise)}
                      </td>
                      <td className="num-col" style={{ textAlign: 'right' }}>
                        {formatRupees(p.interest_component_paise)}
                      </td>
                      <td className="num-col" style={{ textAlign: 'right', fontWeight: 800, color: '#059669', fontSize: '0.95rem' }}>
                        {formatRupees(p.total_amount_paise)}
                      </td>
                      <td>
                        <span className="badge badge-secondary">{p.payment_mode}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setReceiptData(p)}
                          title="View & Print Payment Receipt"
                        >
                          🧾 {t('receipt_number')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="table-card">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading immediate receipts...
            </div>
          ) : quickReceipts.length === 0 ? (
            <div style={{ padding: '3.5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-dark)' }}>{t('quick_receipt_empty_title')}</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{t('quick_receipt_empty_hint')}</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('receipt_number')}</th>
                    <th>{t('date')}</th>
                    <th>{t('payment_type')}</th>
                    <th>{t('loan_number')}</th>
                    <th>{t('customer')}</th>
                    <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                    <th style={{ textAlign: 'right' }}>{t('interest_rate')}</th>
                    <th style={{ textAlign: 'right' }}>{t('total_received')}</th>
                    <th>{t('payment_mode')}</th>
                    <th style={{ textAlign: 'center', width: '150px' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {quickReceipts.map((q) => (
                    <tr key={q.id}>
                      <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                        {q.receipt_number}
                      </td>
                      <td>{q.payment_date}</td>
                      <td>
                        <span className="badge" style={{
                          fontSize: '0.725rem',
                          backgroundColor: q.payment_type === 'SETTLEMENT' ? '#ecfdf5' : (q.payment_type === 'PRINCIPAL' ? '#fef3c7' : '#eff6ff'),
                          color: q.payment_type === 'SETTLEMENT' ? '#065f46' : (q.payment_type === 'PRINCIPAL' ? '#92400e' : '#1e40af'),
                          border: `1px solid ${q.payment_type === 'SETTLEMENT' ? '#a7f3d0' : (q.payment_type === 'PRINCIPAL' ? '#fde68a' : '#bfdbfe')}`
                        }}>
                          {q.payment_type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary-color)', fontFamily: 'monospace' }}>
                        <div>{q.loan_ref || t('invoice_manual_ref')}</div>
                        {q.ornament_description && (
                          <div style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-muted)', fontFamily: 'inherit' }}>
                            {q.metal_type === 'SILVER' ? 'Silver' : q.metal_type === 'GOLD' ? 'Gold' : q.metal_type}: {q.ornament_description}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{q.customer_name}</div>
                        {q.customer_phone && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{q.customer_phone}</div>
                        )}
                      </td>
                      <td className="num-col" style={{ textAlign: 'right' }}>
                        {formatRupees(q.principal_component_paise)}
                      </td>
                      <td className="num-col" style={{ textAlign: 'right' }}>
                        {formatRupees(q.interest_component_paise)}
                      </td>
                      <td className="num-col" style={{ textAlign: 'right', fontWeight: 800, color: '#059669', fontSize: '0.95rem' }}>
                        {formatRupees(q.total_amount_paise)}
                      </td>
                      <td>
                        <span className="badge badge-secondary">{q.payment_mode}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setReceiptData(q)}
                          title="View & Print Immediate Receipt"
                        >
                          🧾 {t('receipt_number')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Record Payment Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h3>Record Repayment or Settlement</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmitPayment}>
              <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto', padding: '1.5rem' }}>
                {formError && (
                  <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                    {formError}
                  </div>
                )}

                {/* 1. Loan Selection */}
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label className="form-label">Select Active Gold Loan *</label>
                  <select
                    className="form-control"
                    value={selectedLoanId}
                    onChange={(e) => handleSelectLoan(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Active Loan --</option>
                    {activeLoans.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.loan_number} - {l.customer_name} ({l.customer_phone}) - Principal: {formatRupees(l.principal_amount_paise)}
                      </option>
                    ))}
                  </select>
                </div>

                {loadingSummary && (
                  <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Calculating financial ledger and accrued interest...
                  </div>
                )}

                {/* Loan Summary Info Box */}
                {loanSummary && !loadingSummary && (
                  <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                      <div>
                        <div className="info-label">Customer</div>
                        <div style={{ fontWeight: 600 }}>{loanSummary.loan.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{loanSummary.loan.customer_phone}</div>
                      </div>
                      <div>
                        <div className="info-label">Original Principal</div>
                        <div style={{ fontWeight: 600 }}>{formatRupees(loanSummary.loan.principal_amount_paise)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Rate: {loanSummary.loan.monthly_interest_rate_pct}% / {loanSummary.loan.interest_type === 'WEEKLY' ? 'wk' : 'mo'}
                        </div>
                      </div>
                      <div>
                        <div className="info-label">Remaining Principal</div>
                        <div style={{ fontWeight: 700, color: '#b45309' }}>
                          {formatRupees(loanSummary.remainingPrincipalPaise)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Paid: {formatRupees(loanSummary.totalPaidPrincipalPaise)}
                        </div>
                      </div>
                      <div>
                        <div className="info-label">Estimated Accrued Int.</div>
                        <div style={{ fontWeight: 700, color: '#15803d' }}>
                          {formatRupees(loanSummary.outstandingInterestPaise)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Elapsed: {loanSummary.elapsedUnits} {loanSummary.loan.interest_type === 'WEEKLY' ? 'week(s)' : 'month(s)'}
                        </div>
                      </div>
                    </div>

                    {/* Settlement Option Checkbox */}
                    <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        id="settlementCheck"
                        checked={isSettlement}
                        onChange={(e) => handleToggleSettlement(e.target.checked)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <label htmlFor="settlementCheck" style={{ fontWeight: 600, color: isSettlement ? '#15803d' : 'var(--text-dark)', cursor: 'pointer' }}>
                        Full Loan Settlement & Gold Release (Sets full remaining principal and outstanding interest to close loan)
                      </label>
                    </div>
                  </div>
                )}

                {/* Payment Input Fields */}
                {loanSummary && !loadingSummary && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Principal Repayment (₹)</label>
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
                        <label className="form-label">Interest Payment (₹)</label>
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
                        <label className="form-label">Penalty / Late Fee (₹)</label>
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

                    {/* Interest Concession Authorization for Settlement */}
                    {isSettlement && Math.round((parseFloat(interestInput) || 0) * 100) < (loanSummary.outstandingInterestPaise || 0) && (
                      <div style={{ backgroundColor: '#fff7ed', border: '1px solid #fdba74', borderRadius: '6px', padding: '0.75rem 1rem', marginBottom: '1rem' }}>
                        <div style={{ fontWeight: 600, color: '#c2410c', marginBottom: '0.35rem' }}>
                          ⚠️ Interest Concession / Waiver Required
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#7c2d12', marginBottom: '0.5rem' }}>
                          Settlement interest offered (₹{parseFloat(interestInput) || 0}) is less than outstanding accrued interest ({formatRupees(loanSummary.outstandingInterestPaise)}). An explicit authorized waiver and audit reason are required.
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <input
                            type="checkbox"
                            id="concessionAuth"
                            checked={concessionAuthorized}
                            onChange={(e) => setConcessionAuthorized(e.target.checked)}
                          />
                          <label htmlFor="concessionAuth" style={{ fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', margin: 0 }}>
                            Authorize Interest Concession / Waiver
                          </label>
                        </div>
                        {concessionAuthorized && (
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label" style={{ fontSize: '0.8rem' }}>Concession Reason (Required for Audit Log) *</label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="e.g. Owner authorized discount for fast settlement"
                              value={concessionReason}
                              onChange={(e) => setConcessionReason(e.target.value)}
                              required
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Total Summary Preview Box */}
                    <div style={{ backgroundColor: '#fef3c7', borderRadius: '6px', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                      <div style={{ fontWeight: 600, color: '#92400e' }}>
                        Total Collection Amount:
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#b45309' }}>
                        {formatRupees(calculateTotalInputPaise())}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Payment Date</label>
                        <input
                          type="date"
                          className="form-control"
                          value={paymentDate}
                          onChange={(e) => setPaymentDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Payment Mode</label>
                        <select
                          className="form-control"
                          value={paymentMode}
                          onChange={(e) => setPaymentMode(e.target.value)}
                        >
                          <option value="CASH">CASH</option>
                          <option value="UPI">UPI / GPay / PhonePe</option>
                          <option value="BANK_TRANSFER">BANK TRANSFER / NEFT</option>
                          <option value="CHEQUE">CHEQUE</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                      <label className="form-label">Reference / Txn ID (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="UPI Txn reference or Cheque number"
                        value={refTxnId}
                        onChange={(e) => setRefTxnId(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Notes / Remarks</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Additional remarks on this payment..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || !selectedLoanId || calculateTotalInputPaise() <= 0}
                >
                  {submitting ? 'Recording...' : isSettlement ? 'Confirm Loan Settlement & Close' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Immediate Receipt Modal for existing borrowers */}
      <QuickReceiptModal
        isOpen={isQuickModalOpen}
        onClose={() => setIsQuickModalOpen(false)}
        onCreated={handleQuickReceiptCreated}
      />

      {/* Integrated Bilingual Receipt / Invoice Modal with Print & PDF options */}
      <InvoiceModal
        isOpen={Boolean(receiptData)}
        onClose={() => setReceiptData(null)}
        type="PAYMENT"
        data={receiptData}
        shopSettings={shopSettings}
      />
    </div>
  );
}
