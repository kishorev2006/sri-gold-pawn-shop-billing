import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { useLanguage } from '../context/LanguageContext';

export function Tasks() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [overdueLoans, setOverdueLoans] = useState([]);
  const [upcomingMaturity, setUpcomingMaturity] = useState([]);

  const loadTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await reportService.getLoanRegister({ status: 'ACTIVE' });
      const items = res?.items || [];
      const today = new Date().toISOString().split('T')[0];

      // Next 15 days
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 15);
      const futureDateStr = futureDate.toISOString().split('T')[0];

      const overdue = items.filter((l) => l.is_overdue);
      const upcoming = items.filter((l) => l.maturity_date && l.maturity_date >= today && l.maturity_date <= futureDateStr);

      setOverdueLoans(overdue);
      setUpcomingMaturity(upcoming);
    } catch (err) {
      setError(err.message || 'Failed to load task reminders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title">{t('tasks_title')}</h2>
          <p className="page-subtitle">{t('tasks_subtitle')}</p>
        </div>
        <button className="btn btn-secondary" onClick={loadTasks} disabled={loading}>
          {loading ? t('refreshing') : t('refresh_data')}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      {/* Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div className="metric-card danger">
          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--danger)' }}>⚠️ {t('overdue_loans_count')}</span>
            <div className="metric-icon-bubble">🚨</div>
          </div>
          <div className="metric-value" style={{ color: overdueLoans.length > 0 ? 'var(--danger)' : 'var(--text-dark)' }}>
            {loading ? '...' : overdueLoans.length}
          </div>
          <div className="metric-subtext">
            {overdueLoans.length > 0 ? t('loans_overdue_alert') : 'All loans currently within maturity'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">📅 {t('maturity_date')} (15 Days)</span>
            <div className="metric-icon-bubble">⏳</div>
          </div>
          <div className="metric-value" style={{ color: upcomingMaturity.length > 0 ? 'var(--gold-accent)' : 'var(--text-dark)' }}>
            {loading ? '...' : upcomingMaturity.length}
          </div>
          <div className="metric-subtext">
            Loans maturing in the next 15 days
          </div>
        </div>
      </div>

      {/* Overdue Follow-up List */}
      <div className="table-card" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.15rem 1.35rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
          <h3 className="card-title" style={{ margin: 0, fontSize: '1.05rem', color: overdueLoans.length > 0 ? 'var(--danger)' : 'var(--text-dark)' }}>
            <span>⚠️</span> {t('overdue_loans_count')} ({overdueLoans.length})
          </h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/reports')}>
            {t('reports')} →
          </button>
        </div>

        {overdueLoans.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon-bubble" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
              🛡️
            </div>
            <h4 className="empty-state-title" style={{ color: 'var(--success)' }}>
              All Accounts In Good Standing
            </h4>
            <p className="empty-state-desc">
              No overdue loans currently pending. All active borrower pledges are within their agreed terms.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('loan_number')}</th>
                  <th>{t('customer')}</th>
                  <th>{t('maturity_date')}</th>
                  <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                  <th style={{ textAlign: 'center', width: '160px' }}>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {overdueLoans.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <span style={{ fontWeight: 800, color: 'var(--primary-color)', fontFamily: 'var(--font-mono)' }}>
                        {l.loan_number}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{l.customer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.customer_phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-danger">
                        {l.maturity_date}
                      </span>
                    </td>
                    <td className="num-col" style={{ fontWeight: 800, color: 'var(--danger)' }}>
                      {formatRupees(l.remaining_principal_paise)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate('/payments')}
                      >
                        💳 {t('action_record_payment')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upcoming Maturities */}
      <div className="table-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.15rem 1.35rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
          <h3 className="card-title" style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-dark)' }}>
            <span>📅</span> {t('maturity_date')} ({upcomingMaturity.length})
          </h3>
        </div>

        {upcomingMaturity.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon-bubble" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
              ⏳
            </div>
            <h4 className="empty-state-title">
              No Loans Maturing in the Next 15 Days
            </h4>
            <p className="empty-state-desc">
              All active pledge maturity dates are beyond the 15-day alert window. Automated reminders will appear here when loans approach maturity.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('loan_number')}</th>
                  <th>{t('customer')}</th>
                  <th>{t('maturity_date')}</th>
                  <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                  <th style={{ textAlign: 'center', width: '160px' }}>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {upcomingMaturity.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <span style={{ fontWeight: 800, color: 'var(--primary-color)', fontFamily: 'var(--font-mono)' }}>
                        {l.loan_number}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{l.customer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.customer_phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-warning">
                        {l.maturity_date}
                      </span>
                    </td>
                    <td className="num-col" style={{ fontWeight: 700 }}>
                      {formatRupees(l.principal_amount_paise)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate('/payments')}
                      >
                        {t('action_record_payment')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
