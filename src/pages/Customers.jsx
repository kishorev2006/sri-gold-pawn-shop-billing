import React, { useState, useEffect } from 'react';
import { customerService } from '../services/customerService';
import { useLanguage } from '../context/LanguageContext';

export function Customers() {
  const { t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    alternate_phone: '',
    address: '',
    city: '',
    id_proof_type: 'AADHAAR',
    id_proof_number: ''
  });

  const loadCustomers = async (query = '') => {
    try {
      setLoading(true);
      setError(null);
      const data = await customerService.search(query);
      setCustomers(data);
    } catch (err) {
      setError(err.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers('');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCustomers(searchQuery);
  };

  const openNewCustomerModal = () => {
    setIsEditing(false);
    setFormData({
      name: '',
      phone: '',
      alternate_phone: '',
      address: '',
      city: '',
      id_proof_type: 'AADHAAR',
      id_proof_number: ''
    });
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (c) => {
    setIsEditing(true);
    setFormData({
      id: c.id,
      name: c.name || '',
      phone: c.phone || '',
      alternate_phone: c.alternate_phone || '',
      address: c.address || '',
      city: c.city || '',
      id_proof_type: c.id_proof_type || 'AADHAAR',
      id_proof_number: c.id_proof_number || ''
    });
    setFormError(null);
    setShowModal(true);
  };

  const viewCustomerProfile = async (id) => {
    try {
      setLoading(true);
      const c = await customerService.getById(id);
      setSelectedCustomer(c);
    } catch (err) {
      alert('Failed to load profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Customer full name is required.');
      return;
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setFormError('A valid 10-digit mobile number is required.');
      return;
    }

    try {
      setSaving(true);
      if (isEditing) {
        await customerService.update(formData);
      } else {
        await customerService.create(formData);
      }
      setShowModal(false);
      loadCustomers(searchQuery);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title">{t('customer_directory')}</h2>
          <p className="page-subtitle">{t('customer_subtitle')}</p>
        </div>
        <button className="btn btn-primary" onClick={openNewCustomerModal}>
          {t('register_customer')}
        </button>
      </div>

      {/* Search Toolbar */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder={t('search_customer_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">{t('search')}</button>
          {searchQuery && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setSearchQuery(''); loadCustomers(''); }}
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

      {/* Customers Table */}
      <div className="table-card">
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '120px' }}>{t('customer_code')}</th>
                <th>{t('customer_name')}</th>
                <th>{t('primary_mobile')}</th>
                <th>{t('city_town')}</th>
                <th>{t('id_proof_type')}</th>
                <th style={{ textAlign: 'right', width: '160px' }}>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {t('no_customers_found')}
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="badge badge-primary" style={{ fontFamily: 'monospace', fontWeight: 800 }}>
                        {c.customer_code}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                          color: '#92400e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          boxShadow: '0 1px 3px rgba(217, 119, 6, 0.2)'
                        }}>
                          {(c.name || 'CU').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{c.name}</div>
                          {c.alternate_phone && (
                            <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Alt: {c.alternate_phone}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>📞 {c.phone}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {c.address ? `${c.address}, ${c.city}` : (c.city || '—')}
                    </td>
                    <td>
                      {c.id_proof_type ? (
                        <span className="badge badge-secondary" style={{ fontSize: '0.75rem' }}>
                          {c.id_proof_type}: {c.id_proof_number || 'Verified'}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => viewCustomerProfile(c.id)}
                          title="View Profile"
                        >
                          👁️ {t('view')}
                        </button>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => openEditModal(c)}
                          title="Edit Customer"
                        >
                          ✏️ {t('edit')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Profile Modal */}
      {selectedCustomer && (
        <div className="modal-backdrop" onClick={() => setSelectedCustomer(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h3>{t('customer_name')}: {selectedCustomer.name}</h3>
              <button className="close-btn" onClick={() => setSelectedCustomer(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('customer_code')}</span>
                  <div style={{ fontWeight: '600', fontSize: '1.1rem', color: 'var(--primary-color)' }}>
                    {selectedCustomer.customer_code}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('primary_mobile')}</span>
                  <div style={{ fontWeight: '600' }}>{selectedCustomer.phone}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('street_address')}</span>
                  <div>{selectedCustomer.address || '—'}, {selectedCustomer.city || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('id_proof_type')}</span>
                  <div>
                    {selectedCustomer.id_proof_type} {selectedCustomer.id_proof_number ? `(${selectedCustomer.id_proof_number})` : ''}
                  </div>
                </div>
              </div>

              <h4 style={{ marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                {t('loans')} ({selectedCustomer.loans ? selectedCustomer.loans.length : 0})
              </h4>
              {(!selectedCustomer.loans || selectedCustomer.loans.length === 0) ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No loans associated with this customer yet.</p>
              ) : (
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                        <th>{t('loan_number')}</th>
                        <th>{t('date')}</th>
                        <th>{t('principal_amount')}</th>
                        <th>{t('interest_rate')}</th>
                        <th>{t('status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCustomer.loans.map((ln) => (
                        <tr key={ln.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.4rem 0', fontWeight: '500' }}>{ln.loan_number}</td>
                          <td>{ln.loan_date}</td>
                          <td>₹{(ln.principal_amount_paise / 100).toLocaleString('en-IN')}</td>
                          <td>{ln.monthly_interest_rate_pct}% / mo</td>
                          <td>
                            <span className={`badge ${ln.status === 'ACTIVE' ? 'badge-success' : 'badge-secondary'}`}>
                              {ln.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedCustomer(null)}>
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => !saving && setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3>{isEditing ? t('edit_customer_title') : t('register_customer_title')}</h3>
              <button className="close-btn" onClick={() => !saving && setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && (
                  <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                    {formError}
                  </div>
                )}
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">{t('full_name')}</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder={t('full_name')}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('primary_mobile')}</label>
                    <input
                      type="tel"
                      required
                      maxLength="10"
                      className="form-control"
                      placeholder="10-digit number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('alternate_mobile')}</label>
                    <input
                      type="tel"
                      maxLength="10"
                      className="form-control"
                      placeholder="Optional"
                      value={formData.alternate_phone}
                      onChange={(e) => setFormData({ ...formData, alternate_phone: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">{t('street_address')}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Door No, Street Name, Area"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('city_town')}</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Eral, Siruthondanallur"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('id_proof_type')}</label>
                    <select
                      className="form-control"
                      value={formData.id_proof_type}
                      onChange={(e) => setFormData({ ...formData, id_proof_type: e.target.value })}
                    >
                      <option value="AADHAAR">{t('aadhaar_card')}</option>
                      <option value="PAN">{t('pan_card')}</option>
                      <option value="VOTER_ID">{t('voter_id')}</option>
                      <option value="DRIVING_LICENSE">{t('driving_license')}</option>
                      <option value="RATION_CARD">{t('ration_card')}</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('id_proof_number')}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Document identification number"
                    value={formData.id_proof_number}
                    onChange={(e) => setFormData({ ...formData, id_proof_number: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? t('saving') : t('save_customer_btn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
