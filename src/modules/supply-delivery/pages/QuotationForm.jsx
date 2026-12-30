import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { quotationApi } from '../api/quotationApi'
import { USER_ROLES } from '../../../types/authTypes'
import { calcTotals, formatZAR } from '../utils/quotationCalc'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileText, Save, X, Plus, Trash2,
  RefreshCw, AlertTriangle
} from 'lucide-react'

export default function QuotationForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()
  const {
    customers, fetchCustomers,
    products, fetchProducts,
  } = useSupplyDeliveryStore()

  const canOverridePrice = [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.OPERATIONS_MANAGER,
    USER_ROLES.SALES_AGENT,
  ].includes(profile?.role)

  const [header, setHeader] = useState({
    customer_id: '',
    issue_date: new Date().toISOString().split('T')[0],
    validity_date: '',
    discount_amount: 0,
    delivery_charge: 0,
    other_charges: 0,
    vat_rate: 15,
    notes: '',
    terms: '',
  })
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCustomers({})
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
    if (data.status === 'sent' || data.status === 'accepted' || data.status === 'rejected') {
      toast.error('This quotation is issued and cannot be edited directly. Revert to draft first.')
      navigate(`/supply-delivery/quotations/${id}`)
      return
    }
    setHeader({
      customer_id: data.customer_id,
      issue_date: data.issue_date,
      validity_date: data.validity_date || '',
      discount_amount: data.discount_amount || 0,
      delivery_charge: data.delivery_charge || 0,
      other_charges: data.other_charges || 0,
      vat_rate: data.vat_rate || 15,
      notes: data.notes || '',
      terms: data.terms || '',
    })
    setItems((data.sd_quotation_items || []).sort((a, b) => a.item_number - b.item_number).map((it) => ({
      product_id: it.product_id,
      description: it.description,
      quantity: it.quantity,
      unit_price: it.unit_price,
      discount_percent: it.discount_percent || 0,
      line_total: it.line_total,
      price_overridden: it.price_overridden,
      override_reason: it.override_reason || '',
    })))
    setLoading(false)
  }

  const setH = (key, value) => setHeader((h) => ({ ...h, [key]: value }))

  const addLine = () => {
    setItems((its) => [...its, {
      product_id: null,
      description: '',
      quantity: 1,
      unit_price: 0,
      discount_percent: 0,
      price_overridden: false,
      override_reason: '',
    }])
  }

  const pickProduct = (idx, productId) => {
    const product = products.find((p) => p.id === productId)
    setItems((its) => its.map((it, i) => {
      if (i !== idx) return it
      if (!product) return { ...it, product_id: null }
      return {
        ...it,
        product_id: product.id,
        description: product.name,
        unit_price: product.selling_price,
        price_overridden: false,
        override_reason: '',
      }
    }))
  }

  const setLine = (idx, key, value) => {
    setItems((its) => its.map((it, i) => i === idx ? { ...it, [key]: value } : it))
  }

  const removeLine = (idx) => {
    setItems((its) => its.filter((_, i) => i !== idx))
  }

  const refreshPricesFromCatalogue = () => {
    let count = 0
    setItems((its) => its.map((it) => {
      if (!it.product_id) return it
      const product = products.find((p) => p.id === it.product_id)
      if (!product) return it
      if (product.selling_price !== it.unit_price) {
        count++
        return { ...it, unit_price: product.selling_price, price_overridden: false, override_reason: '' }
      }
      return it
    }))
    if (count > 0) toast.success(`${count} price(s) refreshed from catalogue`)
    else toast.success('All prices are already current')
  }

  const totals = useMemo(
    () => calcTotals(items, {
      discountAmount: header.discount_amount,
      deliveryCharge: header.delivery_charge,
      otherCharges: header.other_charges,
      vatRate: header.vat_rate,
    }),
    [items, header.discount_amount, header.delivery_charge, header.other_charges, header.vat_rate]
  )

  const validate = () => {
    if (!header.customer_id) return 'Customer is required'
    if (items.length === 0) return 'At least one item is required'
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      if (!it.description?.trim()) return `Item ${i + 1}: description required`
      if (!(Number(it.quantity) > 0)) return `Item ${i + 1}: quantity must be > 0`
      if (!(Number(it.unit_price) >= 0)) return `Item ${i + 1}: unit price must be ≥ 0`
      if (it.price_overridden && !it.override_reason?.trim()) {
        return `Item ${i + 1}: override reason is required`
      }
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { toast.error(err); return }

    setSaving(true)

    const headerPayload = {
      customer_id: header.customer_id,
      issue_date: header.issue_date || null,
      validity_date: header.validity_date || null,
      discount_amount: Number(header.discount_amount) || 0,
      delivery_charge: Number(header.delivery_charge) || 0,
      other_charges: Number(header.other_charges) || 0,
      vat_rate: Number(header.vat_rate) || 15,
      vat_amount: totals.vat_amount,
      subtotal: totals.subtotal,
      total_amount: totals.total_amount,
      notes: header.notes?.trim() || null,
      terms: header.terms?.trim() || null,
    }

    const itemsPayload = items.map((it) => ({
      product_id: it.product_id || null,
      description: it.description.trim(),
      quantity: Number(it.quantity),
      unit_price: Number(it.unit_price),
      discount_percent: Number(it.discount_percent) || 0,
      line_total: +(
        Number(it.quantity) * Number(it.unit_price) * (1 - (Number(it.discount_percent) || 0) / 100)
      ).toFixed(2),
      price_overridden: !!it.price_overridden,
      override_reason: it.price_overridden ? it.override_reason?.trim() || null : null,
    }))

    try {
      if (mode === 'create') {
        const { data, error } = await quotationApi.createQuotation(
          { ...headerPayload, status: 'draft' },
          itemsPayload
        )
        if (error) throw error
        toast.success(`Quotation ${data.quotation_number} created`)
        navigate(`/supply-delivery/quotations/${data.id}`)
      } else {
        const { error: hErr } = await quotationApi.updateQuotation(id, headerPayload)
        if (hErr) throw hErr
        const { error: iErr } = await quotationApi.replaceQuotationItems(id, itemsPayload)
        if (iErr) throw iErr
        toast.success('Quotation updated')
        navigate(`/supply-delivery/quotations/${id}`)
      }
    } catch (error) {
      toast.error(error.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const title = mode === 'create' ? 'Create Quotation' : 'Edit Quotation'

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
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="neu-raised rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Details</h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Customer <span className="text-red-500">*</span>
              </label>
              <select value={header.customer_id} onChange={(e) => setH('customer_id', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" required>
                <option value="">— Select Customer —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.company_name}</option>
                ))}
              </select>
              {customers.length === 0 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                  No customers yet. <Link to="/supply-delivery/customers/new" className="underline">Add one first →</Link>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Issue Date</label>
                <input type="date" value={header.issue_date} onChange={(e) => setH('issue_date', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Valid Until</label>
                <input type="date" value={header.validity_date} onChange={(e) => setH('validity_date', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>
          </motion.div>

          {/* Items section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Line Items</h2>
              <div className="flex gap-2">
                <button type="button" onClick={refreshPricesFromCatalogue}
                  className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600 flex items-center gap-1.5">
                  <RefreshCw className="w-4 h-4" /> Refresh Prices
                </button>
                <button type="button" onClick={addLine}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                No items yet. Click "Add Item" to start.
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((it, idx) => {
                  const lineTotal = +(
                    (Number(it.quantity) || 0) *
                    (Number(it.unit_price) || 0) *
                    (1 - (Number(it.discount_percent) || 0) / 100)
                  ).toFixed(2)

                  return (
                    <div key={idx} className="neu-inset rounded-xl p-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-3">
                        <div className="md:col-span-5">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Product (from catalogue, optional)</label>
                          <select value={it.product_id || ''} onChange={(e) => pickProduct(idx, e.target.value)}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300">
                            <option value="">— Custom item —</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} {p.sku ? `(${p.sku})` : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-4">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Description <span className="text-red-500">*</span></label>
                          <input type="text" value={it.description} onChange={(e) => setLine(idx, 'description', e.target.value)}
                            className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-1">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Qty</label>
                          <input type="number" min="0" step="0.001" value={it.quantity}
                            onChange={(e) => setLine(idx, 'quantity', e.target.value)}
                            className="w-full px-2 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Unit Price (ZAR)</label>
                          <input type="number" min="0" step="0.01" value={it.unit_price}
                            onChange={(e) => {
                              setLine(idx, 'unit_price', e.target.value)
                              setLine(idx, 'price_overridden', true)
                            }}
                            className="w-full px-2 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Discount %</label>
                          <input type="number" min="0" max="100" step="0.01" value={it.discount_percent}
                            onChange={(e) => setLine(idx, 'discount_percent', e.target.value)}
                            className="w-full px-2 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Line Total</label>
                          <div className="px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 font-semibold text-sm text-slate-800 dark:text-white">
                            {formatZAR(lineTotal)}
                          </div>
                        </div>
                        {it.price_overridden && (
                          <div className="md:col-span-6">
                            <label className="block text-xs text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Override reason <span className="text-red-500">*</span>
                            </label>
                            <input type="text" value={it.override_reason}
                              onChange={(e) => setLine(idx, 'override_reason', e.target.value)}
                              placeholder="Why is this price different from catalogue?"
                              className="w-full px-3 py-2 neu-raised rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                          </div>
                        )}
                        <div className="md:col-span-1 flex items-end justify-end">
                          <button type="button" onClick={() => removeLine(idx)}
                            className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors"
                            title="Remove line">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>

          {/* Charges + totals */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-raised rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Charges</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Document Discount (ZAR)</label>
                <input type="number" min="0" step="0.01" value={header.discount_amount}
                  onChange={(e) => setH('discount_amount', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Delivery Charge (ZAR)</label>
                <input type="number" min="0" step="0.01" value={header.delivery_charge}
                  onChange={(e) => setH('delivery_charge', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Other Charges (ZAR)</label>
                <input type="number" min="0" step="0.01" value={header.other_charges}
                  onChange={(e) => setH('other_charges', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">VAT Rate (%)</label>
                <input type="number" min="0" max="100" step="0.01" value={header.vat_rate}
                  onChange={(e) => setH('vat_rate', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div className="neu-raised rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
                  <span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.subtotal)}</span>
                </div>
                {totals.discount_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Discount</span>
                    <span className="text-emerald-600 dark:text-emerald-400">-{formatZAR(totals.discount_amount)}</span>
                  </div>
                )}
                {totals.delivery_charge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Delivery</span>
                    <span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.delivery_charge)}</span>
                  </div>
                )}
                {totals.other_charges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Other Charges</span>
                    <span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.other_charges)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">VAT ({totals.vat_rate}%)</span>
                  <span className="font-medium text-slate-800 dark:text-white">{formatZAR(totals.vat_amount)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700 mt-3">
                  <span className="text-base font-bold text-slate-800 dark:text-white">Total</span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatZAR(totals.total_amount)}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Notes & terms */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="neu-raised rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Notes &amp; Terms</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notes (visible on PDF)</label>
              <textarea rows={3} value={header.notes} onChange={(e) => setH('notes', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Terms &amp; Conditions (visible on PDF)</label>
              <textarea rows={3} value={header.terms} onChange={(e) => setH('terms', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                placeholder="e.g. Payment due within 30 days. Prices valid until the date above." />
            </div>
          </motion.div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate('/supply-delivery/quotations')}
              className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
              <X className="w-4 h-4" /> Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : (mode === 'create' ? 'Create Quotation' : 'Save Changes')}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
