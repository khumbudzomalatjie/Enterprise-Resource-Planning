import React from 'react'

const COMPANY = {
  name: 'NDANDULENI GROUP',
  slogan: 'INNOVATION WITHOUT END',
  address: '2220 Manthata Street, Midrand, 1685',
  phone: '070 419 9457',
  email: 'account@ndandulenigroup.co.za',
  website: 'www.ndandulenigroup.co.za',
  reg: '2025/842857/07',
  tax: '9983138190',
  bank: 'Capitec Business',
  branch: '450105',
  accountNumber: '1054498946',
  accountType: 'Transact'
}

// ═══════════════════════════════════════════════════════════════
// STANDARD TERMS & CONDITIONS — 28 CLAUSES (exported for reuse)
// ═══════════════════════════════════════════════════════════════
export const TERMS_AND_CONDITIONS = [
  { num: 1, title: 'QUOTATION VALIDITY', clauses: [
    '1.1 This quotation is valid for 30 calendar days from the date of issue, unless otherwise stated.',
    '1.2 Acceptance after the expiry date shall be subject to written confirmation by NDANDULENI GROUP.'
  ]},
  { num: 2, title: 'SCOPE OF SERVICES', clauses: [
    '2.1 The services to be provided shall be limited to the cleaning tasks, areas, frequencies, quantities, and specifications listed in the quotation.',
    '2.2 Any additional work, cleaning requirements, or variations shall require written approval and may attract additional charges.',
    '2.3 NDANDULENI GROUP shall not be responsible for services or tasks that are not expressly included in the agreed scope of work.'
  ]},
  { num: 3, title: 'PRICING AND TAXES', clauses: [
    '3.1 All prices are quoted in South African Rand (ZAR).',
    '3.2 The quotation shall clearly indicate whether prices are VAT inclusive or exclusive.',
    '3.3 VAT shall only be charged where NDANDULENI GROUP is legally entitled or required to charge VAT.',
    '3.4 Additional costs not included in the original quotation shall be communicated to the client and approved before being incurred.'
  ]},
  { num: 4, title: 'PAYMENT TERMS', clauses: [
    '4.1 Payment shall be made in accordance with the payment terms stated in the quotation.',
    '4.2 Once-off cleaning services may require a deposit before commencement, with the outstanding balance payable upon completion.',
    '4.3 Commercial cleaning contracts shall be invoiced according to the agreed billing cycle.',
    '4.4 The client shall notify NDANDULENI GROUP promptly of any invoice dispute and provide reasons for the dispute.',
    '4.5 Any undisputed invoice amount shall remain payable in accordance with the agreed payment terms.',
    '4.6 Interest on overdue amounts may be charged only where permitted by law and the applicable agreement.'
  ]},
  { num: 5, title: 'CLIENT RESPONSIBILITIES', clauses: [
    '5.1 The client shall provide safe and reasonable access to the premises at the agreed time.',
    '5.2 The client shall provide all necessary access permissions, security clearances, site induction information, and relevant safety instructions.',
    '5.3 The client shall disclose known hazards, fragile items, sensitive equipment, restricted areas, and special cleaning requirements before services commence.',
    '5.4 The client shall ensure that areas requiring cleaning are reasonably accessible and that personal valuables are secured.'
  ]},
  { num: 6, title: 'EQUIPMENT AND CONSUMABLES', clauses: [
    '6.1 The quotation shall specify whether cleaning equipment, chemicals, consumables, and materials are supplied by NDANDULENI GROUP or the client.',
    '6.2 Additional consumables, specialist chemicals, replacement materials, or equipment requirements not included in the quotation shall be subject to prior approval and additional charges.',
    '6.3 NDANDULENI GROUP shall use cleaning products appropriate to the agreed cleaning task and the information reasonably available regarding the surfaces being cleaned.'
  ]},
  { num: 7, title: 'SERVICE QUALITY AND INSPECTIONS', clauses: [
    '7.1 NDANDULENI GROUP shall perform the agreed services with reasonable skill, care, professionalism, and diligence.',
    '7.2 The client may inspect the services performed against the agreed cleaning specification.',
    '7.3 Any reported cleaning deficiency shall be communicated within a reasonable period, preferably within 24 hours of a once-off service or within the agreed inspection period for contract cleaning.',
    '7.4 Where a deficiency is attributable to NDANDULENI GROUP, reasonable corrective cleaning shall be arranged within an agreed timeframe.',
    '7.5 Corrective cleaning shall not automatically include additional tasks, areas, or services outside the original scope.'
  ]},
  { num: 8, title: 'ADDITIONAL SERVICES AND VARIATIONS', clauses: [
    '8.1 Changes to the agreed scope, cleaning frequency, site areas, or service requirements shall be documented and approved in writing.',
    '8.2 Additional work shall be priced separately or through an approved variation order.',
    "8.3 NDANDULENI GROUP shall not undertake chargeable additional work without the client's approval, except where otherwise lawfully agreed."
  ]},
  { num: 9, title: 'CANCELLATION AND RESCHEDULING', clauses: [
    '9.1 The client shall provide reasonable advance notice when cancelling or rescheduling a once-off cleaning appointment.',
    '9.2 Any agreed cancellation charges shall be reasonable, disclosed in advance, and reflect applicable costs or losses.',
    '9.3 Ongoing cleaning contracts shall be cancelled in accordance with their signed service agreements and applicable legislation.'
  ]},
  { num: 10, title: 'HEALTH, SAFETY AND SITE ACCESS', clauses: [
    '10.1 Cleaning services shall be undertaken subject to applicable health, safety, and environmental requirements.',
    '10.2 NDANDULENI GROUP personnel shall comply with reasonable site safety instructions and applicable personal protective equipment requirements.',
    '10.3 The client shall inform NDANDULENI GROUP of known site hazards and any required safety procedures.',
    '10.4 NDANDULENI GROUP may suspend work where conditions present an immediate and material safety risk, pending reasonable measures to address the risk.'
  ]},
  { num: 11, title: 'DAMAGE AND LIABILITY', clauses: [
    '11.1 Each party shall be responsible for loss or damage caused by its proven negligence, unlawful conduct, or breach of contractual obligations.',
    '11.2 The client shall report suspected damage or loss as soon as reasonably practicable and provide relevant supporting information.',
    '11.3 Liability shall be determined in accordance with applicable law and the agreed contract.',
    '11.4 Nothing in these terms shall exclude or limit liability where such exclusion or limitation is prohibited by law.'
  ]},
  { num: 12, title: 'STAFF AND SUBCONTRACTORS', clauses: [
    '12.1 NDANDULENI GROUP shall remain responsible for the management and performance of its personnel assigned to the services.',
    '12.2 Where subcontractors are used, NDANDULENI GROUP shall remain responsible for the contractual obligations it has undertaken, subject to the terms of the agreement.',
    '12.3 The client shall not directly employ or engage assigned personnel to perform the contracted services without first complying with any applicable law and agreed contractual restrictions.'
  ]},
  { num: 13, title: 'CONFIDENTIALITY AND PRIVACY', clauses: [
    '13.1 Both parties shall protect confidential business information and security-related information obtained during the performance of the services.',
    '13.2 Personal information shall be handled in accordance with applicable privacy legislation, including the Protection of Personal Information Act (POPIA).',
    '13.3 Neither party shall disclose confidential information except where authorised or legally required.'
  ]},
  { num: 14, title: 'FORCE MAJEURE', clauses: [
    '14.1 Neither party shall be held responsible for a failure or delay caused by circumstances beyond its reasonable control.',
    '14.2 The affected party shall notify the other party as soon as reasonably practicable and take reasonable steps to minimise the impact.',
    '14.3 The parties shall agree on appropriate arrangements for rescheduling or resuming affected services.'
  ]},
  { num: 15, title: 'CONTRACT TERMINATION', clauses: [
    '15.1 Ongoing contracts shall be terminated in accordance with the agreed notice periods and contractual requirements.',
    '15.2 Where a material breach occurs, the affected party may issue written notice requiring the breach to be remedied within a reasonable period, where applicable.',
    '15.3 Any outstanding payment obligations for services already performed shall remain subject to the agreement and applicable law.'
  ]},
  { num: 16, title: 'DISPUTE RESOLUTION', clauses: [
    '16.1 The parties shall first attempt to resolve disputes through good-faith discussions between their authorised representatives.',
    '16.2 Where an amicable resolution cannot be achieved, the parties may pursue mediation or other lawful dispute-resolution procedures.',
    '16.3 Nothing in this clause shall prevent either party from exercising its legal rights or seeking urgent legal relief.'
  ]},
  { num: 17, title: 'ACCEPTANCE OF QUOTATION', clauses: [
    '17.1 Acceptance of the quotation confirms agreement to the stated scope of work, pricing, payment terms, and applicable conditions.',
    '17.2 Acceptance may be evidenced by signature, written purchase order, or another expressly agreed method.',
    '17.3 Any amendments to the quotation shall be recorded and approved in writing.'
  ]}
]

