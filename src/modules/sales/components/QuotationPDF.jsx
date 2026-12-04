import React from 'react'

const COMPANY = {
  name: 'NDANDULENI GROUP',
  slogan: 'INNOVATION WITHOUT END',
  address: '2220 Manthata Street, Midrand, 1685',
  phone: '070 419 9457',
  email: 'account@ndandulenigroup.co.za',
  website: 'www.ndandulenigroup.co.za',
  reg: '2025/842857/07',
  tax: '9983138190'
}

export default function QuotationPDF({ quotation, items, sites, id }) {
  if (!quotation) return null

  const isGov = quotation.template_type === 'Government'
  
  const fmt = (amount) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', minimumFractionDigits: 2 }).format(amount || 0)
  const fmtDate = (date) => date ? new Date(date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

  // Math
  const subTotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0)
  const totalDiscount = items.reduce((sum, item) => sum + (((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)) * ((Number(item.discount_percent) || 0) / 100)), 0)
  const totalVat = items.reduce((sum, item) => {
    const base = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
    const afterDisc = base - (base * ((Number(item.discount_percent) || 0) / 100))
    return sum + (afterDisc * ((Number(item.tax_percent) || 0) / 100))
  }, 0)
  const grandTotal = (subTotal - totalDiscount) + totalVat

  // Styling Constants
  const navy = '#0D2D4A'
  const silver = '#8B9DAF'
  const lightGrey = '#F3F4F6'
  const white = '#FFFFFF'

  return (
    <div id={`pdf-content-${id}`} style={{ background: white, color: '#111', width: '210mm', minHeight: '297mm', padding: '15mm', boxSizing: 'border-box', fontFamily: 'Arial, sans-serif', fontSize: '11px' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `3px solid ${navy}`, paddingBottom: '10px', marginBottom: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img src="/logo.png" alt="Logo" style={{ height: '60px', objectFit: 'contain' }} />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: navy, margin: 0, letterSpacing: '1px' }}>{COMPANY.name}</h1>
            <p style={{ fontSize: '9px', color: silver, margin: 0, fontWeight: 'bold', letterSpacing: '2px' }}>{COMPANY.slogan}</p>
            <p style={{ fontSize: '9px', color: '#555', margin: '2px 0 0 0' }}>{COMPANY.address} | {COMPANY.phone}</p>
            <p style={{ fontSize: '9px', color: '#555', margin: 0 }}>{COMPANY.email} | {COMPANY.website}</p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '900', color: navy, margin: '0 0 5px 0', textTransform: 'uppercase' }}>
            {isGov ? 'Tender Quotation' : 'Quotation'}
          </h2>
          <p style={{ fontSize: '12px', fontWeight: 'bold', margin: 0 }}>Ref: {quotation.quotation_number || 'DRAFT'}</p>
          <p style={{ fontSize: '10px', margin: '2px 0' }}>Date: {fmtDate(quotation.quotation_date)}</p>
          <p style={{ fontSize: '10px', margin: 0 }}>Valid Until: {fmtDate(quotation.valid_until)}</p>
        </div>
      </div>

      {/* CLIENT & RFQ INFO */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
        <div style={{ flex: 1, border: `1px solid ${silver}`, borderRadius: '4px', padding: '10px' }}>
          <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, borderBottom: `1px solid ${silver}`, paddingBottom: '3px', marginBottom: '5px', textTransform: 'uppercase' }}>Client Details</h3>
          <p style={{ margin: '2px 0', fontWeight: 'bold' }}>{quotation.client_name}</p>
          {quotation.contact_person && <p style={{ margin: '2px 0' }}>Attn: {quotation.contact_person}</p>}
          {quotation.procurement_dept && <p style={{ margin: '2px 0' }}>{quotation.procurement_dept}</p>}
          <p style={{ margin: '2px 0' }}>{quotation.client_email} | {quotation.client_phone}</p>
          <p style={{ margin: '2px 0' }}>{quotation.client_address}</p>
        </div>
        <div style={{ flex: 1, border: `1px solid ${silver}`, borderRadius: '4px', padding: '10px' }}>
          <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, borderBottom: `1px solid ${silver}`, paddingBottom: '3px', marginBottom: '5px', textTransform: 'uppercase' }}>Project Info</h3>
          <p style={{ margin: '2px 0' }}><strong>RFQ/Tender:</strong> {quotation.tender_reference || quotation.rfq_reference || 'N/A'}</p>
          <p style={{ margin: '2px 0' }}><strong>Duration:</strong> {quotation.contract_duration || 'N/A'}</p>
          <p style={{ margin: '2px 0' }}><strong>Prepared By:</strong> {quotation.prepared_by || 'N/A'}</p>
          <p style={{ margin: '2px 0' }}><strong>Client Reg:</strong> {quotation.registration_number || 'N/A'}</p>
        </div>
      </div>

      {/* SITE INFO (Only shows if sites exist) */}
      {sites && sites.length > 0 && (
        <div style={{ border: `1px solid ${silver}`, borderRadius: '4px', padding: '10px', marginBottom: '15px' }}>
          <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, borderBottom: `1px solid ${silver}`, paddingBottom: '3px', marginBottom: '5px', textTransform: 'uppercase' }}>Site(s) / Scope of Work</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {sites.map((site, i) => (
              <div key={i} style={{ flex: '1 1 45%', background: lightGrey, padding: '8px', borderRadius: '4px' }}>
                <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: navy }}>{site.site_name || `Site ${i+1}`}</p>
                <p style={{ margin: '0 0 2px 0', fontSize: '9px' }}>{site.address}</p>
                <p style={{ margin: 0, fontSize: '9px' }}>Freq: {site.cleaning_frequency} | Cleaners: {site.cleaners_required}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRICING TABLE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '10px' }}>
        <thead>
          <tr style={{ background: navy, color: white }}>
            <th style={{ padding: '8px', textAlign: 'left', border: `1px solid ${navy}`, width: '5%' }}>No</th>
            <th style={{ padding: '8px', textAlign: 'left', border: `1px solid ${navy}` }}>Description</th>
            <th style={{ padding: '8px', textAlign: 'center', border: `1px solid ${navy}`, width: '10%' }}>Qty</th>
            <th style={{ padding: '8px', textAlign: 'center', border: `1px solid ${navy}`, width: '10%' }}>Unit</th>
            <th style={{ padding: '8px', textAlign: 'right', border: `1px solid ${navy}`, width: '15%' }}>Price</th>
            <th style={{ padding: '8px', textAlign: 'center', border: `1px solid ${navy}`, width: '10%' }}>VAT %</th>
            <th style={{ padding: '8px', textAlign: 'right', border: `1px solid ${navy}`, width: '15%' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index} style={{ background: index % 2 === 0 ? white : lightGrey }}>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'center' }}>{index + 1}</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}` }}>{item.description}</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'center' }}>{item.quantity}</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'center' }}>{item.unit}</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'right' }}>{fmt(item.unit_price)}</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'center' }}>{item.tax_percent}%</td>
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'right', fontWeight: 'bold' }}>{fmt((item.quantity * item.unit_price) * (1 + item.tax_percent/100))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* TOTALS */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <div style={{ width: '250px', border: `1px solid ${silver}`, borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderBottom: `1px solid ${silver}` }}>
            <span style={{ color: '#555' }}>Subtotal:</span>
            <span style={{ fontWeight: 'bold' }}>{fmt(subTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderBottom: `1px solid ${silver}` }}>
            <span style={{ color: '#555' }}>Discount:</span>
            <span style={{ fontWeight: 'bold', color: '#DC2626' }}>-{fmt(totalDiscount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderBottom: `1px solid ${silver}` }}>
            <span style={{ color: '#555' }}>VAT (15%):</span>
            <span style={{ fontWeight: 'bold' }}>{fmt(totalVat)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: navy, color: white }}>
            <span style={{ fontWeight: 'bold', fontSize: '12px' }}>Grand Total:</span>
            <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{fmt(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* TERMS & CONDITIONS */}
      <div style={{ marginBottom: '20px', fontSize: '9px' }}>
        <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, marginBottom: '5px', textTransform: 'uppercase' }}>Terms & Conditions</h3>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '2px 0' }}><strong>Payment Terms:</strong> {quotation.payment_terms || '50% Deposit, Balance on Completion'}</p>
            <p style={{ margin: '2px 0' }}><strong>Validity:</strong> {quotation.quotation_validity || '30 Days'}</p>
            <p style={{ margin: '2px 0' }}><strong>Delivery:</strong> {quotation.service_delivery_terms || 'Standard service delivery applies.'}</p>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '2px 0' }}><strong>Exclusions:</strong> {quotation.exclusions || 'None'}</p>
            <p style={{ margin: '2px 0' }}><strong>Conditions:</strong> {quotation.special_conditions || 'None'}</p>
          </div>
        </div>
      </div>

      {/* SIGNATURES */}
      <div style={{ borderTop: `2px solid ${navy}`, paddingTop: '15px', marginTop: 'auto' }}>
        <p style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: '20px' }}>DECLARATION: I/We hereby confirm that the prices quoted are correct and that we have the capacity to deliver the requested services.</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '40px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ borderBottom: `1px solid #333`, height: '30px', marginBottom: '5px' }}></div>
            <p style={{ margin: 0, fontSize: '10px' }}>Authorised Signature (For: {COMPANY.name})</p>
            <p style={{ margin: 0, fontSize: '9px', color: '#555' }}>Date: ____________________</p>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ borderBottom: `1px solid #333`, height: '30px', marginBottom: '5px' }}></div>
            <p style={{ margin: 0, fontSize: '10px' }}>Client Acceptance Signature</p>
            <p style={{ margin: 0, fontSize: '9px', color: '#555' }}>Date: ____________________</p>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ textAlign: 'center', fontSize: '8px', color: '#888', borderTop: `1px solid #ddd`, paddingTop: '10px', marginTop: '20px' }}>
        {COMPANY.name} | Reg: {COMPANY.reg} | Tax: {COMPANY.tax} | {COMPANY.website}
      </div>
    </div>
  )
}
