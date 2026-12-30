import { forwardRef } from 'react'
import { calcLineTotal, formatZAR, formatDateLong } from '../utils/quotationCalc'

const OrderPDF = forwardRef(({ order, items, customer }, ref) => {
  const statusLabel = (order?.status || 'confirmed')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())

  const subtotal = Number(order?.subtotal) || 0
  const discount = Number(order?.discount_amount) || 0
  const delivery = Number(order?.delivery_charge) || 0
  const other = Number(order?.other_charges) || 0
  const vatRate = Number(order?.vat_rate) || 15
  const vatAmount = Number(order?.vat_amount) || 0
  const total = Number(order?.total_amount) || 0

  return (
    <div
      ref={ref}
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '10mm 12mm 14mm 12mm',
        background: '#ffffff',
        fontFamily: 'Inter, Arial, sans-serif',
        color: '#1e293b',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
        background: 'linear-gradient(90deg, #093047 0%, #0D5F89 50%, #0a8cc5 100%)',
      }} />

      <div style={{
        display: 'flex', justifyContent: 'space-between',
        marginBottom: '10px', borderBottom: '1.5px solid #0D5F89',
        paddingBottom: '10px', paddingTop: '4px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '75px', height: '75px', display: 'flex',
            alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            backgroundColor: '#ffffff', flexShrink: 0,
          }}>
            <img
              src="/logo.png"
              alt="Logo"
              style={{ width: '70px', height: '70px', objectFit: 'contain' }}
              onError={(e) => {
                e.target.style.display = 'none'
                e.target.parentElement.innerHTML = '<span style="color:#1e293b;font-weight:bold;font-size:22px">NG</span>'
              }}
            />
          </div>
          <div>
            <h1 style={{ fontSize: '17px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
              NDANDULENI GROUP
            </h1>
            <p style={{ fontSize: '9px', color: '#64748b', margin: '2px 0', fontStyle: 'italic' }}>
              Innovation Without End
            </p>
            <p style={{ fontSize: '8px', color: '#64748b', margin: 0, lineHeight: '1.3' }}>
              2220 Manthata Str, Ivory Park<br />
              Tel: 070 419 9457 | accounts@ndandulenigroup.co.za
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b', margin: 0, letterSpacing: '2px' }}>
            CUSTOMER ORDER
          </h2>
          <div style={{
            marginTop: '4px', padding: '4px 12px',
            background: 'linear-gradient(135deg, #093047 0%, #0D5F89 100%)',
            borderRadius: '4px', display: 'inline-block',
          }}>
            <p style={{ fontSize: '13px', color: '#ffffff', margin: 0, fontWeight: 'bold' }}>
              {order?.order_number || 'ORD-0001'}
            </p>
          </div>
          <div style={{ marginTop: '6px', fontSize: '8px', color: '#64748b' }}>
            <p style={{ margin: '1px 0' }}>Order Date: {formatDateLong(order?.order_date)}</p>
            {order?.sd_quotations?.quotation_number && (
              <p style={{ margin: '1px 0' }}>
                Ref Quotation: {order.sd_quotations.quotation_number}
              </p>
            )}
            {order?.requested_delivery_date && (
              <p style={{ margin: '1px 0' }}>
                Requested Delivery: {formatDateLong(order.requested_delivery_date)}
              </p>
            )}
            <p style={{ margin: '1px 0', fontWeight: 'bold', color: '#0D5F89', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {statusLabel}
            </p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '10px', display: 'flex', gap: '25px' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: '9px', fontWeight: 'bold', color: '#093047',
            textTransform: 'uppercase', marginBottom: '3px',
            borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
          }}>
            Customer:
          </h3>
          <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
            {customer?.company_name || order?.sd_customers?.company_name || 'Customer'}
          </p>
          {(customer?.contact_person || order?.sd_customers?.contact_person) && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>
              {customer?.contact_person || order?.sd_customers?.contact_person}
            </p>
          )}
          {(customer?.email || order?.sd_customers?.email) && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>
              {customer?.email || order?.sd_customers?.email}
            </p>
          )}
          {(customer?.phone || order?.sd_customers?.phone) && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0' }}>
              {customer?.phone || order?.sd_customers?.phone}
            </p>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: '9px', fontWeight: 'bold', color: '#093047',
            textTransform: 'uppercase', marginBottom: '3px',
            borderBottom: '1px solid #0D5F89', paddingBottom: '2px',
          }}>
            Delivery:
          </h3>
          {order?.delivery_method && (
            <p style={{ fontSize: '9px', color: '#1e293b', margin: '1px 0', fontWeight: 500 }}>
              Method: {order.delivery_method.replace(/_/g, ' ')}
            </p>
          )}
          {order?.delivery_address && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '1px 0', lineHeight: '1.3', whiteSpace: 'pre-line' }}>
              {order.delivery_address}
            </p>
          )}
          {order?.special_instructions && (
            <p style={{ fontSize: '9px', color: '#64748b', margin: '3px 0 0 0', fontStyle: 'italic' }}>
              {order.special_instructions}
            </p>
          )}
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
        <thead>
          <tr style={{
            background: 'linear-gradient(90deg, #093047 0%, #0D5F89 100%)',
            color: 'white',
          }}>
            <th style={{ padding: '5px 6px', textAlign: 'left', fontSize: '9px', fontWeight: 'bold' }}>#</th>
            <th style={{ padding: '5px 6px', textAlign: 'left', fontSize: '9px', fontWeight: 'bold' }}>Description</th>
            <th style={{ padding: '5px 6px', textAlign: 'center', fontSize: '9px', fontWeight: 'bold' }}>Qty</th>
            <th style={{ padding: '5px 6px', textAlign: 'right', fontSize: '9px', fontWeight: 'bold' }}>Unit Price</th>
            <th style={{ padding: '5px 6px', textAlign: 'center', fontSize: '9px', fontWeight: 'bold' }}>Disc %</th>
            <th style={{ padding: '5px 6px', textAlign: 'right', fontSize: '9px', fontWeight: 'bold' }}>Line Total</th>
          </tr>
        </thead>
        <tbody>
          {(items || []).map((item, index) => {
            const lineTotal = item.line_total != null
              ? Number(item.line_total)
              : calcLineTotal(item.quantity_ordered, item.unit_price, item.discount_percent)
            return (
              <tr key={item.id || index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#64748b' }}>{index + 1}</td>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#1e293b', fontWeight: 500 }}>
                  {item.description}
                </td>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#1e293b', textAlign: 'center' }}>
                  {Number(item.quantity_ordered)}
                </td>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#1e293b', textAlign: 'right' }}>
                  {formatZAR(item.unit_price)}
                </td>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#1e293b', textAlign: 'center' }}>
                  {item.discount_percent ? `${item.discount_percent}%` : '—'}
                </td>
                <td style={{ padding: '5px 6px', fontSize: '9px', color: '#1e293b', textAlign: 'right', fontWeight: 600 }}>
                  {formatZAR(lineTotal)}
                </td>
              </tr>
            )
          })}
          {(!items || items.length === 0) && (
            <tr>
              <td colSpan={6} style={{ padding: '10px', fontSize: '9px', color: '#94a3b8', textAlign: 'center', fontStyle: 'italic' }}>
                No items
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
        <div style={{ width: '240px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
            <span style={{ color: '#64748b' }}>Subtotal:</span>
            <span style={{ color: '#1e293b', fontWeight: 500 }}>{formatZAR(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Discount:</span>
              <span style={{ color: '#0D5F89' }}>-{formatZAR(discount)}</span>
            </div>
          )}
          {delivery > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Delivery:</span>
              <span style={{ color: '#1e293b' }}>{formatZAR(delivery)}</span>
            </div>
          )}
          {other > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
              <span style={{ color: '#64748b' }}>Other Charges:</span>
              <span style={{ color: '#1e293b' }}>{formatZAR(other)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0', fontSize: '9px' }}>
            <span style={{ color: '#64748b' }}>VAT ({vatRate}%):</span>
            <span style={{ color: '#1e293b' }}>{formatZAR(vatAmount)}</span>
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', padding: '8px 12px',
            fontSize: '13px', fontWeight: 'bold',
            background: 'linear-gradient(135deg, #093047 0%, #0D5F89 100%)',
            marginTop: '4px', borderRadius: '6px', color: 'white',
          }}>
            <span>TOTAL:</span>
            <span style={{ fontSize: '15px' }}>{formatZAR(total)}</span>
          </div>
        </div>
      </div>

      <div style={{
        position: 'absolute', bottom: '10mm', left: '12mm', right: '12mm',
        borderTop: '1px solid #e2e8f0', paddingTop: '5px', textAlign: 'center',
      }}>
        <p style={{ fontSize: '7px', color: '#64748b', margin: 0 }}>
          Ndanduleni Group · 2220 Manthata Str, Ivory Park · 070 419 9457 · accounts@ndandulenigroup.co.za
        </p>
      </div>
    </div>
  )
})

OrderPDF.displayName = 'OrderPDF'
export default OrderPDF