export const COMMERCIAL_CONDITIONS = [
  { num: 18, title: 'SERVICE FREQUENCY AND WORKING HOURS', clauses: [
    '18.1 Cleaning shall be performed according to the approved cleaning schedule, working hours, and service frequency.',
    '18.2 Any changes to the schedule shall be agreed upon by the parties.',
    '18.3 Services required outside the agreed working hours, including weekends, public holidays, or emergency call-outs, may attract additional charges where agreed in advance.'
  ]},
  { num: 19, title: 'STAFFING AND REPLACEMENTS', clauses: [
    '19.1 NDANDULENI GROUP shall provide personnel in accordance with the agreed staffing requirements.',
    '19.2 Where staffing levels, attendance, or replacement arrangements form part of the contract, NDANDULENI GROUP shall maintain those requirements as agreed.',
    '19.3 Any additional personnel or extended working hours requested by the client shall be subject to approval and additional pricing.'
  ]},
  { num: 20, title: 'PERFORMANCE MANAGEMENT', clauses: [
    '20.1 Cleaning performance shall be assessed against the agreed cleaning specification and service-level agreement.',
    '20.2 Where applicable, performance records may include cleaning checklists, inspection reports, attendance records, incident reports, and corrective action records.',
    '20.3 Any service credits, penalties, deductions, or performance-related remedies shall apply only where expressly agreed in the contract, clearly defined, reasonable, and lawful.'
  ]},
  { num: 21, title: 'CONTRACT PERIOD AND RENEWAL', clauses: [
    '21.1 The contract shall commence on the agreed start date and continue for the specified contract period.',
    '21.2 Renewal or extension shall be subject to written agreement or the applicable tender or contract provisions.'
  ]},
  { num: 22, title: 'PRICE ADJUSTMENTS', clauses: [
    '22.1 Contract pricing shall remain fixed for the period expressly stated in the agreement.',
    '22.2 Any subsequent price adjustment shall be based on an agreed mechanism, such as changes in legally applicable wage rates, approved consumable costs, or other specified cost factors.',
    '22.3 No unilateral price increase shall apply unless permitted by the contract or applicable law.'
  ]},
  { num: 23, title: 'COMPLIANCE', clauses: [
    '23.1 NDANDULENI GROUP shall comply with applicable employment, health and safety, tax, and other legal obligations relevant to the services.',
    '23.2 Where the contract requires supporting compliance documents, these shall be provided in accordance with the agreed submission requirements and applicable law.',
    '23.3 Site-specific requirements shall be communicated and agreed before commencement.'
  ]}
]

