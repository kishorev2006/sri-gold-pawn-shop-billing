import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loanService } from '../services/loanService';
import { customerService } from '../services/customerService';
import { useLanguage } from '../context/LanguageContext';
import { InvoiceModal } from '../components/InvoiceModal';

export function Loans() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [loans, setLoans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Loan Detail / Invoice Modal
  const [selectedLoan, setSelectedLoan] = useState(null);

  // New Loan Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [ornamentMaster, setOrnamentMaster] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerResults, setCustomerResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [savingLoan, setSavingLoan] = useState(false);
  const [createError, setCreateError] = useState(null);

  // Custom Ornament inline modal
  const [showCustomOrnamentModal, setShowCustomOrnamentModal] = useState(false);
  const [customOrnamentName, setCustomOrnamentName] = useState('');
  const [customOrnamentPurity, setCustomOrnamentPurity] = useState('22K');
  const [customOrnamentError, setCustomOrnamentError] = useState(null);
  const [savingCustomOrnament, setSavingCustomOrnament] = useState(false);
  const [targetItemIdxForCustom, setTargetItemIdxForCustom] = useState(null);

  // Loan Form State
  const [loanType, setLoanType] = useState('FIXED');
  const [principalInput, setPrincipalInput] = useState('');
  const [interestType, setInterestType] = useState('MONTHLY');
  const [interestRate, setInterestRate] = useState('1.5');
  const [interestDuration, setInterestDuration] = useState('12');
  const [pledgeDate, setPledgeDate] = useState(new Date().toISOString().split('T')[0]);
  const [maturityDate, setMaturityDate] = useState('');
  const [notes, setNotes] = useState('');

  // Multi-item Pledged Ornaments
  const [items, setItems] = useState([
    {
      ornament_type: 'Ring',
      description: '',
      item_count: 1,
      gross_weight_grams: '',
      stone_weight_grams: '0',
      purity: '22K',
      estimated_value_rupees: ''
    }
  ]);

  const loadLoans = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await loanService.list({ status: statusFilter, search: searchQuery });
      setLoans(data);
    } catch (err) {
      setError(err.message || 'Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLoans();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadLoans();
  };

  const openNewLoanModal = async () => {
    setCreateError(null);
    setSelectedCustomer(null);
    setCustomerSearch('');
    setCustomerResults([]);
    setLoanType('FIXED');
    setPrincipalInput('');
    setInterestType('MONTHLY');
    setInterestRate('1.5');
    setInterestDuration('12');
    const today = new Date().toISOString().split('T')[0];
    setPledgeDate(today);
    setMaturityDate('');
    setNotes('');
    setItems([
      {
        ornament_type: 'Ring',
        description: '',
        item_count: 1,
        gross_weight_grams: '',
        stone_weight_grams: '0',
        purity: '22K',
        estimated_value_rupees: ''
      }
    ]);

    try {
      const master = await loanService.getOrnamentsMaster();
      setOrnamentMaster(master);
      if (master.length > 0) {
        setItems([{
          ornament_type: master[0].name,
          description: '',
          item_count: 1,
          gross_weight_grams: '',
          stone_weight_grams: '0',
          purity: master[0].default_purity || '22K',
          estimated_value_rupees: ''
        }]);
      }
    } catch (e) {
      console.warn('Could not load ornament master', e);
    }

    setShowCreateModal(true);
  };

  const searchCustomers = async (q) => {
    setCustomerSearch(q);
    if (!q || q.trim().length < 2) {
      setCustomerResults([]);
      return;
    }
    try {
      setSearchingCustomer(true);
      const res = await customerService.search(q);
      setCustomerResults(res || []);
    } catch (e) {
      console.error(e);
    } finally {
      setSearchingCustomer(false);
    }
  };

  const addItemRow = () => {
    const defaultType = ornamentMaster.length > 0 ? ornamentMaster[0].name : 'Ring';
    const defaultPurity = ornamentMaster.length > 0 ? (ornamentMaster[0].default_purity || '22K') : '22K';
    setItems([
      ...items,
      {
        ornament_type: defaultType,
        description: '',
        item_count: 1,
        gross_weight_grams: '',
        stone_weight_grams: '0',
        purity: defaultPurity,
        estimated_value_rupees: ''
      }
    ]);
  };

  const removeItemRow = (idx) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItemField = (idx, field, value) => {
    if (field === 'ornament_type' && value === '__ADD_CUSTOM__') {
      setTargetItemIdxForCustom(idx);
      setCustomOrnamentName('');
      setCustomOrnamentPurity('22K');
      setCustomOrnamentError(null);
      setShowCustomOrnamentModal(true);
      return;
    }

    const updated = [...items];
    updated[idx][field] = value;
    setItems(updated);
  };

  const handleSaveCustomOrnament = async (e) => {
    e.preventDefault();
    setCustomOrnamentError(null);
    const trimmed = customOrnamentName.trim();
    if (!trimmed || trimmed.length < 2) {
      setCustomOrnamentError('Ornament name must be at least 2 characters.');
      return;
    }

    try {
      setSavingCustomOrnament(true);
      const newOrnament = await loanService.addCustomOrnament({
        name: trimmed,
        default_purity: customOrnamentPurity,
        category: 'GOLD'
      });

      const updatedMaster = await loanService.getOrnamentsMaster();
      setOrnamentMaster(updatedMaster);

      if (targetItemIdxForCustom !== null && items[targetItemIdxForCustom]) {
        const updated = [...items];
        updated[targetItemIdxForCustom].ornament_type = newOrnament.name;
        updated[targetItemIdxForCustom].purity = newOrnament.default_purity || '22K';
        setItems(updated);
      }

      setShowCustomOrnamentModal(false);
      setTargetItemIdxForCustom(null);
    } catch (err) {
      setCustomOrnamentError(err.message || 'Failed to save ornament');
    } finally {
      setSavingCustomOrnament(false);
    }
  };

  const calculateTotals = () => {
    let totalGrossGrams = 0;
    let totalStoneGrams = 0;
    let totalNetGrams = 0;
    let totalItems = 0;

    items.forEach((it) => {
      const g = parseFloat(it.gross_weight_grams) || 0;
      const s = parseFloat(it.stone_weight_grams) || 0;
      const n = Math.max(0, g - s);
      const c = parseInt(it.item_count, 10) || 1;

      totalGrossGrams += g;
      totalStoneGrams += s;
      totalNetGrams += n;
      totalItems += c;
    });

    return {
      totalGrossGrams: totalGrossGrams.toFixed(3),
      totalStoneGrams: totalStoneGrams.toFixed(3),
      totalNetGrams: totalNetGrams.toFixed(3),
      totalItems
    };
  };

  const totals = calculateTotals();

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    setCreateError(null);

    if (!selectedCustomer) {
      setCreateError('Please search and select a customer first.');
      return;
    }

    const principalRs = parseFloat(principalInput);
    if (isNaN(principalRs) || principalRs <= 0) {
      setCreateError('Please enter a valid principal loan amount greater than ₹0.');
      return;
    }

    const ratePct = parseFloat(interestRate);
    if (isNaN(ratePct) || ratePct < 0) {
      setCreateError('Interest rate must be a non-negative number.');
      return;
    }

    const dur = parseInt(interestDuration, 10);
    if (isNaN(dur) || dur <= 0) {
      setCreateError(`Interest duration (${interestType === 'WEEKLY' ? 'weeks' : 'months'}) must be a positive integer.`);
      return;
    }

    if (maturityDate && maturityDate < pledgeDate) {
      setCreateError('Maturity date cannot be earlier than the pledge date.');
      return;
    }

    const payloadItems = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const g = parseFloat(it.gross_weight_grams);
      const s = parseFloat(it.stone_weight_grams) || 0;

      if (isNaN(g) || g <= 0) {
        setCreateError(`Item #${i + 1}: Gross weight must be greater than 0g.`);
        return;
      }
      if (s >= g) {
        setCreateError(`Item #${i + 1}: Stone weight cannot equal or exceed gross weight.`);
        return;
      }

      const grossMg = Math.round(g * 1000);
      const stoneMg = Math.round(s * 1000);
      const valRs = parseFloat(it.estimated_value_rupees) || 0;

      payloadItems.push({
        ornament_type: it.ornament_type,
        description: it.description,
        item_count: parseInt(it.item_count, 10) || 1,
        gross_weight_mg: grossMg,
        stone_weight_mg: stoneMg,
        purity: it.purity,
        estimated_value_paise: Math.round(valRs * 100)
      });
    }

    let effDueDate = null;
    if (loanType === 'FIXED') {
      if (maturityDate) {
        effDueDate = maturityDate;
      } else {
        const d = new Date(pledgeDate);
        if (interestType === 'WEEKLY') {
          d.setDate(d.getDate() + (dur * 7));
        } else {
          d.setMonth(d.getMonth() + dur);
        }
        effDueDate = d.toISOString().split('T')[0];
      }
    } else {
      effDueDate = maturityDate || null;
    }

    const payload = {
      customer_id: selectedCustomer.id,
      loan_type: loanType,
      principal_amount_paise: Math.round(principalRs * 100),
      interest_type: interestType,
      monthly_interest_rate_pct: ratePct,
      interest_duration: dur,
      pledge_date: pledgeDate,
      due_date: effDueDate,
      maturity_date: maturityDate || null,
      notes,
      items: payloadItems
    };

    try {
      setSavingLoan(true);
      const res = await loanService.create(payload);
      setShowCreateModal(false);
      loadLoans();

      // Automatically open the Invoice Modal for the newly created pledge!
      if (res && res.id) {
        try {
          const fullLoan = await loanService.getById(res.id);
          setSelectedLoan(fullLoan);
        } catch (e) {
          setSelectedLoan({
            ...payload,
            loan_number: res.loan_number || 'L-NEW',
            customer_name: selectedCustomer.name,
            customer_phone: selectedCustomer.phone,
            customer_code: selectedCustomer.customer_code,
            customer_address: selectedCustomer.address,
            customer_city: selectedCustomer.city
          });
        }
      }
    } catch (err) {
      setCreateError(err.message || 'Failed to create loan');
    } finally {
      setSavingLoan(false);
    }
  };

  const viewLoanDetails = async (loanId) => {
    try {
      setLoading(true);
      const data = await loanService.getById(loanId);
      setSelectedLoan(data);
    } catch (err) {
      alert('Failed to load loan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title">{t('loan_directory_title')}</h2>
          <p className="page-subtitle">{t('loan_directory_subtitle')}</p>
        </div>
        <button className="btn btn-primary" onClick={openNewLoanModal}>
          {t('new_gold_loan_btn')}
        </button>
      </div>

      {/* Quick Filter Tabs */}
      <div className="filter-tab-bar">
        <button
          type="button"
          className={`filter-tab-btn ${statusFilter === '' ? 'active' : ''}`}
          onClick={() => setStatusFilter('')}
        >
          {t('all_statuses')} ({loans.length})
        </button>
        <button
          type="button"
          className={`filter-tab-btn ${statusFilter === 'ACTIVE' ? 'active' : ''}`}
          onClick={() => setStatusFilter('ACTIVE')}
        >
          ● {t('active_only')}
        </button>
        <button
          type="button"
          className={`filter-tab-btn ${statusFilter === 'OVERDUE' ? 'active' : ''}`}
          onClick={() => setStatusFilter('OVERDUE')}
        >
          ⚠️ {t('overdue_only')}
        </button>
        <button
          type="button"
          className={`filter-tab-btn ${statusFilter === 'CLOSED' ? 'active' : ''}`}
          onClick={() => setStatusFilter('CLOSED')}
        >
          ✔ {t('closed_only')}
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <input
            type="text"
            className="form-control"
            placeholder={t('search_loan_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">
            🔍 {t('filter_btn')}
          </button>
          {searchQuery && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setSearchQuery(''); loadLoans(); }}
            >
              {t('reset')}
            </button>
          )}
        </form>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* Loans Data Table */}
      <div className="table-card">
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{t('loan_number')}</th>
                <th>{t('pledge_date')}</th>
                <th>{t('maturity_date')}</th>
                <th>{t('customer')}</th>
                <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                <th>{t('interest_rate')}</th>
                <th>{t('net_gold_weight')}</th>
                <th>{t('status')}</th>
                <th style={{ textAlign: 'right', width: '130px' }}>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading pawn loans...
                  </td>
                </tr>
              ) : loans.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No pawn loans found. Click <strong>{t('new_gold_loan_btn')}</strong> to create one.
                  </td>
                </tr>
              ) : (
                loans.map((ln) => (
                  <tr key={ln.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontWeight: 800, color: 'var(--primary-color)', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                          {ln.loan_number}
                        </span>
                        <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>
                          {ln.loan_type || 'FIXED'}
                        </span>
                      </div>
                    </td>
                    <td>{ln.pledge_date || ln.loan_date}</td>
                    <td>
                      <span style={{ fontWeight: ln.is_overdue ? 800 : 500, color: ln.is_overdue ? '#dc2626' : 'inherit' }}>
                        {ln.maturity_date || ln.due_date || (ln.loan_type === 'OPEN' ? <em style={{ color: 'var(--text-muted)' }}>Open</em> : '-')}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{ln.customer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ln.customer_phone}</div>
                    </td>
                    <td className="num-col" style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                      ₹{(ln.principal_amount_paise / 100).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ln.monthly_interest_rate_pct}% / {ln.interest_type === 'WEEKLY' ? (language === 'ta' ? 'வாரம்' : 'wk') : (language === 'ta' ? 'மாதம்' : 'mo')}</div>
                      <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                        {ln.interest_duration} {ln.interest_type === 'WEEKLY' ? (language === 'ta' ? 'வாரங்கள்' : 'wks') : (language === 'ta' ? 'மாதங்கள்' : 'mos')}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#92400e' }}>
                        {(ln.total_net_weight_mg / 1000).toFixed(3)} g
                      </div>
                      <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                        {ln.total_item_count} {language === 'ta' ? 'நகைகள்' : 'items'}
                      </div>
                    </td>
                    <td>
                      {ln.is_overdue && ln.status === 'ACTIVE' ? (
                        <span className="badge badge-danger">
                          ⚠️ {t('status_overdue')}
                        </span>
                      ) : (
                        <span className={`badge ${ln.status === 'ACTIVE' ? 'badge-primary' : 'badge-success'}`}>
                          {ln.status === 'ACTIVE' ? `● ${t('status_active')}` : `✔ ${t('status_closed')}`}
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => viewLoanDetails(ln.id)}>
                        📜 {t('view')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Loan Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => !savingLoan && setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1100px', width: '96vw' }}>
            <div className="modal-header">
              <h3>{t('create_pledge_title')}</h3>
              <button className="close-btn" onClick={() => !savingLoan && setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateLoan}>
              <div className="modal-body" style={{ maxHeight: '82vh', overflowY: 'auto', padding: '1.5rem' }}>
                {createError && (
                  <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                    {createError}
                  </div>
                )}

                {/* Section 1: Customer Selection */}
                <div style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                  <label className="form-label" style={{ fontWeight: '600' }}>{t('step1_select_customer')} *</label>
                  {!selectedCustomer ? (
                    <div>
                      <input
                        type="text"
                        className="form-control"
                        placeholder={t('search_existing_customer')}
                        value={customerSearch}
                        onChange={(e) => searchCustomers(e.target.value)}
                      />
                      {customerResults.length > 0 && (
                        <div style={{
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          marginTop: '4px',
                          maxHeight: '140px',
                          overflowY: 'auto',
                          background: 'var(--bg-card)',
                          boxShadow: 'var(--shadow-card)'
                        }}>
                          {customerResults.map((c) => (
                            <div
                              key={c.id}
                              style={{
                                padding: '8px 12px',
                                borderBottom: '1px solid var(--border-color)',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between'
                              }}
                              onClick={() => { setSelectedCustomer(c); setCustomerResults([]); }}
                            >
                              <span><strong>{c.name}</strong> ({c.customer_code})</span>
                              <span style={{ color: 'var(--text-muted)' }}>{c.phone}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {searchingCustomer && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('searching')}</p>}
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'var(--bg-subtle)',
                      padding: '10px 14px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div>
                        <strong>{selectedCustomer.name}</strong> ({selectedCustomer.customer_code})
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Phone: {selectedCustomer.phone} | {selectedCustomer.address || selectedCustomer.city || 'No address'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => setSelectedCustomer(null)}
                      >
                        {t('reset')}
                      </button>
                    </div>
                  )}
                </div>

                {/* Section 2: Gold Ornaments Table */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ fontWeight: '600', margin: 0 }}>
                      {t('step3_ornaments')} *
                    </label>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={addItemRow}>
                      {t('add_another_item')}
                    </button>
                  </div>

                  <table style={{ width: '100%', fontSize: '0.875rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                        <th style={{ padding: '8px 10px', width: '180px' }}>{t('item_type')}</th>
                        <th style={{ padding: '8px 10px' }}>{t('item_description')}</th>
                        <th style={{ padding: '8px 10px', width: '70px' }}>{t('item_count')}</th>
                        <th style={{ padding: '8px 10px', width: '110px' }}>{t('gross_weight')} *</th>
                        <th style={{ padding: '8px 10px', width: '110px' }}>{t('stone_weight')}</th>
                        <th style={{ padding: '8px 10px', width: '110px' }}>{t('net_gold_weight')}</th>
                        <th style={{ padding: '8px 10px', width: '100px' }}>{t('purity')}</th>
                        <th style={{ padding: '8px 10px', width: '40px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((it, idx) => {
                        const g = parseFloat(it.gross_weight_grams) || 0;
                        const s = parseFloat(it.stone_weight_grams) || 0;
                        const netG = Math.max(0, g - s).toFixed(3);

                        return (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <td style={{ padding: '6px' }}>
                              <select
                                className="form-control"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.ornament_type}
                                onChange={(e) => updateItemField(idx, 'ornament_type', e.target.value)}
                              >
                                {ornamentMaster.map((om) => (
                                  <option key={om.id} value={om.name}>{om.name}</option>
                                ))}
                                <option value="__ADD_CUSTOM__" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>
                                  {t('add_custom_ornament_btn')}...
                                </option>
                              </select>
                            </td>
                            <td style={{ padding: '6px' }}>
                              <input
                                type="text"
                                className="form-control"
                                placeholder="e.g. Hallmark 916"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.description}
                                onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                              />
                            </td>
                            <td style={{ padding: '6px' }}>
                              <input
                                type="number"
                                min="1"
                                className="form-control"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.item_count}
                                onChange={(e) => updateItemField(idx, 'item_count', e.target.value)}
                              />
                            </td>
                            <td style={{ padding: '6px' }}>
                              <input
                                type="number"
                                step="0.001"
                                min="0.001"
                                placeholder="0.000"
                                className="form-control"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.gross_weight_grams}
                                onChange={(e) => updateItemField(idx, 'gross_weight_grams', e.target.value)}
                              />
                            </td>
                            <td style={{ padding: '6px' }}>
                              <input
                                type="number"
                                step="0.001"
                                min="0"
                                placeholder="0.000"
                                className="form-control"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.stone_weight_grams}
                                onChange={(e) => updateItemField(idx, 'stone_weight_grams', e.target.value)}
                              />
                            </td>
                            <td style={{ padding: '6px', fontWeight: '600', color: 'var(--text-dark)' }}>
                              {netG} g
                            </td>
                            <td style={{ padding: '6px' }}>
                              <select
                                className="form-control"
                                style={{ padding: '4px', fontSize: '0.85rem' }}
                                value={it.purity}
                                onChange={(e) => updateItemField(idx, 'purity', e.target.value)}
                              >
                                <option value="22K">22K (916)</option>
                                <option value="24K">24K</option>
                                <option value="20K">20K</option>
                                <option value="18K">18K</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </td>
                            <td style={{ padding: '6px', textAlign: 'center' }}>
                              {items.length > 1 && (
                                <button
                                  type="button"
                                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem' }}
                                  onClick={() => removeItemRow(idx)}
                                >
                                  ×
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Summary row */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '1.5rem',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    marginTop: '8px',
                    fontSize: '0.9rem'
                  }}>
                    <span>{t('total_items_count')}: <strong>{totals.totalItems}</strong></span>
                    <span>{t('total_gross_weight')}: <strong>{totals.totalGrossGrams} g</strong></span>
                    <span>{t('total_stone_weight')}: <strong>{totals.totalStoneGrams} g</strong></span>
                    <span style={{ color: 'var(--primary-color)' }}>
                      {t('total_net_gold_weight')}: <strong>{totals.totalNetGrams} g</strong>
                    </span>
                  </div>
                </div>

                {/* Section 3: Financial Terms & Dates */}
                <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <label className="form-label" style={{ fontWeight: '600' }}>{t('step2_loan_terms')} *</label>

                  {/* Row 1: Principal & Interest Type */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">{t('loan_type')} *</label>
                      <select
                        className="form-control"
                        value={loanType}
                        onChange={(e) => setLoanType(e.target.value)}
                      >
                        <option value="FIXED">{t('loan_type_fixed')}</option>
                        <option value="OPEN">{t('loan_type_open')}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('principal_input_label')}</label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        required
                        className="form-control"
                        placeholder="e.g. 50000"
                        value={principalInput}
                        onChange={(e) => setPrincipalInput(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('interest_type_label')} *</label>
                      <select
                        className="form-control"
                        value={interestType}
                        onChange={(e) => {
                          const newType = e.target.value;
                          setInterestType(newType);
                          if (newType === 'WEEKLY') {
                            setInterestRate('0.5');
                            setInterestDuration('12');
                          } else {
                            setInterestRate('1.5');
                            setInterestDuration('12');
                          }
                        }}
                      >
                        <option value="MONTHLY">{t('interest_monthly')}</option>
                        <option value="WEEKLY">{t('interest_weekly')}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t('interest_rate_label')} ({interestType === 'WEEKLY' ? (language === 'ta' ? 'வாரம்' : 'week') : (language === 'ta' ? 'மாதம்' : 'month')})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        className="form-control"
                        placeholder={interestType === 'WEEKLY' ? '0.5' : '1.5'}
                        value={interestRate}
                        onChange={(e) => setInterestRate(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t('duration_label')} ({interestType === 'WEEKLY' ? t('duration_weeks') : t('duration_months')}) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        className="form-control"
                        value={interestDuration}
                        onChange={(e) => setInterestDuration(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Row 2: Pledge Date & Maturity Date */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">{t('pledge_date')} *</label>
                      <input
                        type="date"
                        required
                        className="form-control"
                        value={pledgeDate}
                        onChange={(e) => setPledgeDate(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <label className="form-label" style={{ margin: 0, color: 'var(--text-dark)' }}>
                          {t('optional_maturity')}
                        </label>
                        {maturityDate && (
                          <button
                            type="button"
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}
                            onClick={() => setMaturityDate('')}
                          >
                            {t('reset')}
                          </button>
                        )}
                      </div>
                      <input
                        type="date"
                        className="form-control"
                        placeholder="dd-mm-yyyy"
                        value={maturityDate}
                        min={pledgeDate}
                        onChange={(e) => setMaturityDate(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('notes_remarks')}</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Optional remarks"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={savingLoan}
                  onClick={() => setShowCreateModal(false)}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingLoan}>
                  {savingLoan ? t('issuing_loan') : t('create_loan_submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Ornament Inline Modal */}
      {showCustomOrnamentModal && (
        <div className="modal-backdrop" onClick={() => !savingCustomOrnament && setShowCustomOrnamentModal(false)} style={{ zIndex: 1100 }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>{t('add_custom_ornament_btn')}</h3>
              <button className="close-btn" onClick={() => !savingCustomOrnament && setShowCustomOrnamentModal(false)}>×</button>
            </div>
            <form onSubmit={handleSaveCustomOrnament}>
              <div className="modal-body">
                {customOrnamentError && (
                  <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                    {customOrnamentError}
                  </div>
                )}
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">{t('item_type')} *</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    className="form-control"
                    placeholder="e.g. Kasu Mala, Vanki, Waist Belt"
                    value={customOrnamentName}
                    onChange={(e) => setCustomOrnamentName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('purity')}</label>
                  <select
                    className="form-control"
                    value={customOrnamentPurity}
                    onChange={(e) => setCustomOrnamentPurity(e.target.value)}
                  >
                    <option value="22K">22K (916)</option>
                    <option value="24K">24K</option>
                    <option value="20K">20K</option>
                    <option value="18K">18K</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={savingCustomOrnament}
                  onClick={() => setShowCustomOrnamentModal(false)}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingCustomOrnament}>
                  {savingCustomOrnament ? t('saving') : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Integrated Bilingual Invoice Modal with Print & PDF options */}
      <InvoiceModal
        isOpen={Boolean(selectedLoan)}
        onClose={() => setSelectedLoan(null)}
        type="LOAN"
        data={selectedLoan}
      />
    </div>
  );
}
