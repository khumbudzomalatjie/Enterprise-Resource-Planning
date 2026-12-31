import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileSearch, Save
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

export default function AddSupplierQuote() {
  const { id: enquiryId } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const {
    currentEnquiry, enquiryLoading, fetchEnquiry,
    suppliers, fetchSuppliers, procurementVendors, fetchProcurementVendors,
    addSupplierQuote,
  } = useSupplyDeliveryStore()

  const [supplierType, setSupplierType] = useState('external_supplier')
  const [supplierId, setSupplierId] = useState('')
  const [supplierName, setSupplierName] = useState('')
  const [quoteRef, setQuoteRef] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [leadTime, setLeadTime] = useState('')
  const [availability, setAvailability] = useState('')
  const [deliveryCost, setDeliveryCost] = useState('0')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (enquiryId) fetchEnquiry(enquiryId)
    fetchSuppliers()
    fetchProcurementVendors()
  }, [enquiryId])

  useEffect(() => {
    const orderItems = currentEnquiry?.sd_orders?.sd_order_items || []
    if (orderItems.length && items.length === 0) {
      setItems(orderItems.map((oi) => ({
        order_item_id: oi.id,
        description: oi.description,
        quantity: oi.quantity_ordered,
        unit_cost: '',
        line_total: 0,
        available_quantity: oi.quantity_ordered,
      })))
    }
  }, [currentEnquiry])

  useEffect(() => {
    if (supplierType === 'external_supplier') {
      const s = suppliers.find((x) => x.id === supplierId)
      setSupplierName(s?.company_name || '')
    } else {
      const v = procurementVendors.find((x) => x.id === supplierId)
      setSupplierName(v?.company_name || v?.trading_name || '')
    }
  }, [supplierId, supplierType, suppliers, procurementVendors])

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => {
      if (i !== idx) return it
      const next = { ...it, [field]: value }
      if (field === 'quantity' || field === 'unit_cost') {
        next.line_total = Number(next.quantity || 0) * Number(next.unit_cost || 0)
      }
      return next
    }))
  }

  const totalCost = items.reduce((sum, it) => sum + Number(it.line_total || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!supplierName) return toast.error('Select a supplier')
    if (items.some((it) => !it.unit_cost)) return toast.error('Enter unit cost for every line')
    setSaving(true)
    const res = await addSupplierQuote({
      enquiry_id: enquiryId,
      supplier_type: supplierType,
      supplier_id: supplierId || null,
      supplier_name: supplierName,
      quote_reference: quoteRef || null,
      valid_until: validUntil || null,
      total_cost: totalCost,
      delivery_cost: Number(deliveryCost || 0),
      lead_time_days: leadTime ? Number(leadTime) : null,
      availability: availability || null,
      notes: notes || null,
      items: items.map((it) => ({
        order_item_id: it.order_item_id,
        description: it.description,
        quantity: Number(it.quantity),
        unit_cost: Number(it.unit_cost),
        line_total: Number(it.line_total),
        available_quantity: it.available_quantity ? Number(it.available_quantity) : null,
      })),
    })
    setSaving(false)
    if (res.success) {
      toast.success('Quote recorded')
      navigate(`/supply-delivery/enquiries/${enquiryId}`)
    } else {
      toast.error(res.error || 'Failed to record quote')
    }
  }

  if (enquiryLoading || !currentEnquiry) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading enquiry...</p>
        </div>
      </div>
    )
  }

  const supplierOptions = supplierType === 'external_supplier' ? suppliers : procurementVendors

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <div className="fixed top-20 right-4 z-30 flex items-center gap-4">
        <div className="neu-inset px-5 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">SD</span>
        </div>
        <button onClick={toggleTheme}
          className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/enquiries" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Enquiries</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to={`/supply-delivery/enquiries/${enquiryId}`}
            className="text-slate-500 hover:text-emerald-600 dark:text-slate-400 font-mono">
            {currentEnquiry.enquiry_number}
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Add Quote</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <FileSearch className="w-8 h-8 text-emerald-600" />
            Add Supplier Quote
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Record a quote from a supplier for enquiry {currentEnquiry.enquiry_number}
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Supplier + metadata card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="neu-raised rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
              Supplier Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Supplier Type
                </label>
                <select
                  value={supplierType}
                  onChange={(e) => { setSupplierType(e.target.value); setSupplierId('') }}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <option value="external_supplier">External Supplier</option>
                  <option value="procurement_vendor">Procurement Vendor (read-only)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Supplier
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <option value="">— select —</option>
                  {supplierOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.company_name}{s.vendor_code ? ` (${s.vendor_code})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Quote Reference
                </label>
                <input
                  value={quoteRef}
                  onChange={(e) => setQuoteRef(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                  placeholder="e.g. SUP-2026-001"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Lead Time (days)
                </label>
                <input
                  type="number" min="0" value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                  placeholder="e.g. 7"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Availability
                </label>
                <input
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. in stock, 7-day lead"
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Delivery Cost (ZAR)
                </label>
                <input
                  type="number" min="0" step="0.01" value={deliveryCost}
                  onChange={(e) => setDeliveryCost(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                placeholder="Optional notes..."
              />
            </div>
          </motion.div>

          {/* Line items card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Line Items
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-28">Qty</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-36">Unit Cost</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-36">Line Total</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-28">Avail.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {items.map((it, idx) => (
                    <tr key={it.order_item_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{it.description}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number" min="0" step="0.001" value={it.quantity}
                          onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                          className="w-full px-2 py-1.5 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number" min="0" step="0.01" value={it.unit_cost}
                          onChange={(e) => updateItem(idx, 'unit_cost', e.target.value)}
                          className="w-full px-2 py-1.5 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-slate-800 dark:text-white">
                        {formatZAR(it.line_total)}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number" min="0" step="0.001" value={it.available_quantity}
                          onChange={(e) => updateItem(idx, 'available_quantity', e.target.value)}
                          className="w-full px-2 py-1.5 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4 items-center">
              <span className="text-sm text-slate-500 dark:text-slate-400">Total Cost</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {formatZAR(totalCost)}
              </span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 font-semibold"
            >
              <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Quote'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/supply-delivery/enquiries/${enquiryId}`)}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold"
            >
              Cancel
            </button>
          </motion.div>
        </form>
      </main>
    </div>
  )
}