export const RESIDENTIAL_CONDITIONS = [
  { num: 24, title: 'PROPERTY CONDITION', clauses: [
    '24.1 The client shall disclose any unusual property conditions, excessive dirt accumulation, pet-related contamination, mould, pest infestation, or other conditions that may affect the cleaning process.',
    '24.2 Heavy-duty cleaning, restoration, specialist stain removal, or hazardous contamination treatment shall not be included unless expressly stated in the quotation.'
  ]},
  { num: 25, title: 'ACCESS AND PARKING', clauses: [
    '25.1 The client shall ensure that the cleaning team can access the premises at the agreed appointment time.',
    '25.2 Where access is unavailable or delayed, reasonable additional costs may apply if disclosed and agreed.'
  ]},
  { num: 26, title: 'CLIENT PROPERTY AND VALUABLES', clauses: [
    '26.1 The client is encouraged to secure cash, jewellery, sensitive documents, and other valuables before cleaning commences.',
    '26.2 Any suspected loss or damage shall be reported promptly and investigated in accordance with the applicable agreement and law.'
  ]},
  { num: 27, title: 'SPECIAL REQUESTS', clauses: [
    '27.1 Requests involving fragile items, specialist surfaces, appliances, or delicate materials shall be disclosed before the service commences.',
    '27.2 NDANDULENI GROUP may decline tasks where the available information or conditions create an unreasonable risk of damage or injury.'
  ]},
  { num: 28, title: 'COMPLETION AND CUSTOMER FEEDBACK', clauses: [
    '28.1 Upon completion, the client may inspect the agreed areas and report any apparent cleaning deficiencies.',
    '28.2 Any corrective cleaning shall be limited to genuine deficiencies in the agreed scope and shall be arranged within a reasonable timeframe.'
  ]}
]

