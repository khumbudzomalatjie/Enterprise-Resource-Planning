import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { quotationApi } from '../api/quotationApi'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileText, Save, X, Plus, Trash2, RefreshCw
} from 'lucide-react'

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const todayISO = () => new Date().toISOString().split('T')[0]
const addDays = (iso, days) => {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

let tempKeyCounter = 0
const tempKey = () => `temp-${++tempKeyCounter}`

export default function QuotationForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { customers, fetchCustomers, products, fetchProducts } = useSupplyDeliveryStore()

  const [form, setForm] = useState({
    customer_id: '',
    issue_date: todayISO(),
    validity_date: addDays(todayISO(), 30),
    discount_amount: 0,
    delivery_charge: 0,
    other_charges: 0,
    vat_rate: 15,
    notes: '',
    terms: 'Valid for 30 days from issue date.\nPrices subject to change after validity.\nPayment terms as per customer agreement.',
  })
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCustomers()
    fetchProducts({ active: 'active' })
  }, [])

  useEffect(() => {
    if (mode === 'edit' && id) loadQuotation()
  }, [mode, id])

  const loadQuotation = async () => {
    const { data, error } = await quotationApi.getQuotation(id)
    if (error) {
      toast.error('Failed to load quotation')
      navigate('/supply-delivery/quotations')
      return
    }
    if (data.status !== 'draft') {
      toast.error('Only draft quotations can be edited')
      navigate(`/supply-delivery/quotations/${id}`)
      return
    }
    setForm({
      customer_id: data.customer_id,
      issue_date: data.issue_date || todayISO(),
      validity_date: data.validity_date || '',
      discount_amount: data.discount_amount || 0,
      delivery_charge: data.delivery_charge || 0,
      other_charges: data.other_charges || 0,
      vat_rate: data.vat_rate ?? 15,
      notes: data.notes || '',
      terms: data.terms || '',
    })
    setItems((data.sd_quotation_items || []).map((it) => ({
      _key: it.id,
      product_id: it.product_id || '',
      description: it.description || '',
      quantity: it.quantity ?? 1,
      unit_price: it.unit_price ?? 0,
      discount_percent: it.discount_percent ?? 0,
      price_overridden: !!it.price_overridden,
      override_reason: it.override_reason || '',
      _cataloguePrice: it.sd_products?.selling_price ?? it.unit_price ?? 0,
    })))
    setLoading(false)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const addItem = () => {
    setItems((arr) => [...arr, {
      _key: tempKey(),
      product_id: '',
      description: '',
      quantity: 1,
      unit_price: 0,
      discount_percent: 0,
      price_overridden: false,
      override_reason: '',
      _cataloguePrice: 0,
    }])
  }

  const removeItem = (key) => {
    setItems((arr) => arr.filter((it) => it._key !== key))
  }

  const updateItem = (key, patch) => {
    setItems((arr) => arr.map((it) => (it._key === key ? { ...it, ...patch } : it)))
  }

  const handleProductChange = (key, productId) => {
    const product = products.find((p) => p.id === productId)
    if (product) {
      updateItem(key, {
        product_id: productId,
        description: product.name,
        unit_price: product.selling_price,
        price_overridden: false,
        override_reason: '',
        _cataloguePrice: product.selling_price,
      })
    } else {
      updateItem(key, {
        product_id: '',
        _cataloguePrice: 0,
      })
    }
  }

  const handlePriceChange = (key, value) => {
    const num = Number(value) || 0
    setItems((arr) => arr.map((it) => {
      if (it._key !== key) return it
      const isOverride = Math.abs(num - it._cataloguePrice) > 0.01 && it._cataloguePrice > 0
      return {
        ...it,
        unit_price: num,
        price_overridden: isOverride,
        override_reason: isOverride ? it.override_reason : '',
      }
    }))
  }

  const refreshPrices = () => {
    if (items.length === 0) { toast('No items to refresh'); return }
    const overrideCount = items.filter((it) => it.price_overridden).length
    if (overrideCount > 0 && !window.confirm(`Refresh ${overrideCount} overridden price(s) from current catalogue? Override reasons will be cleared.`)) {
      return
    }
    setItems((arr) => arr.map((it) => {
      if (!it.product_id) return it
      const product = products.find((p) => p.id === it.product_id)
      if (!product) return it
      return {
        ...it,
        unit_price: product.selling_price,
        price_overridden: false,
        override_reason: '',
        _cataloguePrice: product.selling_price,
      }
    }))
    toast.success('Prices refreshed from catalogue')
  }

  const computeTotals = () => {
    const subtotal = round2(items.reduce((sum, it) => {
      const line = round2((Number(it.quantity) || 0) * (Number(it.unit_price) || 0) * (1 - (Number(it.discount_percent) || 0) / 100))
      return sum + line
    }, 0))
    const discount = round2(Number(form.discount_amount) || 0)
    const delivery = round2(Number(form.delivery_charge) || 0)
    const other = round2(Number(form.other_charges) || 0)
    const taxable = round2(subtotal - discount + delivery + other)
    const vatRate = Number(form.vat_rate) || 0
    const vat = round2(taxable * vatRate / 100)
    const total = round2(taxable + vat)
    return { subtotal, discount, delivery, other, taxable, vat, total }
  }

  const totals = computeTotals()

  const validate = () => {
    if (!form.customer_id) return 'Customer is required'
    if (items.length === 0) return 'Add at least one item'
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      if (!it.description?.trim()) return `Item #${i + 1}: description is required`
      if (!(Number(it.quantity) > 0)) return `Item #${i + 1}: quantity must be greater than 0`
      if ((Number(it.unit_price) || 0) < 0) return `Item #${i + 1}: price cannot be negative`
      if (it.price_overridden && !it.override_reason?.trim()) {
        return `Item #${i + 1}: override reason is required`
      }
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { toast.error(err); return }

    setSaving(true)
    const header = {
      customer_id: form.customer_id,
      issue_date: form.issue_date,
      validity_date: form.validity_date || null,
      discount_amount: totals.discount,
      delivery_charge: totals.delivery,
      other_charges: totals.other,
      vat_rate: form.vat_rate,
      subtotal: totals.subtotal,
      vat_amount: totals.vat,
      total_amount: totals.total,
      notes: form.notes?.trim() || null,
      terms: form.terms?.trim() || null,
    }

    let quotationId = id
    if (mode === 'create') {
      const { data, error } = await quotationApi.createQuotation({ ...header, status: 'draft' })
      if (error) {
        setSaving(false)
        toast.error(error.message || 'Create failed')
        return
      }
      quotationId = data.id
    } else {
      const { error } = await quotationApi.updateQuotation(id, header)
      if (error) {
        setSaving(false)
        toast.error(error.message || 'Update failed')
        return
      }
    }

    const itemsWithLine = items.map((it) => ({
      ...it,
      line_total: round2((Number(it.quantity) || 0) * (Number(it.unit_price) || 0) * (1 - (Number(it.discount_percent) || 0) / 100)),
    }))

    const { error: itemsError } = await quotationApi.saveQuotationItems(quotationId, itemsWithLine)
    setSaving(false)

    if (itemsError) {
      toast.error(itemsError.message || 'Failed to save items')
      return
    }
    toast.success(mode === 'create' ? 'Quotation created (draft)' : 'Quotation updated')
    navigate(`/supply-delivery/quotations/${quotationId}`)
  }

  const title = mode === 'create' ? 'New Quotation' : 'Edit Quotation'

  if (loading) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <div className="fixed top-20 right-4 z-30 flex items-center gap-4">
        <div className="neu-inset px-5 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">SD</span>
        </div>
        <button onClick={toggleTheme} className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/quotations" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Quotations</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{title}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <FileText className="w-8 h-8 text-emerald-600" />
            {title}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            New quotations are saved as draft. Issue from the detail page after review.
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="neu-raised rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Customer <span className="text-red-500">*</span>
                </label>
                <select value={form.customer_id} onChange={(e) => set('customer_id', e.target.value)} required
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="">— Select customer —</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
                {customers.length === 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    No customers found. <Link to="/supply-delivery/customers/new" className="underline">Add a customer first</Link>.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Issue Date</label>
                <input type="date" value={form.issue_date} onChange={(e) => set('issue_date', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Valid Until</label>
                <input type="date" value={form.validity_date} onChange={(e) => set('validity_date', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">VAT Rate (%)</label>
                <input type="number" step="0.01" min="0" max="100" value={form.vat_rate}
                  onChange={(e) => set('vat_rate', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>
          </motion.div>

          {/* Items */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Items</h2>
              <div className="flex items-center gap-2">
                <button type="button" onClick={refreshPrices}
                  className="text-xs px-3 py-1.5 rounded-lg neu-inset text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh prices
                </button>
                <button type="button" onClick={addItem}
                  className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <p>No items added yet.</p>
                <p className="text-xs mt-1">Click <strong>Add Item</strong> to begin.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((it, index) => {
                  const lineTotal = round2((Number(it.quantity) || 0) * (Number(it.unit_price) || 0) * (1 - (Number(it.discount_percent) || 0) / 100))
                  return (
                    <div key={it._key} className="neu-inset rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Item #{index + 1}</span>
                        <button type="button" onClick={() => removeItem(it._key)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-5">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Product</label>
                          <select value={it.product_id} onChange={(e) => handleProductChange(it._key, e.target.value)}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300">
                            <option value="">— Free-form item —</option>
                            {products.filter((p) => p.is_active).map((p) => (
                              <option key={p.id} value={p.id}>{p.name}{p.sku ? ` (${p.sku})` : ''}</option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-7">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                            Description <span className="text-red-500">*</span>
                          </label>
                          <input type="text" value={it.description}
                            onChange={(e) => updateItem(it._key, { description: e.target.value })}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300"
                            placeholder="Item description" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Qty</label>
                          <input type="number" min="0.001" step="0.001" value={it.quantity}
                            onChange={(e) => updateItem(it._key, { quantity: e.target.value })}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                            Unit Price (ZAR)
                            {it.price_overridden && (
                              <span className="ml-1 text-amber-600 dark:text-amber-400">· overridden</span>
                            )}
                          </label>
                          <input type="number" min="0" step="0.01" value={it.unit_price}
                            onChange={(e) => handlePriceChange(it._key, e.target.value)}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Disc %</label>
                          <input type="number" min="0" max="100" step="0.01" value={it.discount_percent}
                            onChange={(e) => updateItem(it._key, { discount_percent: e.target.value })}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-5">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Line Total</label>
                          <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-700/50 text-sm font-semibold text-slate-800 dark:text-white">
                            {formatZAR(lineTotal)}
                          </div>
                        </div>
                      </div>
                      {it.price_overridden && (
                        <div>
                          <label className="block text-xs text-amber-600 dark:text-amber-400 mb-1">
                            Override Reason <span className="text-red-500">*</span>
                          </label>
                          <input type="text" value={it.override_reason}
                            onChange={(e) => updateItem(it._key, { override_reason: e.target.value })}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300"
                            placeholder="e.g. Volume discount approved by manager" />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>

          {/* Charges + Totals */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="neu-raised rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Charges &amp; Totals</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Additional Discount (ZAR)</label>
                <input type="number" min="0" step="0.01" value={form.discount_amount}
                  onChange={(e) => set('discount_amount', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Delivery Charge (ZAR)</label>
                <input type="number" min="0" step="0.01" value={form.delivery_charge}
                  onChange={(e) => set('delivery_charge', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Other Charges (ZAR)</label>
                <input type="number" min="0" step="0.01" value={form.other_charges}
                  onChange={(e) => set('other_charges', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div className="flex justify-end">
              <div className="w-full md:w-80 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Subtotal:</span><span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.subtotal)}</span></div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Discount:</span><span className="font-medium text-slate-800 dark:text-white">-{formatZAR(totals.discount)}</span></div>
                )}
                {totals.delivery > 0 && (
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Delivery:</span><span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.delivery)}</span></div>
                )}
                {totals.other > 0 && (
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Other:</span><span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.other)}</span></div>
                )}
                <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">VAT ({form.vat_rate}%):</span><span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.vat)}</span></div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-slate-300 dark:border-slate-600">
                  <span className="text-slate-800 dark:text-white">Total:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{formatZAR(totals.total)}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Notes & Terms */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="neu-raised rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Terms &amp; Conditions</label>
              <textarea rows={4} value={form.terms} onChange={(e) => set('terms', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>
          </motion.div>

          {/* Actions */}
          <div className="flex gap-3">
            <button type="button" onClick={() => navigate('/supply-delivery/quotations')}
              className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
              <X className="w-4 h-4" /> Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : (mode === 'create' ? 'Create Draft Quotation' : 'Save Changes')}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
