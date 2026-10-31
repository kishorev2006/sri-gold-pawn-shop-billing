import React, { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLanguage } from '../context/LanguageContext';

/**
 * Converts Indian Rupee number into standard Indian financial words (Lakhs, Thousands, Hundreds).
 */
function numberToIndianWords(amount) {
  if (!amount || isNaN(amount) || amount === 0) return 'Zero Rupees Only';
  const num = Math.floor(amount);
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty ', 'Thirty ', 'Forty ', 'Fifty ', 'Sixty ', 'Seventy ', 'Eighty ', 'Ninety '];
  
  const n = ('000000000' + num).slice(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  
  let str = '';
  str += Number(n[1]) !== 0 ? (a[Number(n[1])] || b[Number(n[1][0])] + a[Number(n[1][1])]) + 'Crore ' : '';
  str += Number(n[2]) !== 0 ? (a[Number(n[2])] || b[Number(n[2][0])] + a[Number(n[2][1])]) + 'Lakh ' : '';
  str += Number(n[3]) !== 0 ? (a[Number(n[3])] || b[Number(n[3][0])] + a[Number(n[3][1])]) + 'Thousand ' : '';
  str += Number(n[4]) !== 0 ? (a[Number(n[4])] || b[Number(n[4][0])] + a[Number(n[4][1])]) + 'Hundred ' : '';
  str += Number(n[5]) !== 0 ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[Number(n[5][0])] + a[Number(n[5][1])]) : '';
  
  return str.trim() + ' Rupees Only';
}

/**
 * InvoiceModal
 * Ultra-professional, statutory Indian Pawn Broker Pledge Invoice & Official Payment Receipt
 * Compliant with Tamil Nadu Pawn Brokers Act, 1943 standards.
 * Features:
 *  - 1-click Direct System Printing (window.print)
 *  - 1-click High-Resolution PDF Download (html2canvas + jsPDF)
 *  - Full bilingual support (English / Tamil)
 *  - Clean single icons without duplicates
 */
