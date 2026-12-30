import { forwardRef } from 'react'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-ZA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

const formatQty = (qty) => {
  const n = Number(qty || 0)
  return Number.isInteger(n) ? n.toString() : n.toFixed(3).replace(/\.?0+$/, '')
}

const MAX_ITEMS = 15

const QuotationPDF = forwardRef(({ quotation, items, customer }, ref) => {
  const displayItems = (items || []).slice(0, MAX_ITEMS)
  const remaining = (items || []).length - displayItems.length

  return (
    <div ref={ref} style={{
      width: '210mm', height: '297mm',
      padding: '10mm 12mm 12mm 12mm',
      background: '#ffffff',
      fontFamily: 'Inter, Arial, sans-serif',
      color: '#1e293b',
      position: 'relative', boxSizing: 'border-box', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
        background: 'linear-gradient(90deg, #093047 0%, #0D5F89 50%, #0a8cc5 100%)',
      }}></div>

      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        marginBottom: '10px', borderBottom: '1.5px solid #0D5F89',
        paddingBottom: '10px', paddingTop: '4px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '75px', height: '75px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden', backgroundColor: '#ffffff', flexShrink: 0,
          }}>
            <img src="/logo.png" alt="Logo" style={{
              width: '70px', height: '70px', objectFit: 'contain',
            }} onError={(e) => {
              e.target.style.display = 'none'
              e.target.parentElement.innerHTML = '<span style="color:#1e293b;font-weight:bold;font-size:22px">NG</span>'
            }} />
          </div>
          <div>
            <h1 style={{ fontSize: '17px', fontWeight: 'bold', color: '#1e293b', margin: '0' }}>
              NDANDULENI GROUP
            </h1>
            <p style={{ fontSize: '9px', color: '#64748b', margin: '2px 0', fontStyle: 'italic' }}>
              Innovation Without End
            </p>
            <p style={{ fontSize: '8px', color: '#64748b', margin: '0', lineHeight: '1.3' }}>
              2220 Manthata Str, Ivory Park<br />
              Tel: 070 419 9457 | accounts@ndandulenigroup.co.za
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b', margin: '0', letterSpacing: '2px' }}>
            QUOTATION
          </h2>
          <div style={{
            marginTop: '4px', padding: '4px 12px',
            background: 'linear-gradient(135deg, #093047 0%, #0D5F89 100%)',
            borderRadius: '4px', display: 'inline-block',
          }}>
            <p style={{ fontSize: '13px', color: '#ffffff', margin: '0', fontWeight: 'bold' }}>
              {quotation?.quotation_number || 'QUO-0000'}
            </p>
          </div>
          <div style={{ marginTop: '6px', fontSize: '8px', color: '#64748b' }}>
            <p style={{ margin: '1px 0' }}>Issue Date: {formatDate(quotation?.issue_date)}</p>
            {quotation?.validity_date && (
              <p style={{ margin: '1px 0' }}>Valid Until: {formatDate(quotation.validity_date)}</p>
            )}
            {quotation?.status && (
              <p style={{ margin: '1px 0', fontWeight: 'bold', color: '#0D5F89', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {quotation.status.replace(/_/g, ' ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Client + Validity */}
      <div style={{ marginBottom: '10px', display: 'flex', gap: '25px' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: '9px', fontWeight: 'bold', color: '#093047',
            textTransform: 'uppercase', marginBottom: '3px',
            borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
          }}>
            Quotation For:
          </h3>
          <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b', margin: '0' }}>
            {customer?.company_name || quotation?.customer_name || 'Client Name'}
          </p>
          {customer?.contact_person && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>
              Attn: {customer.contact_person}
            </p>
          )}
          {customer?.email && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>{customer.email}</p>
          )}
          {customer?.phone && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>{customer.phone}</p>
          )}
          {customer?.billing_address && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0', lineHeight: '1.3', whiteSpace: 'pre-line' }}>
              {customer.billing_address}
            </p>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: '9px', fontWeight: 'bold', color: '#093047',
            textTransform: 'uppercase', marginBottom: '3px',
            borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
          }}>
            Quotation Details:
          </h3>
          <p style={{ fontSize: '9px', color: '#1e293b', margin: '0', lineHeight: '1.5' }}>
            <strong>Quotation No:</strong> {quotation?.quotation_number}<br />
            <strong>Issue Date:</strong> {formatDate(quotation?.issue_date)}<br />
            {quotation?.validity_date && (
              <><strong>Valid Until:</strong> {formatDate(quotation.validity_date)}<br /></>
            )}
            {quotation?.payment_terms_days && (
              <><strong>Payment Terms:</strong> {quotation.payment_terms_days} days<br /></>
            )}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
        <thead>
          <tr style={{ background: 'linear-gradient(90deg, #093047 0%, #0D5F89 100%)', color: 'white' }}>
            <th style={{ padding: '5px 8px', textAlign: 'left', fontSize: '9px', fontWeight: 'bold', borderRadius: '4px 0 0 0' }}>#</th>
            <th style={{ padding: '5px 8px', textAlign: 'left', fontSize: '9px', fontWeight: 'bold' }}>Description</th>
            <th style={{ padding: '5px 8px', textAlign: 'center', fontSize: '9px', fontWeight: 'bold' }}>Qty</th>
            <th style={{ padding: '5px 8px', textAlign: 'right', fontSize: '9px', fontWeight: 'bold' }}>Unit Price</th>
            <th style={{ padding: '5px 8px', textAlign: 'center', fontSize: '9px', fontWeight: 'bold' }}>Disc %</th>
            <th style={{ padding: '5px 8px', textAlign: 'right', fontSize: '9px', fontWeight: 'bold', borderRadius: '0 4px 0 0' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {displayItems.length > 0 ? displayItems.map((item, index) => (
            <tr key={item.id || index} style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#64748b' }}>{index + 1}</td>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#1e293b', fontWeight: '500' }}>
                {item.description || '—'}
                {item.sd_products?.sku && (
                  <span style={{ display: 'block', fontSize: '7px', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {item.sd_products.sku}
                  </span>
                )}
              </td>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#1e293b', textAlign: 'center' }}>
                {formatQty(item.quantity)}
              </td>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#1e293b', textAlign: 'right' }}>
                {formatCurrency(item.unit_price)}
              </td>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#64748b', textAlign: 'center' }}>
                {item.discount_percent ? `${item.discount_percent}%` : '—'}
              </td>
              <td style={{ padding: '4px 8px', fontSize: '9px', color: '#1e293b', textAlign: 'right', fontWeight: '600' }}>
                {formatCurrency(item.line_total)}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="6" style={{ padding: '10px 8px', fontSize: '9px', color: '#94a3b8', textAlign: 'center', fontStyle: 'italic' }}>
                No items
              </td>
            </tr>
          )}
          {remaining > 0 && (
            <tr>
              <td colSpan="6" style={{ padding: '4px 8px', fontSize: '8px', color: '#64748b', textAlign: 'center', fontStyle: 'italic' }}>
                + {remaining} additional items on file
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
        <div style={{ width: '240px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
            <span style={{ color: '#64748b' }}>Subtotal:</span>
            <span style={{ color: '#1e293b', fontWeight: '500' }}>{formatCurrency(quotation?.subtotal)}</span>
          </div>
          {quotation?.discount_amount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Discount:</span>
              <span style={{ color: '#0D5F89' }}>-{formatCurrency(quotation.discount_amount)}</span>
            </div>
          )}
          {quotation?.delivery_charge > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Delivery:</span>
              <span style={{ color: '#1e293b' }}>{formatCurrency(quotation.delivery_charge)}</span>
            </div>
          )}
          {quotation?.other_charges > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Other Charges:</span>
              <span style={{ color: '#1e293b' }}>{formatCurrency(quotation.other_charges)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
            <span style={{ color: '#64748b' }}>VAT ({quotation?.vat_rate ?? 15}%):</span>
            <span style={{ color: '#1e293b' }}>{formatCurrency(quotation?.vat_amount)}</span>
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 12px', fontSize: '13px', fontWeight: 'bold',
            background: 'linear-gradient(135deg, #093047 0%, #0D5F89 100%)',
            marginTop: '4px', borderRadius: '6px', color: 'white',
          }}>
            <span>TOTAL:</span>
            <span style={{ fontSize: '15px' }}>{formatCurrency(quotation?.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Terms */}
      {(quotation?.terms || quotation?.notes) && (
        <div style={{ marginTop: '8px' }}>
          {quotation.terms && (
            <>
              <h3 style={{
                fontSize: '9px', fontWeight: 'bold', color: '#093047',
                textTransform: 'uppercase', marginBottom: '4px',
                borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
              }}>
                Terms &amp; Conditions
              </h3>
              <p style={{ fontSize: '8px', color: '#475569', lineHeight: '1.5', margin: '0 0 6px 0', whiteSpace: 'pre-line' }}>
                {quotation.terms}
              </p>
            </>
          )}
          {quotation.notes && (
            <>
              <h3 style={{
                fontSize: '9px', fontWeight: 'bold', color: '#093047',
                textTransform: 'uppercase', marginBottom: '4px',
                borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
              }}>
                Notes
              </h3>
              <p style={{ fontSize: '8px', color: '#475569', lineHeight: '1.5', margin: '0', whiteSpace: 'pre-line' }}>
                {quotation.notes}
              </p>
            </>
          )}
        </div>
      )}

      {/* Signature area */}
      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', gap: '30px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '4px', marginTop: '30px' }}>
            <p style={{ fontSize: '8px', color: '#64748b', margin: 0 }}>Prepared By (Ndanduleni Group)</p>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '4px', marginTop: '30px' }}>
            <p style={{ fontSize: '8px', color: '#64748b', margin: 0 }}>Accepted By (Customer Signature &amp; Date)</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute', bottom: '10mm', left: '12mm', right: '12mm',
        borderTop: '1px solid #e2e8f0', paddingTop: '5px', textAlign: 'center',
      }}>
        <p style={{ fontSize: '7px', color: '#64748b', margin: 0 }}>
          NDANDULENI GROUP · 2220 Manthata Str, Ivory Park · 070 419 9457 · accounts@ndandulenigroup.co.za
        </p>
      </div>
    </div>
  )
})

QuotationPDF.displayName = 'QuotationPDF'
export default QuotationPDF
