import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useSalesStore from '../store/salesStore'
import useCRMStore from '../../crm/store/crmStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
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

const COMPLIANCE_TYPES = [
  'CIPC Documents', 'CSD Report', 'SARS Tax Compliance PIN', 
  'B-BBEE Certificate/Affidavit', 'COIDA Letter of Good Standing', 
  'Banking Confirmation', 'SBD Forms', 'Other Document'
]

export default function CreateQuotation() {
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

  // ── FORM STATE ──
  const [formData, setFormData] = useState({
    template_type: 'Standard',
    quotation_date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    rfq_reference: '', tender_reference: '', contract_duration: '',
    prepared_by: '', status: 'draft',
    
    client_id: '', client_name: '', registration_number: '',
    contact_person: '', procurement_dept: '', email: '', phone: '',
    billing_address: '', service_address: '',

    // Phase 4: Terms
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

  // ✅ Phase 4: Compliance State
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
        template_type: q.template_type || 'Standard',
        quotation_date: q.quotation_date || '', valid_until: q.valid_until || '',
        rfq_reference: q.rfq_reference || '', tender_reference: q.tender_reference || '',
        contract_duration: q.contract_duration || '', prepared_by: q.prepared_by_name || '',
        status: q.status || 'draft', client_id: q.client_id || '', client_name: q.client_name || '',
        registration_number: q.registration_number || '', contact_person: q.contact_person || '',
        procurement_dept: q.procurement_dept || '', email: q.client_email || '', phone: q.client_phone || '',
        billing_address: q.billing_address || '', service_address: q.client_address || '',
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

  // Sites
  const handleSiteChange = (index, field, value) => {
    const newSites = [...sites]
    newSites[index][field] = value
    setSites(newSites)
  }
  const addSite = () => setSites([...sites, { site_name: '', address: '', building_size: '', floors: 0, offices: 0, toilets: 0, cleaning_frequency: '', operating_hours: '', cleaners_required: 1, supervisor_requirements: '', commencement_date: '', end_date: '', scope_of_work: '' }])
  const removeSite = (index) => { if (sites.length > 1) setSites(sites.filter((_, i) => i !== index)) }

  // Items
  const handleItemChange = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }
  const addItem = () => setItems([...items, { description: '', quantity: 1, unit: 'Month', frequency: 'Monthly', duration: '', unit_price: 0, discount_percent: 0, tax_percent: 15 }])
  const removeItem = (index) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)) }

  // Costings
  const handleCostingChange = (index, field, value) => {
    const newCostings = [...costings]
    newCostings[index][field] = value
    setCostings(newCostings)
  }
  const addCosting = () => setCostings([...costings, { category: 'Labour', description: '', quantity: 1, unit: 'Month', unit_cost: 0 }])
  const removeCosting = (index) => { if (costings.length > 1) setCostings(costings.filter((_, i) => i !== index)) }

  // ✅ Compliance Upload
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
    const payload = {
      ...formData,
      client_email: formData.email, client_phone: formData.phone, client_address: formData.billing_address,
      subtotal: subTotal, discount_amount: totalDiscount, tax_amount: totalVat, total_amount: grandTotal,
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
      alert('Database Error: ' + result.error?.message)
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
              <FileText className="w-6 h-6 text-emerald-600" /> {isEditMode ? 'Edit Quotation' : 'New Quotation'}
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
            
            {/* STEP 1 - 4 omitted for brevity (They are the exact same as Phase 3) */}
            {currentStep === 1 && <motion.div key="1" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Step 1 Content (Same as Phase 3)</motion.div>}
            {currentStep === 2 && <motion.div key="2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Step 2 Content (Same as Phase 3)</motion.div>}
            {currentStep === 3 && <motion.div key="3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Step 3 Content (Same as Phase 3)</motion.div>}
            {currentStep === 4 && <motion.div key="4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Step 4 Content (Same as Phase 3)</motion.div>}
            {currentStep === 5 && <motion.div key="5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Step 5 Content (Same as Phase 3)</motion.div>}

            {/* ✅ STEP 6: TERMS AND CONDITIONS */}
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

            {/* ✅ STEP 7: COMPLIANCE DOCUMENTS */}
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

            {/* ✅ STEP 8: PREVIEW & APPROVAL */}
            {currentStep === 8 && (
              <motion.div key="step8" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="border-b pb-2">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Eye className="w-5 h-5 text-emerald-600" /> Quotation Preview</h2>
                  <p className="text-xs text-slate-500">Review the summary below. The final PDF will match this data.</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
                  {/* Header Preview */}
                  <div className="flex justify-between items-start mb-6 border-b dark:border-slate-700 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">NDANDULENI GROUP</h3>
                      <p className="text-xs text-slate-500">INNOVATION WITHOUT END</p>
                    </div>
                    <div className="text-right">
                      <h4 className="text-xl font-black text-emerald-600 uppercase">Quotation</h4>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{formData.template_type} Template</p>
                    </div>
                  </div>

                  {/* Client Details */}
                  <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                    <div>
                      <p className="text-slate-500 mb-1">Prepared For:</p>
                      <p className="font-bold text-slate-800 dark:text-white">{formData.client_name}</p>
                      <p className="text-slate-600 dark:text-slate-400">{formData.contact_person}</p>
                      <p className="text-slate-600 dark:text-slate-400">{formData.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-500 mb-1">Details:</p>
                      <p className="text-slate-600 dark:text-slate-400">Date: {formData.quotation_date}</p>
                      <p className="text-slate-600 dark:text-slate-400">Valid Until: {formData.valid_until}</p>
                      <p className="text-slate-600 dark:text-slate-400">Ref: {formData.rfq_reference || formData.tender_reference || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Items Table Preview */}
                  <div className="mb-6">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b dark:border-slate-700 text-left text-slate-500">
                          <th className="pb-2">Description</th>
                          <th className="pb-2">Qty</th>
                          <th className="pb-2 text-right">Unit Price</th>
                          <th className="pb-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.filter(i => i.description).map((item, idx) => (
                          <tr key={idx} className="border-b dark:border-slate-700/50">
                            <td className="py-2">{item.description}</td>
                            <td className="py-2">{item.quantity} {item.unit}</td>
                            <td className="py-2 text-right">R {Number(item.unit_price).toFixed(2)}</td>
                            <td className="py-2 text-right font-bold">R {calcItemTotal(item).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals Preview */}
                  <div className="flex justify-end">
                    <div className="w-64 text-sm">
                      <div className="flex justify-between mb-1"><span className="text-slate-500">Subtotal:</span><span>R {subTotal.toFixed(2)}</span></div>
                      <div className="flex justify-between mb-1"><span className="text-slate-500">Discount:</span><span>-R {totalDiscount.toFixed(2)}</span></div>
                      <div className="flex justify-between mb-2"><span className="text-slate-500">VAT (15%):</span><span>R {totalVat.toFixed(2)}</span></div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t dark:border-slate-700"><span>Total:</span><span className="text-emerald-600">R {grandTotal.toFixed(2)}</span></div>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t dark:border-slate-700">
                    <p className="text-xs text-slate-500 font-bold mb-1">Terms & Conditions:</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Payment: {formData.payment_terms} | Validity: {formData.quotation_validity}</p>
                  </div>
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