export function InvoiceModal({ isOpen, onClose, type = 'LOAN', data = null, shopSettings = null }) {
  const { t, language } = useLanguage();
  const invoiceRef = useRef(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [successToast, setSuccessToast] = useState(null);

  if (!isOpen || !data) return null;

  const isLoan = type === 'LOAN';
  const shopNameEn = shopSettings?.shop_name || 'SRI GOLD PAWN BROKERS';
  const shopNameTa = 'ஸ்ரீ கோல்ட் அடகு கடை';
  const shopAddress = shopSettings?.shop_address || '123, Bazaar Street, Tirunelveli - 627001';
  const shopPhone = shopSettings?.shop_phone || '+91 98765 43210';
  const shopLicense = shopSettings?.shop_license_no || 'TN/TNV/PB-4589/2022';
  const shopGstin = shopSettings?.shop_gstin || '33ABCDE1234F1Z5';

  const formatRupees = (paise) => {
    if (!paise && paise !== 0) return '₹0.00';
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getAmountInWords = () => {
    const totalPaise = isLoan ? (data.principal_amount_paise || 0) : (data.total_amount_paise || 0);
    const rupees = totalPaise / 100;
    return numberToIndianWords(rupees);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleGeneratePdf = async () => {
    if (!invoiceRef.current) return;
    try {
      setGeneratingPdf(true);
      setSuccessToast(null);

      // Render the invoice DOM to canvas at high resolution (scale: 2)
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const printableWidth = pageWidth - (margin * 2);
      const printableHeight = (canvas.height * printableWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', margin, margin, printableWidth, Math.min(printableHeight, pageHeight - (margin * 2)));

      const fileName = isLoan
        ? `SriGold_PawnTicket_${data.loan_number || 'Loan'}_${language}.pdf`
        : `SriGold_Receipt_${data.receipt_number || 'Receipt'}_${language}.pdf`;

      pdf.save(fileName);
      setSuccessToast(t('pdf_saved_success'));
      setTimeout(() => setSuccessToast(null), 3500);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('Failed to generate PDF: ' + err.message);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '820px', maxHeight: '94vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Modal Window Top Header */}
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>{isLoan ? '📜' : '🧾'}</span>
            <span>
              {isLoan
                ? `${t('invoice_pawn_ticket')} - ${data.loan_number}`
                : `${t('invoice_payment_receipt')} - ${data.receipt_number}`}
            </span>
          </h3>
          <button className="close-btn" onClick={onClose} title={t('close')}>&times;</button>
        </div>

        {/* Modal Body / Paper Sheet Preview */}
        <div className="modal-body" style={{ overflowY: 'auto', padding: '0', backgroundColor: '#e2e8f0' }}>
          {successToast && (
            <div className="alert alert-success" style={{ margin: '1rem', textAlign: 'center' }}>
              ✓ {successToast}
            </div>
          )}

          <div className="invoice-sheet-container">
            {/* The Actual Archival Invoice Sheet */}
            <div className="invoice-sheet" ref={invoiceRef}>
              
              {/* 1. Formal Top Statutory Bar */}
              <div className="invoice-top-bar">
                <span>LIC NO: {shopLicense}</span>
                <span className="invoice-invocation">॥ ஸ்ரீ லக்ஷ்மி துணை ॥</span>
                <span>GSTIN: {shopGstin}</span>
              </div>

              {/* 2. Prestigious Letterhead Masthead */}
              <div className="invoice-header-banner">
                <div className="invoice-brand-en">{shopNameEn}</div>
                <div className="invoice-brand-ta">{shopNameTa}</div>
                <div className="invoice-subtitle">
                  {language === 'ta' ? 'அங்கீகரிக்கப்பட்ட தங்க நகை அடகு & நிதி நிறுவனம்' : 'Licensed Pawn Brokers & Gold Loan Financiers'}
                </div>
                <div className="invoice-act-subtext">
                  (Under Tamil Nadu Pawn Brokers Act, 1943 & Rules, 1944)
                </div>
                <div className="invoice-meta-info">
                  {shopAddress} &nbsp;|&nbsp; <strong>Ph:</strong> {shopPhone}
                </div>
              </div>

              {/* 3. Official Document Banner Ribbon */}
              <div className="invoice-doc-banner">
                <span className="invoice-doc-badge">
                  {language === 'ta' ? 'அசல் - வாடிக்கையாளர் நகல்' : 'ORIGINAL - CUSTOMER COPY'}
                </span>
                <span className="invoice-doc-title">
                  {isLoan
                    ? (language === 'ta' ? 'தங்க நகை அடகு பற்றுச்சீட்டு (படிவம் A)' : 'PAWN TICKET & PLEDGE MEMORANDUM (FORM A)')
                    : (language === 'ta' ? 'அடகு கடன் வரவு ரசீது' : 'OFFICIAL PAYMENT RECEIPT')}
                </span>
                <span className="invoice-doc-badge">
                  {isLoan ? 'SEC. 7 / RULE 8' : 'OFFICIAL VOUCHER'}
                </span>
              </div>

              {/* 4. Structured Two-Column Information Box */}
              <div className="invoice-grid-box">
                {/* Column 1: Customer (Borrower) Details */}
                <div className="invoice-grid-col">
                  <div className="invoice-col-heading">
                    {language === 'ta' ? 'அடகு வைத்தவர் விவரம் / Borrower Details' : 'Borrower / Customer Details'}
                  </div>
                  <div className="invoice-field-row">
                    <span className="invoice-field-label">{t('customer_name')}:</span>
                    <span className="invoice-field-value" style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                      {data.customer_name}
                    </span>
                  </div>
                  <div className="invoice-field-row">
                    <span className="invoice-field-label">{t('mobile_number')}:</span>
                    <span className="invoice-field-value">
                      +91 {data.customer_phone} {data.customer_code ? `(${data.customer_code})` : ''}
                    </span>
                  </div>
                  {data.customer_address && (
                    <div className="invoice-field-row">
                      <span className="invoice-field-label">{t('address')}:</span>
                      <span className="invoice-field-value" style={{ fontSize: '0.785rem' }}>
                        {data.customer_address}{data.customer_city ? `, ${data.customer_city}` : ''}
                      </span>
                    </div>
                  )}
                  {data.id_proof_type && (
                    <div className="invoice-field-row">
                      <span className="invoice-field-label">{t('id_proof')}:</span>
                      <span className="invoice-field-value">
                        {data.id_proof_type}: {data.id_proof_number || 'Verified'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Column 2: Voucher & Transaction Particulars */}
                <div className="invoice-grid-col">
                  <div className="invoice-col-heading">
                    {language === 'ta' ? 'ரசீது விவரம் / Voucher Particulars' : 'Voucher & Transaction Particulars'}
                  </div>
                  <div className="invoice-field-row">
                    <span className="invoice-field-label">
                      {isLoan ? t('invoice_ticket_no') : t('invoice_receipt_no')}:
                    </span>
                    <span className="invoice-field-value" style={{ color: '#b45309', fontWeight: 800, fontSize: '0.95rem' }}>
                      {isLoan ? data.loan_number : data.receipt_number}
                    </span>
                  </div>
                  <div className="invoice-field-row">
                    <span className="invoice-field-label">{t('date')}:</span>
                    <span className="invoice-field-value">
                      {isLoan ? (data.pledge_date || data.created_at?.split(' ')[0] || new Date().toISOString().split('T')[0]) : data.payment_date}
                    </span>
                  </div>
                  {!isLoan && (
                    <>
                      <div className="invoice-field-row">
                        <span className="invoice-field-label">{t('invoice_loan_no')}:</span>
                        <span className="invoice-field-value">
                          <strong>{data.loan_number}</strong>
                        </span>
                      </div>
                      <div className="invoice-field-row">
                        <span className="invoice-field-label">{t('payment_mode')}:</span>
                        <span className="invoice-field-value">
                          {data.payment_mode || 'CASH'}
                        </span>
                      </div>
                      {data.reference_txn_id && (
                        <div className="invoice-field-row">
                          <span className="invoice-field-label">Ref Trx ID:</span>
                          <span className="invoice-field-value" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
                            {data.reference_txn_id}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                  {isLoan && (
                    <>
                      <div className="invoice-field-row">
                        <span className="invoice-field-label">{t('maturity_date')}:</span>
                        <span className="invoice-field-value" style={{ color: '#dc2626' }}>
                          {data.maturity_date || data.due_date || '12 Months'}
                        </span>
                      </div>
                      <div className="invoice-field-row">
                        <span className="invoice-field-label">{t('interest_terms')}:</span>
                        <span className="invoice-field-value">
                          {data.monthly_interest_rate_pct}% / {data.interest_type === 'WEEKLY' ? t('duration_weeks') : t('duration_months')}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 5A. Payment Receipt: Financial Accounting Ledger Table */}
              {!isLoan && (
                <>
                  <table className="invoice-ornament-table">
                    <thead>
                      <tr>
                        <th style={{ width: '45px', textAlign: 'center' }}>{t('invoice_sno') || 'S.No'}</th>
                        <th>{language === 'ta' ? 'கணக்கு தலைப்பு / விபரம்' : 'Account Head / Particulars'}</th>
                        <th>{language === 'ta' ? 'விளக்கம்' : 'Description'}</th>
                        <th style={{ textAlign: 'right', width: '150px' }}>{language === 'ta' ? 'தொகை (₹)' : 'Amount (₹)'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ textAlign: 'center' }}>1</td>
                        <td>
                          <strong>{t('invoice_principal_comp')}</strong>
                          <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                            {language === 'ta' ? 'அசல் கடன் கழிவு' : 'Principal Loan Credit'}
                          </div>
                        </td>
                        <td>Against Loan Ref: {data.loan_number}</td>
                        <td className="num-col" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRupees(data.principal_component_paise)}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ textAlign: 'center' }}>2</td>
                        <td>
                          <strong>{t('invoice_interest_comp')}</strong>
                          <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                            {language === 'ta' ? 'செலுத்தப்பட்ட வட்டித் தொகை' : 'Accrued Interest Collection'}
                          </div>
                        </td>
                        <td>Interest as agreed under Act</td>
                        <td className="num-col" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRupees(data.interest_component_paise)}
                        </td>
                      </tr>
                      {data.penalty_component_paise > 0 && (
                        <tr>
                          <td style={{ textAlign: 'center' }}>3</td>
                          <td>
                            <strong>{t('invoice_penalty_comp')}</strong>
                            <div style={{ fontSize: '0.725rem', color: '#dc2626' }}>
                              {language === 'ta' ? 'தாமத அபராதக் கட்டணம்' : 'Overdue Penal Interest'}
                            </div>
                          </td>
                          <td>Delayed period penalty</td>
                          <td className="num-col" style={{ textAlign: 'right', fontWeight: 700, color: '#dc2626' }}>
                            {formatRupees(data.penalty_component_paise)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'right', fontSize: '0.9rem', color: '#15803d' }}>
                          <strong>{t('invoice_total_paid')}:</strong>
                        </td>
                        <td style={{ textAlign: 'right', fontSize: '1.15rem', color: '#15803d', fontFamily: 'monospace', fontWeight: 900 }}>
                          {formatRupees(data.total_amount_paise)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Amount in words strip */}
                  <div className="invoice-words-container">
                    <span className="invoice-words-label">{t('invoice_amount_in_words') || 'Amount in Words'}:</span>
                    <strong>{getAmountInWords()}</strong>
                  </div>

                  {/* Loan Settlement Badge */}
                  {data.is_closed && (
                    <div style={{
                      backgroundColor: '#dcfce7',
                      border: '1.5px solid #86efac',
                      color: '#15803d',
                      padding: '0.65rem 1rem',
                      borderRadius: '4px',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      textAlign: 'center',
                      marginBottom: '1rem',
                      letterSpacing: '0.5px'
                    }}>
                      ✔ {t('invoice_loan_closed_text')}
                    </div>
                  )}
                </>
              )}

              {/* 5B. Loan Pledge Ticket: Ornaments Inventory Table */}
              {isLoan && (
                <>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.45rem', color: '#1e293b', textTransform: 'uppercase' }}>
                    📦 {t('invoice_ornament_details')} ({data.items ? data.items.length : data.total_item_count || 1} {language === 'ta' ? 'இனங்கள்' : 'items'})
                  </div>
                  <table className="invoice-ornament-table">
                    <thead>
                      <tr>
                        <th style={{ width: '35px', textAlign: 'center' }}>#</th>
                        <th>{t('invoice_item_col')}</th>
                        <th style={{ textAlign: 'center', width: '50px' }}>{t('invoice_qty_col')}</th>
                        <th>{t('invoice_gross_col')}</th>
                        <th>{t('invoice_stone_col')}</th>
                        <th>{t('invoice_net_col')}</th>
                        <th>{t('invoice_purity_col')}</th>
                        <th style={{ textAlign: 'right' }}>{t('invoice_est_val_col')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.items && data.items.length > 0 ? (
                        data.items.map((item, idx) => (
                          <tr key={idx}>
                            <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>
                              {item.ornament_type} {item.description ? `(${item.description})` : ''}
                            </td>
                            <td style={{ textAlign: 'center' }}>{item.item_count || 1}</td>
                            <td>{(item.gross_weight_mg / 1000).toFixed(3)} g</td>
                            <td>{(item.stone_weight_mg / 1000).toFixed(3)} g</td>
                            <td style={{ fontWeight: 800, color: '#92400e' }}>
                              {((item.gross_weight_mg - item.stone_weight_mg) / 1000).toFixed(3)} g
                            </td>
                            <td>{item.purity || '22K'}</td>
                            <td style={{ textAlign: 'right' }}>
                              {item.estimated_value_paise ? formatRupees(item.estimated_value_paise) : '—'}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td style={{ textAlign: 'center' }}>1</td>
                          <td style={{ fontWeight: 600 }}>Gold Ornaments</td>
                          <td style={{ textAlign: 'center' }}>{data.total_item_count || 1}</td>
                          <td>{((data.total_gross_weight_mg || 0) / 1000).toFixed(3)} g</td>
                          <td>0.000 g</td>
                          <td style={{ fontWeight: 800, color: '#92400e' }}>
                            {((data.total_net_weight_mg || 0) / 1000).toFixed(3)} g
                          </td>
                          <td>22K (916)</td>
                          <td style={{ textAlign: 'right' }}>—</td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {/* Weight & Count Summary Bar */}
                  <div className="invoice-totals-bar">
                    <div>
                      {t('total_items_count')}: <strong>{data.total_item_count || data.items?.length || 1}</strong>
                    </div>
                    <div>
                      {t('total_gross_weight')}: <strong>{((data.total_gross_weight_mg || 0) / 1000).toFixed(3)} g</strong>
                    </div>
                    <div style={{ color: '#92400e', fontSize: '0.95rem' }}>
                      {t('total_net_gold_weight')}: <strong>{((data.total_net_weight_mg || 0) / 1000).toFixed(3)} g</strong>
                    </div>
                  </div>

                  {/* Principal Loan Advance Box */}
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    border: '1.5px solid #86efac',
                    borderRadius: '4px',
                    padding: '0.875rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 700, textTransform: 'uppercase' }}>
                        {t('invoice_principal_loan')}
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#15803d', fontFamily: 'monospace' }}>
                        {formatRupees(data.principal_amount_paise)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>{t('invoice_monthly_rate')}</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#166534' }}>
                        {data.monthly_interest_rate_pct}% / {data.interest_type === 'WEEKLY' ? t('duration_weeks') : t('duration_months')}
                      </div>
                    </div>
                  </div>

                  {/* Amount in words strip */}
                  <div className="invoice-words-container">
                    <span className="invoice-words-label">{t('invoice_amount_in_words') || 'Amount in Words'}:</span>
                    <strong>{getAmountInWords()}</strong>
                  </div>
                </>
              )}

              {/* 6. Statutory Declaration / Legal Terms & Conditions */}
              <div className="invoice-terms-box">
                <div style={{ fontWeight: 800, marginBottom: '0.25rem', color: '#1e293b', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                  ⚖️ {t('invoice_terms_title')}
                </div>
                <div>{t('invoice_terms_p1')}</div>
                <div>{t('invoice_terms_p2')}</div>
                <div>{t('invoice_terms_p3')}</div>
              </div>

              {/* 7. Official Signatures & Verification Seal */}
              <div className="invoice-signatures">
                <div className="sig-block">
                  <div className="sig-line">
                    {t('invoice_customer_sign')}
                  </div>
                </div>

                <div className="sig-block">
                  <div className="invoice-official-seal">
                    <span>★ SRI GOLD ★</span>
                    <span style={{ fontSize: '0.5rem', color: '#1e293b' }}>PAWN BROKERS</span>
                    <span style={{ fontSize: '0.5rem', fontWeight: 900 }}>TIRUNELVELI</span>
                    <span style={{ fontSize: '0.45rem' }}>VERIFIED</span>
                  </div>
                </div>

                <div className="sig-block">
                  <div className="sig-line">
                    {t('invoice_authorized_sign')}
                  </div>
                </div>
              </div>

              {/* 8. Footnote */}
              <div className="invoice-footnote">
                {t('invoice_computer_generated')} | System Document Ref: SG-PB-{data.loan_number || data.receipt_number}
              </div>

            </div>
          </div>
        </div>

        {/* Modal Footer with the Two Mandatory Options (Direct Print & Save PDF) */}
        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            {language === 'ta' ? 'அச்சு அல்லது PDF கோப்பாக சேமிக்கவும்' : 'Choose to print receipt or save as PDF document'}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={generatingPdf}
            >
              {t('close')}
            </button>

            {/* Option 1: Direct Printing (Single Emoji) */}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handlePrint}
              disabled={generatingPdf}
              style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <span>🖨️</span> {isLoan ? t('print_invoice') : t('print_receipt')}
            </button>

            {/* Option 2: Generate PDF (Single Emoji) */}
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGeneratePdf}
              disabled={generatingPdf}
              style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              {generatingPdf ? (
                <>
                  <span>⏳</span> {t('generating_pdf')}
                </>
              ) : (
                <>
                  <span>📄</span> {t('download_pdf')}
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
