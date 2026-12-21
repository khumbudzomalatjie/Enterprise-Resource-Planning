import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useSalesStore from '../store/salesStore'
import useCRMStore from '../../crm/store/crmStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import html2pdf from 'html2pdf.js'
import QuotationPDF from '../components/QuotationPDF'
import toast from 'react-hot-toast'
import {
  FileText, Plus, Trash2, ChevronRight, ChevronLeft,
  Save, Building2, MapPin, List, DollarSign, FileCheck,
  CheckCircle2, Calculator, Upload, Eye, Send, ShieldCheck
} from 'lucide-react'

const STEPS = [
  { id: 1, name: 'Quotation Info' },
  { id: 2, name: 'Client Info' },
  { id: 3, name: 'Sites' },
  { id: 4, name: 'Service Items' },
  { id: 5, name: 'Costing' },
  { id: 6, name: 'Terms' },
  { id: 7, name: 'Compliance' },
  { id: 8, name: 'Preview' }
]

const COST_CATEGORIES = ['Labour', 'Materials', 'Equipment', 'Transport', 'PPE', 'Insurance', 'Supervision', 'Overheads']
const COMPLIANCE_TYPES = ['CIPC Documents', 'CSD Report', 'SARS Tax Compliance PIN', 'B-BBEE Certificate/Affidavit', 'COIDA Letter of Good Standing', 'Banking Confirmation', 'SBD Forms', 'Other Document']

