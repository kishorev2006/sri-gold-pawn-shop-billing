import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { databaseService } from '../services/databaseService';
import { useLanguage } from '../context/LanguageContext';

export function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [dbStatus, setDbStatus] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, db] = await Promise.all([
        reportService.getDashboardMetrics(),
        databaseService.getStatus()
      ]);
      setMetrics(m);
      setDbStatus(db.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title">{t('dashboard_title')}</h2>
          <p className="page-subtitle">{t('dashboard_subtitle')}</p>
        </div>
        <button className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? t('refreshing') : t('refresh_data')}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {/* Top Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        {/* Active Loans */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">{t('active_loans_count')}</span>
            <div className="metric-icon-bubble">📜</div>
          </div>
          <div className="metric-value">
            {loading ? '...' : (metrics?.totalActiveLoans ?? 0).toLocaleString()}
          </div>
          <div className="metric-subtext">
            {metrics?.totalClosedLoans ?? 0} {t('status_closed')}
          </div>
        </div>

        {/* Overdue Loans */}
        <div className="metric-card danger">
          <div className="metric-header">
            <span className="metric-label" style={{ color: '#dc2626' }}>{t('overdue_loans_count')}</span>
            <div className="metric-icon-bubble">⚠️</div>
          </div>
          <div className="metric-value" style={{ color: '#dc2626' }}>
            {loading ? '...' : (metrics?.totalOverdueLoans ?? 0).toLocaleString()}
          </div>
          <div className="metric-subtext" style={{ color: '#ef4444' }}>
            {t('loans_overdue_alert')}
          </div>
        </div>

        {/* Outstanding Principal */}
        <div className="metric-card success">
          <div className="metric-header">
            <span className="metric-label">{t('outstanding_principal')}</span>
            <div className="metric-icon-bubble">🪙</div>
          </div>
          <div className="metric-value" style={{ color: '#059669', fontSize: '1.75rem' }}>
            {loading ? '...' : formatRupees(metrics?.totalPrincipalOutstandingPaise ?? 0)}
          </div>
          <div className="metric-subtext">
            {t('outstanding_principal_subtext')}
          </div>
        </div>

        {/* Today's Collections */}
        <div className="metric-card info">
          <div className="metric-header">
            <span className="metric-label">{t('today_collections')}</span>
            <div className="metric-icon-bubble">💳</div>
          </div>
          <div className="metric-value" style={{ color: '#2563eb', fontSize: '1.75rem' }}>
            {loading ? '...' : formatRupees(metrics?.todayCollections?.totalPaise ?? 0)}
          </div>
          <div className="metric-subtext">
            {metrics?.todayCollections?.count ?? 0} {t('today_payment_receipts')}
          </div>
        </div>

        {/* Total Customers */}
        <div className="metric-card purple">
          <div className="metric-header">
            <span className="metric-label">{t('customers')}</span>
            <div className="metric-icon-bubble">👥</div>
          </div>
          <div className="metric-value" style={{ color: '#7c3aed' }}>
            {loading ? '...' : (metrics?.totalCustomers ?? 0).toLocaleString()}
          </div>
          <div className="metric-subtext">
            {t('customer_directory')}
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="quick-action-card">
        <div style={{ fontWeight: 800, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.85rem', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>⚡</span>
          <span>{t('quick_actions')}</span>
        </div>
        <div className="quick-action-btn-row">
          <button className="btn btn-primary" onClick={() => navigate('/loans')}>
            {t('action_new_loan')}
          </button>
          <button className="btn btn-success" onClick={() => navigate('/payments', { state: { openQuickReceipt: true } })}>
            {t('action_immediate_receipt')}
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/payments')}>
            {t('action_record_payment')}
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/customers')}>
            {t('action_register_customer')}
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/reports')}>
            {t('action_view_reports')}
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/tasks')} style={{ borderColor: '#ef4444', color: '#dc2626' }}>
            <span>⚠️</span> {t('tasks')}
          </button>
        </div>
      </div>

      {/* Recent Loans & Recent Payments Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '1.75rem', marginBottom: '1.75rem' }}>
        {/* Recent Loans */}
        <div className="table-card">
          <div className="table-card-header">
            <h3 className="card-title" style={{ margin: 0, fontSize: '1.05rem' }}>
              <span>📜</span> {t('recent_gold_pledges')}
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/loans')}>
              {t('view')} →
            </button>
          </div>

          {metrics?.recentLoans?.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t('no_recent_loans')}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('loan_number')}</th>
                    <th>{t('customer')}</th>
                    <th style={{ textAlign: 'right' }}>{t('principal_amount')}</th>
                    <th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics?.recentLoans?.map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontWeight: 800, color: 'var(--primary-color)' }}>{l.loan_number}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{l.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.customer_phone}</div>
                      </td>
                      <td className="num-col" style={{ fontWeight: 700 }}>
                        {formatRupees(l.principal_amount_paise)}
                      </td>
                      <td>
                        <span className={`badge ${l.status === 'ACTIVE' ? 'badge-primary' : 'badge-success'}`}>
                          {l.status === 'ACTIVE' ? t('status_active') : t('status_closed')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Collections */}
        <div className="table-card">
          <div className="table-card-header">
            <h3 className="card-title" style={{ margin: 0, fontSize: '1.05rem' }}>
              <span>🧾</span> {t('today_payment_receipts')}
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/payments')}>
              {t('view')} →
            </button>
          </div>

          {metrics?.recentPayments?.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t('no_collections_today')}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('receipt_number')}</th>
                    <th>{t('loan_number')}</th>
                    <th style={{ textAlign: 'right' }}>{t('total_received')}</th>
                    <th>{t('payment_mode')}</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics?.recentPayments?.map((p) => (
                    <tr key={`${p.is_quick_receipt ? 'q' : 'p'}-${p.id}`}>
                      <td style={{ fontWeight: 800, color: '#059669' }}>
                        {p.receipt_number}
                        {Boolean(p.is_quick_receipt) && (
                          <span className="badge" style={{
                            marginLeft: '0.4rem',
                            fontSize: '0.65rem',
                            backgroundColor: '#fef3c7',
                            color: '#92400e',
                            border: '1px solid #fde68a'
                          }}>
                            {t('quick_badge')}
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {p.loan_number === 'MANUAL' && p.is_quick_receipt ? t('invoice_manual_ref') : p.loan_number}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.customer_name}</div>
                      </td>
                      <td className="num-col" style={{ fontWeight: 700, color: '#059669' }}>
                        {formatRupees(p.total_amount_paise)}
                      </td>
                      <td>
                        <span className="badge badge-secondary">{p.payment_mode}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* System Health Card */}
      <div className="card">
        <h3 className="card-title">{t('settings')} & {t('offline_desktop')}</h3>
        <div className="info-grid">
          <div className="info-box">
            <div className="info-label">{t('status')}</div>
            <div className="info-value" style={{ color: dbStatus?.connected ? 'var(--success)' : 'var(--danger)' }}>
              {dbStatus?.connected ? `● ${t('sqlite_connected')} (WAL Mode)` : `○ ${t('db_offline')}`}
            </div>
          </div>
          <div className="info-box">
            <div className="info-label">{t('language')}</div>
            <div className="info-value" style={{ fontWeight: 700, color: 'var(--primary-color)' }}>
              {t('toggle_language')}
            </div>
          </div>
          <div className="info-box" style={{ gridColumn: 'span 2' }}>
            <div className="info-label">{t('shop_address_label')}</div>
            <div className="info-value" style={{ fontSize: '0.85rem' }}>
              {dbStatus?.path || 'sri_gold_pawn_shop.sqlite'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
