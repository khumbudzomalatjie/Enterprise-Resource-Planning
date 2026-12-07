import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSalesStore from '../store/salesStore'
import useCRMStore from '../../crm/store/crmStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import toast from 'react-hot-toast'
import { FileText, Save, ChevronRight, Plus, Trash2 } from 'lucide-react'

export default function CreateQuotation() {
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()
  const { createQuotation, updateQuotation, fetchQuotation } = useSalesStore()
  const { clients, fetchClients } = useCRMStore()
  const { isDark } = useThemeStore()

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  
  // ✅ RESTORED: State for inventory services
  const [servicesList, setServicesList] = useState([])

  const [formData, setFormData] = useState({
    client_id: '', client_name: '', client_email: '', client_phone: '', client_address: '',
    quotation_date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '', status: 'draft', template_type: 'Standard'
  })

  const [items, setItems] = useState([
    { description: '', quantity: 1, unit: 'Month', unit_price: 0, discount_percent: 0, tax_percent: 15 }
  ])

  useEffect(() => {
    fetchClients({ status: 'active' })
    loadServices() // ✅ RESTORED: Load inventory on mount
    if (isEditMode) loadQuotation(id)
  }, [id])

  // ✅ RESTORED: Fetch items from the inventory database
  const loadServices = async () => {
    try {
      const { data, error } = await supabase
        .from('products_services')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
      
      if (!error && data) {
        setServicesList(data)
      }
    } catch (err) {
      console.error('Failed to load services', err)
    }
  }

  const loadQuotation = async (qid) => {
    setLoading(true)
    const result = await fetchQuotation(qid)
    if (result.success && result.data) {
      const q = result.data
      setFormData({
        client_id: q.client_id || '', client_name: q.client_name || '',
        client_email: q.client_email || '', client_phone: q.client_phone || '', client_address: q.client_address || '',
        quotation_date: q.quotation_date || '', valid_until: q.valid_until || '',
        notes: q.notes || '', status: q.status || 'draft', template_type: 'Standard'
      })
      if (q.quotation_items?.length > 0) setItems(q.quotation_items)
    }
    setLoading(false)
  }

  const handleClientSelect = (e) => {
    const cid = e.target.value
    const client = clients.find(c => c.id === cid)
    if (client) {
      setFormData({ ...formData, client_id: cid, client_name: client.company_name, client_email: client.email, client_phone: client.phone, client_address: client.address_line1 })
    }
  }

  const handleItemChange = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  // ✅ RESTORED: Auto-fill the row when a user selects an inventory item
  const handleServiceSelect = (index, serviceId) => {
    const service = servicesList.find(s => s.id === serviceId)
    if (service) {
      const newItems = [...items]
      newItems[index] = {
        ...newItems[index],
        description: service.name,
        unit: service.unit || 'Month',
        unit_price: service.unit_price || 0
      }
      setItems(newItems)
    }
  }

  const addItem = () => setItems([...items, { description: '', quantity: 1, unit: 'Month', unit_price: 0, discount_percent: 0, tax_percent: 15 }])
  const removeItem = (index) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)) }

  const calcItemTotal = (item) => {
    const base = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
    const discount = base * ((Number(item.discount_percent) || 0) / 100)
    return (base - discount) * (1 + ((Number(item.tax_percent) || 0) / 100))
  }

  const subTotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0)
  const totalDiscount = items.reduce((sum, item) => sum + (((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)) * ((Number(item.discount_percent) || 0) / 100)), 0)
  const totalVat = items.reduce((sum, item) => {
    const base = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
    const afterDisc = base - (base * ((Number(item.discount_percent) || 0) / 100))
    return sum + (afterDisc * ((Number(item.tax_percent) || 0) / 100))
  }, 0)
  const grandTotal = (subTotal - totalDiscount) + totalVat

  const handleSave = async () => {
    if (!formData.client_name) { toast.error('Client Name is required'); return }
    setSaving(true)

    const payload = {
      ...formData,
      subtotal: subTotal, discount_amount: totalDiscount, tax_amount: totalVat, total_amount: grandTotal,
      payment_terms: '50% Deposit, Balance on Completion'
    }

    let result
    if (isEditMode) {
      result = await updateQuotation(id, payload, items, [], [], [])
    } else {
      result = await createQuotation(payload, items, [], [], [])
    }

    setSaving(false)
    if (result.success) {
      toast.success('Quotation saved!')
      navigate('/sales/quotations')
    } else {
      alert('Error: ' + (result.error?.message || 'Unknown error'))
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-8 pb-16">
        
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/sales" className="text-slate-500 hover:text-emerald-600">Sales</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="font-medium">{isEditMode ? 'Edit Quotation' : 'New Client Quotation'}</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <FileText className="w-8 h-8 text-emerald-600" /> {isEditMode ? 'Edit Client Quote' : 'New Client Quote'}
          </h1>
          <div className="flex gap-3">
            <button onClick={() => navigate('/sales/quotations')} className="px-4 py-2 text-slate-500 hover:text-slate-800 font-semibold">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 flex items-center gap-2">
              <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Quote'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800 space-y-4">
            <h2 className="font-bold text-lg border-b pb-2">Client Details</h2>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Load from CRM</label>
              <select value={formData.client_id} onChange={handleClientSelect} className="w-full p-3 neu-inset rounded-xl">
                <option value="">-- Select Client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Client Name *</label>
              <input value={formData.client_name} onChange={e => setFormData({...formData, client_name: e.target.value})} className="w-full p-3 neu-inset rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input value={formData.client_email} onChange={e => setFormData({...formData, client_email: e.target.value})} placeholder="Email" className="w-full p-3 neu-inset rounded-xl" />
              <input value={formData.client_phone} onChange={e => setFormData({...formData, client_phone: e.target.value})} placeholder="Phone" className="w-full p-3 neu-inset rounded-xl" />
            </div>
            <div>
              <input value={formData.client_address} onChange={e => setFormData({...formData, client_address: e.target.value})} placeholder="Address" className="w-full p-3 neu-inset rounded-xl" />
            </div>
          </div>

          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800 space-y-4">
            <h2 className="font-bold text-lg border-b pb-2">Quote Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Date</label>
                <input type="date" value={formData.quotation_date} onChange={e => setFormData({...formData, quotation_date: e.target.value})} className="w-full p-3 neu-inset rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Valid Until</label>
                <input type="date" value={formData.valid_until} onChange={e => setFormData({...formData, valid_until: e.target.value})} className="w-full p-3 neu-inset rounded-xl" />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Notes</label>
              <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full p-3 neu-inset rounded-xl" placeholder="Optional notes for the client..." />
            </div>
          </div>
        </div>

        <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="font-bold text-lg">Service Items</h2>
            <button onClick={addItem} className="text-sm font-semibold text-emerald-600 flex items-center gap-1 hover:text-emerald-700"><Plus className="w-4 h-4" /> Add Item</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                  {/* ✅ RESTORED: Added Inventory dropdown column */}
                  <th className="p-2 w-48">Load from Inventory</th>
                  <th className="p-2">Description</th>
                  <th className="p-2 w-20">Qty</th>
                  <th className="p-2 w-24">Unit</th>
                  <th className="p-2 w-32">Unit Price (R)</th>
                  <th className="p-2 w-20">Disc %</th>
                  <th className="p-2 w-20">VAT %</th>
                  <th className="p-2 w-32 text-right">Total</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b dark:border-slate-700">
                    {/* ✅ RESTORED: Inventory Select Dropdown */}
                    <td className="p-2">
                      <select 
                        className="w-full p-2 border rounded bg-blue-50 dark:bg-slate-800 text-xs font-semibold text-blue-800 dark:text-blue-300"
                        onChange={(e) => handleServiceSelect(index, e.target.value)}
                        value=""
                      >
                        <option value="">-- Select Item --</option>
                        {servicesList.map(s => (
                          <option key={s.id} value={s.id}>{s.category} - {s.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2"><input value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} className="w-full p-2 border rounded" placeholder="Or type custom..." /></td>
                    <td className="p-2"><input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className="w-full p-2 border rounded" /></td>
                    <td className="p-2"><input value={item.unit} onChange={e => handleItemChange(index, 'unit', e.target.value)} className="w-full p-2 border rounded" /></td>
                    <td className="p-2"><input type="number" value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} className="w-full p-2 border rounded" /></td>
                    <td className="p-2"><input type="number" value={item.discount_percent} onChange={e => handleItemChange(index, 'discount_percent', e.target.value)} className="w-full p-2 border rounded" /></td>
                    <td className="p-2"><input type="number" value={item.tax_percent} onChange={e => handleItemChange(index, 'tax_percent', e.target.value)} className="w-full p-2 border rounded" /></td>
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
              <div className="flex justify-between text-lg font-bold pt-2 border-t dark:border-slate-600"><span>Total:</span><span className="text-emerald-600">R {grandTotal.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

      </main>
    </div>
  )
}