export default function CreateTenderQuotation() {
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()
  const { createQuotation, updateQuotation, fetchQuotation } = useSalesStore()
  const { clients, fetchClients } = useCRMStore()
  const { isDark } = useThemeStore()

  const [currentStep, setCurrentStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [downloading, setDownloading] = useState(false)

  // ── FORM STATE ──
  const [formData, setFormData] = useState({
    template_type: 'Government',
    quotation_date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    rfq_reference: '', tender_reference: '', contract_duration: '',
    prepared_by: '', status: 'draft',

    client_id: '', client_name: '', registration_number: '',
    contact_person: '', procurement_dept: '', email: '', phone: '',
    billing_address: '', service_address: '',

    payment_terms: '50% Deposit, Balance on Completion',
    quotation_validity: '30 Days',
    service_delivery_terms: '',
    exclusions: '',
    special_conditions: ''
  })

  const [sites, setSites] = useState([
    { site_name: '', address: '', building_size: '', floors: 0, offices: 0, toilets: 0, cleaning_frequency: '', operating_hours: '', cleaners_required: 1, supervisor_requirements: '', commencement_date: '', end_date: '', scope_of_work: '' }
  ])

  const [items, setItems] = useState([
    { description: '', quantity: 1, unit: 'Month', frequency: 'Monthly', duration: '', unit_price: 0, discount_percent: 0, tax_percent: 15 }
  ])

  const [costings, setCostings] = useState([
    { category: 'Labour', description: '', quantity: 1, unit: 'Month', unit_cost: 0 }
  ])
  const [profitType, setProfitType] = useState('Markup')
  const [profitPercent, setProfitPercent] = useState(20)

  const [complianceDocs, setComplianceDocs] = useState([])

  useEffect(() => {
    fetchClients({ status: 'active' })
    setPreparedBy()
    if (isEditMode) loadQuotation(id)
  }, [id])

  const setPreparedBy = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).single()
      setFormData(prev => ({ ...prev, prepared_by: profile?.full_name || user.email }))
    }
  }

  const loadQuotation = async (qid) => {
    setLoading(true)
    const result = await fetchQuotation(qid)
    if (result.success && result.data) {
      const q = result.data
      setFormData({
        template_type: q.template_type || 'Government',
        quotation_date: q.quotation_date || '', valid_until: q.valid_until || '',
        rfq_reference: q.rfq_reference || '', tender_reference: q.tender_reference || '',
        contract_duration: q.contract_duration || '',
        // ✅ FIX: read the same column we write to, with legacy fallback
        prepared_by: q.prepared_by || q.prepared_by_name || '',
        status: q.status || 'draft', client_id: q.client_id || '', client_name: q.client_name || '',
        registration_number: q.registration_number || '', contact_person: q.contact_person || '',
        procurement_dept: q.procurement_dept || '', email: q.client_email || '', phone: q.client_phone || '',
        billing_address: q.billing_address || '', service_address: q.service_address || q.client_address || '',
        payment_terms: q.payment_terms || '50% Deposit, Balance on Completion',
        quotation_validity: q.quotation_validity || '30 Days',
        service_delivery_terms: q.service_delivery_terms || '',
        exclusions: q.exclusions || '',
        special_conditions: q.special_conditions || ''
      })
      if (q.quotation_sites?.length > 0) setSites(q.quotation_sites)
      if (q.quotation_items?.length > 0) setItems(q.quotation_items)
      if (q.quotation_costings?.length > 0) setCostings(q.quotation_costings)
      if (q.quotation_compliance?.length > 0) setComplianceDocs(q.quotation_compliance)
    }
    setLoading(false)
  }

  // ── HANDLERS ──
  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleClientSelect = (e) => {
    const cid = e.target.value
    const client = clients.find(c => c.id === cid)
    setFormData({
      ...formData, client_id: cid,
      client_name: client ? client.company_name : formData.client_name,
      email: client ? client.email : formData.email,
      phone: client ? client.phone : formData.phone,
    })
  }

  const handleSiteChange = (index, field, value) => {
    const newSites = [...sites]
    newSites[index][field] = value
    setSites(newSites)
  }
  const addSite = () => setSites([...sites, { site_name: '', address: '', building_size: '', floors: 0, offices: 0, toilets: 0, cleaning_frequency: '', operating_hours: '', cleaners_required: 1, supervisor_requirements: '', commencement_date: '', end_date: '', scope_of_work: '' }])
  const removeSite = (index) => { if (sites.length > 1) setSites(sites.filter((_, i) => i !== index)) }

  const handleItemChange = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }
  const addItem = () => setItems([...items, { description: '', quantity: 1, unit: 'Month', frequency: 'Monthly', duration: '', unit_price: 0, discount_percent: 0, tax_percent: 15 }])
  const removeItem = (index) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)) }

  const handleCostingChange = (index, field, value) => {
    const newCostings = [...costings]
    newCostings[index][field] = value
    setCostings(newCostings)
  }
  const addCosting = () => setCostings([...costings, { category: 'Labour', description: '', quantity: 1, unit: 'Month', unit_cost: 0 }])
  const removeCosting = (index) => { if (costings.length > 1) setCostings(costings.filter((_, i) => i !== index)) }

  const handleDocUpload = async (e, docType) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingDoc(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `quotation-docs/${Date.now()}-${docType.replace(/\s+/g, '_')}.${fileExt}`

      const { error: uploadError } = await supabase.storage.from('documents').upload(fileName, file)
      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(fileName)

      setComplianceDocs([...complianceDocs, {
        document_name: file.name,
        document_type: docType,
        file_url: publicUrl,
        status: 'Uploaded'
      }])
      toast.success('Document uploaded!')
    } catch (err) {
      toast.error('Upload failed: ' + err.message)
    } finally {
      setUploadingDoc(false)
    }
  }

  const removeComplianceDoc = (index) => {
    setComplianceDocs(complianceDocs.filter((_, i) => i !== index))
  }

  // ── CALCULATIONS ──
  const calcItemTotal = (item) => {
    const base = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
    const discount = base * ((Number(item.discount_percent) || 0) / 100)
    const afterDiscount = base - discount
    const vat = afterDiscount * ((Number(item.tax_percent) || 0) / 100)
    return afterDiscount + vat
  }

  const subTotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0)
  const totalDiscount = items.reduce((sum, item) => sum + (((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)) * ((Number(item.discount_percent) || 0) / 100)), 0)
  const totalVat = items.reduce((sum, item) => {
    const base = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
    const afterDisc = base - (base * ((Number(item.discount_percent) || 0) / 100))
    return sum + (afterDisc * ((Number(item.tax_percent) || 0) / 100))
  }, 0)
  const grandTotal = (subTotal - totalDiscount) + totalVat

  const totalDirectCost = costings.reduce((sum, c) => sum + ((Number(c.quantity) || 0) * (Number(c.unit_cost) || 0)), 0)
  const calculateSellingPrice = () => {
    if (profitType === 'Markup') return totalDirectCost * (1 + (profitPercent / 100))
    if (profitPercent >= 100) return totalDirectCost
    return totalDirectCost / (1 - (profitPercent / 100))
  }
  const calculatedSellingPrice = calculateSellingPrice()

  const applyCostingToItems = () => {
    if (costings.length === 0 || totalDirectCost === 0) { toast.error('Please add costings first.'); return }
    const categories = [...new Set(costings.map(c => c.category))]
    const newItems = categories.map(cat => {
      const catTotal = costings.filter(c => c.category === cat).reduce((sum, c) => sum + ((Number(c.quantity) || 0) * (Number(c.unit_cost) || 0)), 0)
      const catSelling = profitType === 'Markup' ? catTotal * (1 + (profitPercent / 100)) : catTotal / (1 - (profitPercent / 100))
      return {
        description: `${cat} Component`,
        quantity: 1, unit: 'Contract', frequency: 'Once-off',
        unit_price: Math.round(catSelling * 100) / 100, discount_percent: 0, tax_percent: 15
      }
    })
    setItems(newItems)
    toast.success('Costing applied to Service Items!')
    setCurrentStep(4)
  }

  // ── SAVE / SUBMIT ──
  const handleSave = async (statusOverride = null) => {
    if (!formData.client_name) { toast.error('Client Name is required.'); return }
    setSaving(true)

    const finalStatus = statusOverride || formData.status

    // ✅ FIX: `email` and `phone` are form-only fields — they map to client_email /
    //    client_phone below. Spreading them straight into the insert caused:
    //    "Could not find the 'email' column of 'quotations' in the schema cache".
    // eslint-disable-next-line no-unused-vars
    const { email, phone, ...formFields } = formData

    const payload = {
      ...formFields,
      client_email: formData.email,
      client_phone: formData.phone,
      client_address: formData.billing_address,
      subtotal: subTotal,
      discount_amount: totalDiscount,
      tax_amount: totalVat,
      total_amount: grandTotal,
      status: finalStatus
    }

    Object.keys(payload).forEach(k => { if (payload[k] === '') payload[k] = null })

    const cleanCostings = costings.map(c => ({
      ...c,
      total_cost: (Number(c.quantity) || 0) * (Number(c.unit_cost) || 0),
      profit_margin_percent: profitPercent,
      cost_type: profitType,
      selling_price: profitType === 'Markup'
        ? (Number(c.quantity) || 0) * (Number(c.unit_cost) || 0) * (1 + (profitPercent / 100))
        : (Number(c.quantity) || 0) * (Number(c.unit_cost) || 0) / (1 - (profitPercent / 100))
    }))

    let result
    if (isEditMode) {
      result = await updateQuotation(id, payload, items, cleanCostings, sites, complianceDocs)
    } else {
      result = await createQuotation(payload, items, cleanCostings, sites, complianceDocs)
    }

    setSaving(false)
    if (result.success) {
      toast.success(statusOverride === 'pending_approval' ? 'Submitted for Approval!' : 'Draft saved successfully!')
      navigate(`/sales/quotations/${result.data.id || id}`)
    } else {
      alert('Database Error: ' + (result.error?.message || JSON.stringify(result.error)))
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // PDF DOWNLOAD — pagebreak fix so Ts & Cs clauses stay intact
  // ═══════════════════════════════════════════════════════════════
  const handleDownloadPDF = async () => {
    if (!formData.client_name) { toast.error('Client Name is required to generate a PDF.'); return }

    setDownloading(true)
    const element = document.getElementById(`pdf-content-preview`)

    if (!element) {
      toast.error('PDF content not rendered yet. Please try again.')
      setDownloading(false)
      return
    }

    const isTender = formData.template_type === 'Government'
    const filePrefix = isTender ? 'Tender' : 'Quotation'
    const fileRef = formData.quotation_number || formData.client_name.replace(/\s+/g, '_')
    const filename = `${filePrefix}_${fileRef}_${new Date().toISOString().split('T')[0]}.pdf`

    const opt = {
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      // ✅ FIX: 'avoid-all' forced the whole 28-clause Ts & Cs onto one page.
      //    Now we only avoid breaking INSIDE a clause group (.tsc-group).
      pagebreak: { mode: ['css', 'legacy'], avoid: ['.tsc-group'] }
    }

    try {
      await html2pdf().set(opt).from(element).save()
      toast.success('PDF Downloaded!')
    } catch (err) {
      console.error('PDF error:', err)
      toast.error('Failed to generate PDF.')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pt-8 pb-16">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-emerald-600" /> {isEditMode ? 'Edit Tender Quotation' : 'New Tender Quotation'}
            </h1>
            <p className="text-sm text-slate-500">{formData.quotation_number || 'Draft'}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/sales/quotations')} className="px-4 py-2 text-slate-500 hover:text-slate-800 dark:hover:text-white font-semibold">Cancel</button>
            <button onClick={() => handleSave('draft')} disabled={saving} className="px-6 py-2 rounded-xl bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 font-bold flex items-center gap-2">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Draft'}
            </button>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex items-center min-w-[800px]">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${currentStep === step.id ? 'bg-emerald-600 text-white' : currentStep > step.id ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                  {currentStep > step.id ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                </div>
                <span className={`ml-2 text-sm font-medium ${currentStep === step.id ? 'text-emerald-600' : 'text-slate-500'}`}>{step.name}</span>
                {index < STEPS.length - 1 && <div className={`w-12 h-1 mx-2 ${currentStep > step.id ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
              </div>
            ))}
          </div>
        </div>

        {/* STEP CONTENT */}
        <div className="neu-raised rounded-3xl p-6 md:p-8 bg-white dark:bg-slate-800 min-h-[500px]">
          <AnimatePresence mode="wait">

            {/* STEP 1: QUOTATION INFO */}
            {currentStep === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b pb-2">Quotation Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Quotation Type</label>
                    <select name="template_type" value={formData.template_type} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl">
                      <option value="Standard">Standard Commercial</option>
                      <option value="Government">Government / Tender</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Contract Duration</label>
                    <input name="contract_duration" value={formData.contract_duration} onChange={handleFormChange} placeholder="e.g. 12 Months" className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Quotation Date</label>
                    <input type="date" name="quotation_date" value={formData.quotation_date} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Expiry Date</label>
                    <input type="date" name="valid_until" value={formData.valid_until} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Related RFQ Reference</label>
                    <input name="rfq_reference" value={formData.rfq_reference} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Tender Reference</label>
                    <input name="tender_reference" value={formData.tender_reference} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: CLIENT INFO */}
            {currentStep === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b pb-2">Client Information</h2>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl mb-4">
                  <label className="text-xs text-blue-800 dark:text-blue-300 font-bold mb-1 block">Load from CRM Client</label>
                  <select value={formData.client_id} onChange={handleClientSelect} className="w-full p-3 border border-blue-200 rounded-xl bg-white">
                    <option value="">-- Or enter manually below --</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Organisation Name *</label>
                    <input name="client_name" value={formData.client_name} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Registration Number</label>
                    <input name="registration_number" value={formData.registration_number} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Contact Person</label>
                    <input name="contact_person" value={formData.contact_person} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Procurement Dept / Designation</label>
                    <input name="procurement_dept" value={formData.procurement_dept} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Telephone</label>
                    <input name="phone" value={formData.phone} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-500 mb-1 block">Billing Address</label>
                    <textarea name="billing_address" value={formData.billing_address} onChange={handleFormChange} rows={2} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: SITES */}
            {currentStep === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Site Information</h2>
                  <button onClick={addSite} className="text-sm font-semibold text-emerald-600 flex items-center gap-1 hover:text-emerald-700"><Plus className="w-4 h-4" /> Add Site</button>
                </div>

                {sites.map((site, index) => (
                  <div key={index} className="p-5 bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-200 dark:border-slate-700 relative">
                    <button onClick={() => removeSite(index)} className="absolute top-4 right-4 text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                    <h3 className="font-bold text-sm mb-4">Site {index + 1}</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="md:col-span-2">
                        <label className="text-xs text-slate-500 mb-1 block">Site Name</label>
                        <input value={site.site_name} onChange={e => handleSiteChange(index, 'site_name', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Cleaning Frequency</label>
                        <input value={site.cleaning_frequency} onChange={e => handleSiteChange(index, 'cleaning_frequency', e.target.value)} placeholder="e.g. Daily" className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs text-slate-500 mb-1 block">Site Address</label>
                        <input value={site.address} onChange={e => handleSiteChange(index, 'address', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Building Size (m²)</label>
                        <input value={site.building_size} onChange={e => handleSiteChange(index, 'building_size', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Floors</label>
                        <input type="number" value={site.floors} onChange={e => handleSiteChange(index, 'floors', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Offices</label>
                        <input type="number" value={site.offices} onChange={e => handleSiteChange(index, 'offices', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Toilets</label>
                        <input type="number" value={site.toilets} onChange={e => handleSiteChange(index, 'toilets', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Cleaners Needed</label>
                        <input type="number" value={site.cleaners_required} onChange={e => handleSiteChange(index, 'cleaners_required', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Operating Hours</label>
                        <input value={site.operating_hours} onChange={e => handleSiteChange(index, 'operating_hours', e.target.value)} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs text-slate-500 mb-1 block">Scope of Work</label>
                        <textarea value={site.scope_of_work} onChange={e => handleSiteChange(index, 'scope_of_work', e.target.value)} rows={2} className="w-full p-2 neu-inset rounded-lg text-sm" />
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* STEP 4: SERVICE ITEMS */}
            {currentStep === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">Service Items</h2>
                    <p className="text-xs text-slate-500">These items will appear on the final PDF.</p>
                  </div>
                  <button onClick={addItem} className="text-sm font-semibold text-emerald-600 flex items-center gap-1 hover:text-emerald-700"><Plus className="w-4 h-4" /> Add Item</button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                        <th className="p-2 w-1/3">Description</th>
                        <th className="p-2 w-16">Qty</th>
                        <th className="p-2 w-24">Unit</th>
                        <th className="p-2 w-24">Frequency</th>
                        <th className="p-2 w-32">Unit Price (R)</th>
                        <th className="p-2 w-20">Disc %</th>
                        <th className="p-2 w-32 text-right">Total</th>
                        <th className="p-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => (
                        <tr key={index} className="border-b dark:border-slate-700">
                          <td className="p-2"><input value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2"><input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2"><input value={item.unit} onChange={e => handleItemChange(index, 'unit', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2"><input value={item.frequency} onChange={e => handleItemChange(index, 'frequency', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2"><input type="number" value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2"><input type="number" value={item.discount_percent} onChange={e => handleItemChange(index, 'discount_percent', e.target.value)} className="w-full p-2 border rounded" /></td>
                          <td className="p-2 text-right font-bold text-emerald-600">R {calcItemTotal(item).toFixed(2)}</td>
                          <td className="p-2 text-center"><button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end mt-6">
                  <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl w-72">
                    <div className="flex justify-between text-sm mb-1"><span className="text-slate-500">Subtotal:</span><span>R {subTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm mb-1"><span className="text-slate-500">Discount:</span><span className="text-red-500">-R {totalDiscount.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">VAT (15%):</span><span>R {totalVat.toFixed(2)}</span></div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t dark:border-slate-600"><span>Grand Total:</span><span className="text-emerald-600">R {grandTotal.toFixed(2)}</span></div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: DETAILED COST CALCULATOR */}
            {currentStep === 5 && (
              <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Calculator className="w-5 h-5 text-emerald-600" /> Internal Cost Calculator</h2>
                    <p className="text-xs text-slate-500">Build the cost from the bottom up. This is NOT shown to the client.</p>
                  </div>
                  <button onClick={addCosting} className="text-sm font-semibold text-emerald-600 flex items-center gap-1 hover:text-emerald-700"><Plus className="w-4 h-4" /> Add Cost Item</button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                        <th className="p-2 w-32">Category</th>
                        <th className="p-2 w-1/3">Description</th>
                        <th className="p-2 w-16">Qty</th>
                        <th className="p-2 w-20">Unit</th>
                        <th className="p-2 w-28">Unit Cost (R)</th>
                        <th className="p-2 w-32 text-right">Total Cost</th>
                        <th className="p-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {costings.map((cost, index) => {
                        const rowTotal = (Number(cost.quantity) || 0) * (Number(cost.unit_cost) || 0)
                        return (
                          <tr key={index} className="border-b dark:border-slate-700">
                            <td className="p-2">
                              <select value={cost.category} onChange={e => handleCostingChange(index, 'category', e.target.value)} className="w-full p-2 border rounded font-medium">
                                {COST_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </td>
                            <td className="p-2"><input value={cost.description} onChange={e => handleCostingChange(index, 'description', e.target.value)} placeholder="e.g. 2 Cleaners Salary" className="w-full p-2 border rounded" /></td>
                            <td className="p-2"><input type="number" value={cost.quantity} onChange={e => handleCostingChange(index, 'quantity', e.target.value)} className="w-full p-2 border rounded" /></td>
                            <td className="p-2"><input value={cost.unit} onChange={e => handleCostingChange(index, 'unit', e.target.value)} className="w-full p-2 border rounded" /></td>
                            <td className="p-2"><input type="number" value={cost.unit_cost} onChange={e => handleCostingChange(index, 'unit_cost', e.target.value)} className="w-full p-2 border rounded" /></td>
                            <td className="p-2 text-right font-bold text-red-600">R {rowTotal.toFixed(2)}</td>
                            <td className="p-2 text-center"><button onClick={() => removeCosting(index)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mt-8 gap-6 bg-slate-50 dark:bg-slate-700/30 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <div className="space-y-4 w-full md:w-auto">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white">Profit Calculation</h3>
                    <div className="flex gap-4">
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Method</label>
                        <select value={profitType} onChange={e => setProfitType(e.target.value)} className="p-2 border rounded-lg font-medium">
                          <option value="Markup">Markup (Cost + %)</option>
                          <option value="Margin">Gross Margin (Selling - %)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Percentage %</label>
                        <input type="number" value={profitPercent} onChange={e => setProfitPercent(Number(e.target.value))} className="w-24 p-2 border rounded-lg font-medium" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 w-full md:w-80">
                    <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">Total Direct Cost:</span><span className="font-bold text-red-600">R {totalDirectCost.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">Profit ({profitPercent}% {profitType}):</span><span className="font-bold text-blue-600">R {(calculatedSellingPrice - totalDirectCost).toFixed(2)}</span></div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t dark:border-slate-600"><span>Selling Price:</span><span className="text-emerald-600">R {calculatedSellingPrice.toFixed(2)}</span></div>

                    <button onClick={applyCostingToItems} className="w-full mt-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">
                      Apply to Service Items
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 6: TERMS AND CONDITIONS */}
            {currentStep === 6 && (
              <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b pb-2">Terms & Conditions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Payment Terms</label>
                    <input name="payment_terms" value={formData.payment_terms} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Quotation Validity</label>
                    <input name="quotation_validity" value={formData.quotation_validity} onChange={handleFormChange} className="w-full p-3 neu-inset rounded-xl" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-500 mb-1 block">Service Delivery Terms</label>
                    <textarea name="service_delivery_terms" value={formData.service_delivery_terms} onChange={handleFormChange} rows={3} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. Services will be rendered Monday to Friday..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-500 mb-1 block">Exclusions</label>
                    <textarea name="exclusions" value={formData.exclusions} onChange={handleFormChange} rows={2} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. Deep cleaning of carpets is not included..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-500 mb-1 block">Special Conditions</label>
                    <textarea name="special_conditions" value={formData.special_conditions} onChange={handleFormChange} rows={2} className="w-full p-3 neu-inset rounded-xl" placeholder="Any specific conditions for this quote..." />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 7: COMPLIANCE DOCUMENTS */}
            {currentStep === 7 && (
              <motion.div key="step7" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-600" /> Compliance Documents</h2>
                    <p className="text-xs text-slate-500">Attach returnable documents required for Government or Tender quotations.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {COMPLIANCE_TYPES.map(docType => (
                    <div key={docType} className="relative">
                      <input
                        type="file"
                        id={`doc-${docType}`}
                        className="hidden"
                        onChange={(e) => handleDocUpload(e, docType)}
                        disabled={uploadingDoc}
                      />
                      <label
                        htmlFor={`doc-${docType}`}
                        className="cursor-pointer flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-colors text-center h-24"
                      >
                        <Upload className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{docType}</span>
                      </label>
                    </div>
                  ))}
                </div>

                {complianceDocs.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Uploaded Documents ({complianceDocs.length})</h3>
                    <div className="space-y-2">
                      {complianceDocs.map((doc, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-emerald-600" />
                            <div>
                              <p className="text-sm font-medium text-slate-800 dark:text-white">{doc.document_name}</p>
                              <p className="text-xs text-slate-500">{doc.document_type}</p>
                            </div>
                          </div>
                          <button onClick={() => removeComplianceDoc(idx)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 8: PREVIEW & APPROVAL */}
            {currentStep === 8 && (
              <motion.div key="step8" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="border-b pb-2 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Eye className="w-5 h-5 text-emerald-600" /> Quotation Preview</h2>
                    <p className="text-xs text-slate-500">Review the summary below. You can download the PDF directly.</p>
                  </div>
                  <button
                    onClick={handleDownloadPDF}
                    disabled={downloading}
                    className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-2 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <FileCheck className="w-4 h-4" /> {downloading ? 'Generating...' : 'Download PDF'}
                  </button>
                </div>

                <div className="bg-white text-black p-8 rounded-xl shadow-inner border border-slate-200 dark:border-slate-700 overflow-x-auto">
                  <div className="min-w-[800px]">
                    <QuotationPDF
                      quotation={formData}
                      items={items}
                      sites={sites}
                      id="preview"
                    />
                  </div>
                </div>

                <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                  <QuotationPDF
                    quotation={formData}
                    items={items}
                    sites={sites}
                    id="preview"
                  />
                </div>

                <div className="flex justify-center gap-4 mt-8">
                  <button
                    onClick={() => handleSave('pending_approval')}
                    className="px-8 py-3 rounded-xl font-bold flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                  >
                    <Send className="w-5 h-5" /> Submit for Approval
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* NAVIGATION BUTTONS */}
        <div className="flex justify-between mt-6">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="px-6 py-3 rounded-xl font-bold flex items-center gap-2 text-slate-600 bg-slate-200 hover:bg-slate-300 disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" /> Previous
          </button>

          {currentStep < 8 ? (
            <button
              onClick={() => setCurrentStep(prev => Math.min(8, prev + 1))}
              className="px-8 py-3 rounded-xl font-bold flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg"
            >
              Next Step <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => handleSave('draft')}
              className="px-8 py-3 rounded-xl font-bold flex items-center gap-2 bg-slate-600 text-white hover:bg-slate-700 shadow-lg"
            >
              <Save className="w-5 h-5" /> Save as Draft
            </button>
          )}
        </div>

      </main>
    </div>
  )
}