// ── Rendering helpers ──
const navy = '#0D2D4A'
const silver = '#8B9DAF'
const lightGrey = '#F3F4F6'
const white = '#FFFFFF'

function ClauseGroup({ section }) {
  return (
    <div
      className="tsc-group"
      style={{ breakInside: 'avoid', pageBreakInside: 'avoid', marginBottom: '8px' }}
    >
      <h4 style={{ fontSize: '9px', fontWeight: 'bold', color: navy, margin: '0 0 3px 0', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
        {section.num}. {section.title}
      </h4>
      {section.clauses.map((clause, i) => (
        <p key={i} style={{ fontSize: '8px', lineHeight: 1.4, margin: '0 0 1px 0', color: '#333', paddingLeft: '10px' }}>
          {clause}
        </p>
      ))}
    </div>
  )
}

function SectionBanner({ title }) {
  return (
    <div style={{ borderTop: `2px solid ${navy}`, borderBottom: `2px solid ${navy}`, padding: '6px 0', marginBottom: '10px' }}>
      <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: navy, margin: 0, textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>
        {title}
      </h3>
    </div>
  )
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

  // Residential section only applies to non-Government quotes
  const showResidential = !isGov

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
          {/* ✅ Tender label removed — always "QUOTATION" */}
          <h2 style={{ fontSize: '28px', fontWeight: '900', color: navy, margin: '0 0 5px 0', textTransform: 'uppercase' }}>
            Quotation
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

      {/* SITE INFO */}
      {sites && sites.length > 0 && (
        <div style={{ border: `1px solid ${silver}`, borderRadius: '4px', padding: '10px', marginBottom: '15px' }}>
          <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, borderBottom: `1px solid ${silver}`, paddingBottom: '3px', marginBottom: '5px', textTransform: 'uppercase' }}>Site(s) / Scope of Work</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {sites.map((site, i) => (
              <div key={i} style={{ flex: '1 1 45%', background: lightGrey, padding: '8px', borderRadius: '4px' }}>
                <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: navy }}>{site.site_name || `Site ${i + 1}`}</p>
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
              <td style={{ padding: '6px 8px', border: `1px solid ${silver}`, textAlign: 'right', fontWeight: 'bold' }}>{fmt((item.quantity * item.unit_price) * (1 + item.tax_percent / 100))}</td>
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

      {/* QUOTATION-SPECIFIC TERMS (custom overrides from the wizard) */}
      <div style={{ marginBottom: '14px', fontSize: '9px' }}>
        <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, marginBottom: '5px', textTransform: 'uppercase' }}>Quotation-Specific Terms</h3>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '2px 0' }}><strong>Payment Terms:</strong> {quotation.payment_terms || 'As per Standard Ts & Cs (50% Deposit, Balance on Completion)'}</p>
            <p style={{ margin: '2px 0' }}><strong>Validity:</strong> {quotation.quotation_validity || '30 Days'}</p>
            <p style={{ margin: '2px 0' }}><strong>Delivery:</strong> {quotation.service_delivery_terms || 'Standard service delivery applies.'}</p>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '2px 0' }}><strong>Exclusions:</strong> {quotation.exclusions || 'None'}</p>
            <p style={{ margin: '2px 0' }}><strong>Special Conditions:</strong> {quotation.special_conditions || 'None'}</p>
          </div>
        </div>
      </div>

      {/* ✅ BANKING DETAILS — added so page 1 ends here */}
      <div style={{ border: `1px solid ${silver}`, borderRadius: '4px', padding: '10px', marginBottom: '15px' }}>
        <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: navy, borderBottom: `1px solid ${silver}`, paddingBottom: '3px', marginBottom: '5px', textTransform: 'uppercase' }}>Banking Details</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 24px', fontSize: '9px' }}>
          <p style={{ margin: 0 }}><strong>Bank:</strong> {COMPANY.bank}</p>
          <p style={{ margin: 0 }}><strong>Branch Code:</strong> {COMPANY.branch}</p>
          <p style={{ margin: 0 }}><strong>Account No:</strong> {COMPANY.accountNumber}</p>
          <p style={{ margin: 0 }}><strong>Account Type:</strong> {COMPANY.accountType}</p>
          <p style={{ margin: 0 }}><strong>Reference:</strong> {quotation.quotation_number || 'N/A'}</p>
        </div>
      </div>

      {/* ✅ PAGE 2 STARTS HERE — forced page break before Ts & Cs */}
      <div style={{ pageBreakBefore: 'always', breakBefore: 'page' }}>

        {/* ═══════════ STANDARD TERMS & CONDITIONS ═══════════ */}
        <div style={{ marginBottom: '18px' }}>
          <SectionBanner title="Terms and Conditions of Quotation" />
          <p style={{ fontSize: '8px', color: silver, margin: '0 0 8px 0', textAlign: 'center', fontStyle: 'italic' }}>
            Innovation Without End
          </p>
          {TERMS_AND_CONDITIONS.map((section) => (
            <ClauseGroup key={section.num} section={section} />
          ))}
        </div>

        {/* ═══════════ COMMERCIAL SPECIAL CONDITIONS ═══════════ */}
        <div style={{ marginBottom: '18px' }}>
          <SectionBanner title="Commercial Cleaning Contract – Special Conditions" />
          {COMMERCIAL_CONDITIONS.map((section) => (
            <ClauseGroup key={section.num} section={section} />
          ))}
        </div>

        {/* ═══════════ RESIDENTIAL SPECIAL CONDITIONS ═══════════ */}
        {showResidential && (
          <div style={{ marginBottom: '18px' }}>
            <SectionBanner title="Residential Cleaning – Special Conditions" />
            {RESIDENTIAL_CONDITIONS.map((section) => (
              <ClauseGroup key={section.num} section={section} />
            ))}
          </div>
        )}

        {/* SIGNATURES */}
        <div style={{ borderTop: `2px solid ${navy}`, paddingTop: '15px', marginTop: '20px' }}>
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

    </div>
  )
}
