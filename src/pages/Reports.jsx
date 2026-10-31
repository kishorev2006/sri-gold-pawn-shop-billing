import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import { useLanguage } from '../context/LanguageContext';

export function Reports() {
  const { t } = useLanguage();
  const [reportType, setReportType] = useState('LOANS'); // 'LOANS', 'OVERDUE', 'COLLECTIONS'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'ACTIVE', 'CLOSED'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [interestType, setInterestType] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      if (reportType === 'COLLECTIONS') {
        const res = await reportService.getCollectionReport({
          start_date: startDate,
          end_date: endDate,
          search: searchTerm
        });
        setReportData(res);
      } else {
        const status = reportType === 'OVERDUE' ? 'OVERDUE' : statusFilter;
        const res = await reportService.getLoanRegister({
          status,
          start_date: startDate,
          end_date: endDate,
          interest_type: interestType,
          search: searchTerm
        });
        setReportData(res);
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
      setError(err.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, statusFilter, startDate, endDate, interestType, searchTerm]);

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatGrams = (mg) => {
    if (!mg && mg !== 0) return '0.000 g';
    return (mg / 1000).toFixed(3) + ' g';
  };

  const handleExportCSV = () => {
    if (!reportData || !reportData.items || reportData.items.length === 0) {
      alert('No data available to export');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';

    const sanitizeCsvCell = (val) => {
      if (val === null || val === undefined) return '""';
      let str = String(val);
      // Neutralize spreadsheet formula injection characters (=, +, -, @, \t, \r)
      if (/^[=+\-@\t\r]/.test(str)) {
        str = "'" + str;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    if (reportType === 'COLLECTIONS') {
      csvContent += 'Receipt Number,Date,Loan Number,Customer Name,Phone,Mode,Principal (INR),Interest (INR),Penalty (INR),Total Amount (INR)\n';
      reportData.items.forEach((r) => {
        const row = [
          sanitizeCsvCell(r.receipt_number),
          sanitizeCsvCell(r.payment_date),
          sanitizeCsvCell(r.loan_number),
          sanitizeCsvCell(r.customer_name),
          sanitizeCsvCell(r.customer_phone),
          sanitizeCsvCell(r.payment_mode),
          (r.principal_component_paise / 100).toFixed(2),
          (r.interest_component_paise / 100).toFixed(2),
          (r.penalty_component_paise / 100).toFixed(2),
          (r.total_amount_paise / 100).toFixed(2)
        ];
        csvContent += row.join(',') + '\n';
      });
    } else {
      csvContent += 'Loan Number,Pledge Date,Maturity Date,Customer Name,Phone,Net Gold Wt (g),Interest Type,Rate (%),Principal (INR),Paid Principal (INR),Remaining Principal (INR),Status\n';
      reportData.items.forEach((r) => {
        const row = [
          sanitizeCsvCell(r.loan_number),
          sanitizeCsvCell(r.pledge_date || ''),
          sanitizeCsvCell(r.maturity_date || ''),
          sanitizeCsvCell(r.customer_name),
          sanitizeCsvCell(r.customer_phone),
          (r.total_net_weight_mg / 1000).toFixed(3),
          sanitizeCsvCell(r.interest_type),
          r.monthly_interest_rate_pct,
          (r.principal_amount_paise / 100).toFixed(2),
          (r.total_paid_principal_paise / 100).toFixed(2),
          (r.remaining_principal_paise / 100).toFixed(2),
          sanitizeCsvCell(r.status)
        ];
        csvContent += row.join(',') + '\n';
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportType.toLowerCase()}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="page-title">{t('reports_title')}</h2>
          <p className="page-subtitle">{t('reports_subtitle')}</p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleExportCSV}
          disabled={!reportData || !reportData.items || reportData.items.length === 0}
        >
          {t('export_csv_btn')}
        </button>
      </div>

      {/* Report Type Navigation Tabs */}
      <div className="filter-tab-bar" style={{ marginBottom: '1.5rem' }}>
        <button
          type="button"
          className={`filter-tab-btn ${reportType === 'LOANS' ? 'active' : ''}`}
          onClick={() => { setReportType('LOANS'); setStatusFilter('ALL'); }}
        >
          📄 {t('report_loan_register')}
        </button>
        <button
          type="button"
          className={`filter-tab-btn ${reportType === 'OVERDUE' ? 'active' : ''}`}
          onClick={() => { setReportType('OVERDUE'); }}
          style={reportType === 'OVERDUE' ? { color: '#dc2626' } : {}}
        >
          ⚠️ {t('overdue_loans_count')}
        </button>
        <button
          type="button"
          className={`filter-tab-btn ${reportType === 'COLLECTIONS' ? 'active' : ''}`}
          onClick={() => setReportType('COLLECTIONS')}
        >
          💰 {t('report_collection')}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group">
            <label className="form-label">Search</label>
            <input
              type="text"
              className="form-control"
              placeholder="Loan / Customer / Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {reportType === 'LOANS' && (
            <div className="form-group">
              <label className="form-label">Loan Status</label>
              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Loans</option>
                <option value="CLOSED">Closed / Settled</option>
              </select>
            </div>
          )}

          {reportType !== 'COLLECTIONS' && (
            <div className="form-group">
              <label className="form-label">Interest Type</label>
              <select
                className="form-control"
                value={interestType}
                onChange={(e) => setInterestType(e.target.value)}
              >
                <option value="ALL">All Types</option>
                <option value="MONTHLY">Monthly</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">From Date</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">To Date</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Report Summary Metric Cards */}
      {reportData?.totals && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div className="metric-card">
            <span className="metric-label">Total Records</span>
            <div className="metric-value">{reportData.totals.count}</div>
          </div>

          {reportType === 'COLLECTIONS' ? (
            <>
              <div className="metric-card success">
                <span className="metric-label">Total Received</span>
                <div className="metric-value" style={{ color: '#059669', fontSize: '1.6rem' }}>
                  {formatRupees(reportData.totals.sumTotalPaise)}
                </div>
              </div>
              <div className="metric-card">
                <span className="metric-label">Principal Recovered</span>
                <div className="metric-value" style={{ fontSize: '1.6rem' }}>
                  {formatRupees(reportData.totals.sumPrincipalPaise)}
                </div>
              </div>
              <div className="metric-card info">
                <span className="metric-label">Interest Earned</span>
                <div className="metric-value" style={{ color: '#2563eb', fontSize: '1.6rem' }}>
                  {formatRupees(reportData.totals.sumInterestPaise)}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="metric-card">
                <span className="metric-label">Total Principal</span>
                <div className="metric-value" style={{ fontSize: '1.6rem' }}>
                  {formatRupees(reportData.totals.sumPrincipalPaise)}
                </div>
              </div>
              <div className="metric-card danger">
                <span className="metric-label">Outstanding Principal</span>
                <div className="metric-value" style={{ color: '#dc2626', fontSize: '1.6rem' }}>
                  {formatRupees(reportData.totals.sumOutstandingPrincipalPaise)}
                </div>
              </div>
              <div className="metric-card">
                <span className="metric-label">Total Net Gold</span>
                <div className="metric-value" style={{ color: '#92400e', fontSize: '1.6rem' }}>
                  {formatGrams(reportData.totals.sumNetWeightMg)}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Main Table Display */}
      <div className="table-card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Generating report register...
          </div>
        ) : !reportData || reportData.items.length === 0 ? (
          <div style={{ padding: '3.5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-dark)' }}>No Records Match Filter Criteria</h3>
            <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Try expanding your date range or clearing search filters.</p>
          </div>
        ) : reportType === 'COLLECTIONS' ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Date</th>
                  <th>Loan #</th>
                  <th>Customer</th>
                  <th>Mode</th>
                  <th style={{ textAlign: 'right' }}>Principal</th>
                  <th style={{ textAlign: 'right' }}>Interest</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {reportData.items.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'monospace' }}>{r.receipt_number}</td>
                    <td>{r.payment_date}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-color)', fontFamily: 'monospace' }}>{r.loan_number}</td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{r.customer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.customer_phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-secondary">{r.payment_mode}</span>
                    </td>
                    <td className="num-col" style={{ textAlign: 'right' }}>{formatRupees(r.principal_component_paise)}</td>
                    <td className="num-col" style={{ textAlign: 'right' }}>{formatRupees(r.interest_component_paise)}</td>
                    <td className="num-col" style={{ textAlign: 'right', fontWeight: 800, color: '#059669' }}>{formatRupees(r.total_amount_paise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Loan #</th>
                  <th>Pledge Date</th>
                  <th>Maturity Date</th>
                  <th>Customer</th>
                  <th style={{ textAlign: 'right' }}>Net Gold Wt</th>
                  <th style={{ textAlign: 'right' }}>Principal</th>
                  <th style={{ textAlign: 'right' }}>Remaining</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {reportData.items.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 800, color: 'var(--primary-color)', fontFamily: 'monospace' }}>{r.loan_number}</td>
                    <td>{r.pledge_date || '-'}</td>
                    <td>
                      <span style={{ color: r.is_overdue ? '#dc2626' : 'inherit', fontWeight: r.is_overdue ? 800 : 500 }}>
                        {r.maturity_date || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{r.customer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.customer_phone}</div>
                    </td>
                    <td className="num-col" style={{ textAlign: 'right', fontWeight: 700, color: '#92400e' }}>
                      {formatGrams(r.total_net_weight_mg)}
                    </td>
                    <td className="num-col" style={{ textAlign: 'right' }}>
                      {formatRupees(r.principal_amount_paise)}
                    </td>
                    <td className="num-col" style={{ textAlign: 'right', fontWeight: 800, color: r.is_overdue ? '#dc2626' : 'inherit' }}>
                      {formatRupees(r.remaining_principal_paise)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {r.is_overdue ? (
                        <span className="badge badge-danger">
                          OVERDUE
                        </span>
                      ) : (
                        <span className={`badge ${r.status === 'ACTIVE' ? 'badge-primary' : 'badge-success'}`}>
                          {r.status}
                        </span>
                      )}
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
