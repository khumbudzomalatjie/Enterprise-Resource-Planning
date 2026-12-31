import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, ClipboardList, ArrowRight, Save
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

const NEXT_STATUSES = {
  draft: ['sent', 'cancelled'],
  sent: ['awaiting_confirmation', 'confirmed', 'cancelled'],
  awaiting_confirmation: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'ready', 'cancelled'],
  processing: ['ready', 'dispatched', 'cancelled'],
  ready: ['dispatched', 'cancelled'],
  dispatched: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const STATUS_BADGES = {
  draft: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  awaiting_confirmation: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  confirmed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  processing: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  ready: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
  dispatched: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

function LineRow({ item, onSave, busy }) {
  const [confirmed, setConfirmed] = useState(item.quantity_confirmed ?? '')
  const [collected, setCollected] = useState(item.quantity_collected ?? '')
  const [delivered, setDelivered] = useState(item.quantity_delivered ?? '')
  const [cancelled, setCancelled] = useState(item.quantity_cancelled ?? '')

  const save = () => onSave(item.id, {
    quantity_confirmed: confirmed === '' ? null : Number(confirmed),
    quantity_collected: collected === '' ? null : Number(collected),
    quantity_delivered: Number(delivered || 0),
    quantity_cancelled: Number(cancelled || 0),
  })

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors align-top">
      <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{item.description}</td>
      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{item.quantity_ordered}</td>
      <td className="px-4 py-3">
        <input type="number" min="0" step="0.001" value={confirmed}
          onChange={(e) => setConfirmed(e.target.value)}
          className="w-20 px-2 py-1 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
      </td>
      <td className="px-4 py-3">
        <input type="number" min="0" step="0.001" value={collected}
          onChange={(e) => setCollected(e.target.value)}
          className="w-20 px-2 py-1 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
      </td>
      <td className="px-4 py-3">
        <input type="number" min="0" step="0.001" value={delivered}
          onChange={(e) => setDelivered(e.target.value)}
          className="w-20 px-2 py-1 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
      </td>
      <td className="px-4 py-3">
        <input type="number" min="0" step="0.001" value={cancelled}
          onChange={(e) => setCancelled(e.target.value)}
          className="w-20 px-2 py-1 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
      </td>
      <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(item.unit_cost)}</td>
      <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-slate-800 dark:text-white">{formatZAR(item.line_total)}</td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={save} disabled={busy}
          className="neu-raised neu-btn px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-medium flex items-center gap-1 disabled:opacity-50 ml-auto">
          <Save className="w-3 h-3" /> Save
        </button>
      </td>
    </tr>
  )
}

export default function SupplierOrderDetail() {
  const { id } = useParams()
  const { isDark, toggleTheme } = useThemeStore()
  const {
    currentSupplierOrder, supplierOrderLoading,
    fetchSupplierOrder, advanceSupplierOrderStatus,
    updateSupplierOrderItemQuantities,
  } = useSupplyDeliveryStore()
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (id) fetchSupplierOrder(id) }, [id])

  const so = currentSupplierOrder

  if (supplierOrderLoading || !so) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading supplier order...</p>
        </div>
      </div>
    )
  }

  const nexts = NEXT_STATUSES[so.status] || []

  const handleAdvance = async (s) => {
    if (busy) return
    if (s === 'cancelled' && !confirm('Cancel this supplier order?')) return
    setBusy(true)
    const res = await advanceSupplierOrderStatus(so.id, s)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to advance')
    else toast.success(`Status: ${s.replace(/_/g, ' ')}`)
  }

  const handleSaveLine = async (itemId, q) => {
    if (busy) return
    setBusy(true)
    const res = await updateSupplierOrderItemQuantities(itemId, q)
    if (res.success) {
      toast.success('Line updated')
      await fetchSupplierOrder(id)
    } else {
      toast.error(res.error || 'Failed to update line')
    }
    setBusy(false)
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
          <Link to="/supply-delivery/supplier-orders" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supplier Orders</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">{so.supplier_order_number}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <ClipboardList className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{so.supplier_order_number}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {so.supplier_name} · {so.supplier_type?.replace(/_/g, ' ')} · Order {so.sd_orders?.order_number}
            </p>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_BADGES[so.status] || ''}`}>
            {so.status?.replace(/_/g, ' ')}
          </span>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Order Date</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(so.supplier_order_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Expected Delivery</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(so.expected_delivery_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Total Cost</div>
              <div className="text-slate-800 dark:text-white font-semibold">{formatZAR(so.total_cost)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Delivery Cost</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatZAR(so.delivery_cost)}</div>
            </div>
          </div>

          {nexts.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Advance Status</div>
              <div className="flex flex-wrap gap-2">
                {nexts.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleAdvance(s)}
                    disabled={busy}
                    className={`neu-raised neu-btn px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50 transition-colors ${
                      s === 'cancelled'
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {s.replace(/_/g, ' ')} <ArrowRight className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Line items */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Items · Fulfilment Quantities
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Ordered</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Confirmed</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Collected</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Delivered</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Cancelled</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Unit Cost</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Line Total</th>
                  <th className="text-right px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {(so.sd_supplier_order_items || []).map((it) => (
                  <LineRow key={it.id} item={it} onSave={handleSaveLine} busy={busy} />
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
