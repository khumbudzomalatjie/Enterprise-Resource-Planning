import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileSearch, Plus, Trash2, ShoppingCart, CheckCircle2
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

export default function EnquiryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const {
    currentEnquiry, enquiryLoading, fetchEnquiry,
    selectQuote, deleteQuote, createSupplierOrderFromQuote,
  } = useSupplyDeliveryStore()

  const [busy, setBusy] = useState(false)

  useEffect(() => { if (id) fetchEnquiry(id) }, [id])

  const quotes = currentEnquiry?.sd_supplier_quotes || []
  const selected = quotes.find((q) => q.is_selected)
  const orderItems = currentEnquiry?.sd_orders?.sd_order_items || []

  const comparisonRows = useMemo(() => {
    return orderItems.map((oi) => {
      const row = { item: oi, quotes: {} }
      quotes.forEach((q) => {
        const qi = (q.sd_supplier_quote_items || []).find((x) => x.order_item_id === oi.id)
        row.quotes[q.id] = qi || null
      })
      return row
    })
  }, [orderItems, quotes])

  const handleSelect = async (q) => {
    if (busy) return
    setBusy(true)
    const res = await selectQuote(id, q.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to select quote')
    else toast.success('Quote selected')
  }

  const handleDelete = async (q) => {
    if (!confirm(`Delete quote from ${q.supplier_name}?`)) return
    setBusy(true)
    const res = await deleteQuote(q.id, id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to delete quote')
    else toast.success('Quote deleted')
  }

  const handleCreateSupplierOrder = async () => {
    if (!selected) return
    if (!confirm(`Create supplier order from ${selected.supplier_name}?`)) return
    setBusy(true)
    const res = await createSupplierOrderFromQuote(selected.id)
    setBusy(false)
    if (res.success) {
      toast.success('Supplier order created')
      navigate(`/supply-delivery/supplier-orders/${res.data}`)
    } else {
      toast.error(res.error || 'Failed to create supplier order')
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/enquiries" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Enquiries</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">{currentEnquiry.enquiry_number}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <FileSearch className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{currentEnquiry.enquiry_number}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Order {currentEnquiry.sd_orders?.order_number} · {quotes.length} quotes
              {selected && <> · <span className="text-emerald-600 dark:text-emerald-400 font-semibold">selected: {selected.supplier_name}</span></>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate(`/supply-delivery/enquiries/${id}/quotes/new`)}
              className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Quote
            </button>
            {selected && (
              <button
                onClick={handleCreateSupplierOrder}
                disabled={busy}
                className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm flex items-center gap-2 disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" /> Create Supplier Order
              </button>
            )}
          </div>
        </motion.div>

        {/* Quote cards */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {quotes.map((q) => (
            <div
              key={q.id}
              className={`neu-raised rounded-2xl p-5 relative ${q.is_selected ? 'ring-2 ring-emerald-500' : ''}`}
            >
              {q.is_selected && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 absolute top-3 right-3" />
              )}
              <h3 className="font-semibold text-slate-800 dark:text-white">{q.supplier_name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 capitalize">
                {q.supplier_type?.replace(/_/g, ' ')}
                {q.quote_reference && ` · ${q.quote_reference}`}
              </p>
              <div className="text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Total</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{formatZAR(q.total_cost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Delivery</span>
                  <span className="text-slate-700 dark:text-slate-300">{formatZAR(q.delivery_cost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Lead time</span>
                  <span className="text-slate-700 dark:text-slate-300">{q.lead_time_days ?? '—'} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Available</span>
                  <span className="text-slate-700 dark:text-slate-300">{q.availability || '—'}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2 mt-2 font-semibold">
                  <span className="text-slate-800 dark:text-white">Grand total</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {formatZAR(Number(q.total_cost || 0) + Number(q.delivery_cost || 0))}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                {!q.is_selected && (
                  <button
                    onClick={() => handleSelect(q)}
                    disabled={busy}
                    className="neu-raised neu-btn flex-1 text-xs px-2 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 font-medium"
                  >
                    Select
                  </button>
                )}
                <button
                  onClick={() => handleDelete(q)}
                  disabled={busy}
                  className="neu-raised neu-btn text-xs px-3 py-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Comparison table */}
        {quotes.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Line-by-line Comparison
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Item</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty</th>
                    {quotes.map((q) => (
                      <th key={q.id} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {q.supplier_name}{q.is_selected ? ' ✓' : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {comparisonRows.map(({ item, quotes: byQuote }) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{item.description}</td>
                      <td className="px-4 py-3 text-sm text-center text-slate-700 dark:text-slate-300">{item.quantity_ordered}</td>
                      {quotes.map((q) => {
                        const qi = byQuote[q.id]
                        return (
                          <td key={q.id} className="px-4 py-3 text-sm">
                            {qi ? (
                              <div>
                                <div className="font-mono text-slate-800 dark:text-white">{formatZAR(qi.unit_cost)}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  avail: {qi.available_quantity ?? '—'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {quotes.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <FileSearch className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No supplier quotes yet</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">
              Add a quote to compare suppliers side-by-side
            </p>
            <button
              onClick={() => navigate(`/supply-delivery/enquiries/${id}/quotes/new`)}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
              <Plus className="w-5 h-5" /><span>Add First Quote</span>
            </button>
          </motion.div>
        )}
      </main>
    </div>
  )
}
