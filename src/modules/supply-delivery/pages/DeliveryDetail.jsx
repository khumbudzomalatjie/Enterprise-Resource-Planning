import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Truck, ArrowRight, PackageCheck,
  FileText, XCircle
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

const NEXT_STATUSES = {
  scheduled: (method) =>
    method === 'ndanduleni_arranged' ? ['collection_pending', 'cancelled'] : ['in_transit', 'cancelled'],
  collection_pending: () => ['collected', 'cancelled'],
  collected: () => ['in_transit', 'cancelled'],
  in_transit: () => ['failed', 'cancelled'],
  failed: () => ['scheduled', 'cancelled'],
  delivered: () => [],
  partially_delivered: () => [],
  cancelled: () => [],
}

const STATUS_BADGES = {
  scheduled: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  collection_pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  collected: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  in_transit: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  partially_delivered: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function DeliveryDetail() {
  const { id } = useParams()
  const { isDark, toggleTheme } = useThemeStore()
  const {
    currentDelivery, deliveryLoading, fetchDelivery,
    advanceDeliveryStatus, completeDelivery, cancelDelivery,
  } = useSupplyDeliveryStore()

  const [busy, setBusy] = useState(false)
  const [podModal, setPodModal] = useState(false)
  const [pod, setPod] = useState({
    recipient_name: '', recipient_contact: '', signature_url: '', photo_url: '', notes: '',
  })

  useEffect(() => { if (id) fetchDelivery(id) }, [id])

  if (deliveryLoading || !currentDelivery) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading delivery...</p>
        </div>
      </div>
    )
  }

  const d = currentDelivery
  const nexts = NEXT_STATUSES[d.status] ? NEXT_STATUSES[d.status](d.method) : []
  const podRecord = (d.sd_delivery_proofs || [])[0]

  const handleAdvance = async (s) => {
    if (busy) return
    if (s === 'cancelled' && !confirm('Cancel this delivery?')) return
    setBusy(true)
    const res = await advanceDeliveryStatus(d.id, s)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed')
    else toast.success(`Status: ${s.replace(/_/g, ' ')}`)
  }

  const submitPOD = async () => {
    if (busy) return
    if (!pod.recipient_name.trim()) return toast.error('Recipient name required')
    setBusy(true)
    const res = await completeDelivery(d.id, pod)
    setBusy(false)
    if (res.success) {
      toast.success(`Delivery completed — order is now ${res.data.replace(/_/g, ' ')}`)
      setPodModal(false)
      setPod({ recipient_name: '', recipient_contact: '', signature_url: '', photo_url: '', notes: '' })
    } else {
      toast.error(res.error || 'Failed to complete delivery')
    }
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/deliveries" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Deliveries</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">{d.delivery_number}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Truck className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{d.delivery_number}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Order {d.sd_orders?.order_number} · <span className="capitalize">{d.method?.replace(/_/g, ' ')}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_BADGES[d.status] || ''}`}>
              {d.status?.replace(/_/g, ' ')}
            </span>
            <button
              onClick={() => window.print()}
              className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-sm flex items-center gap-2"
              title="Print delivery note"
            >
              <FileText className="w-4 h-4" /> Print
            </button>
          </div>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Expected</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(d.expected_delivery_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Actual</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(d.actual_delivery_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Driver</div>
              <div className="text-slate-800 dark:text-white font-medium">{d.driver_name || '—'}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Vehicle</div>
              <div className="text-slate-800 dark:text-white font-medium">{d.vehicle_registration || '—'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Delivery Address</div>
              <div className="text-slate-800 dark:text-white text-sm">{d.delivery_address || '—'}</div>
            </div>
            {d.collection_address && (
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Collection Address</div>
                <div className="text-slate-800 dark:text-white text-sm">{d.collection_address}</div>
              </div>
            )}
          </div>

          {/* Advance buttons */}
          {nexts.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Advance Status</div>
              <div className="flex flex-wrap gap-2">
                {nexts.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleAdvance(s)}
                    disabled={busy}
                    className={`neu-raised neu-btn px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50 transition-colors ${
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

          {/* Complete with POD */}
          {d.status === 'in_transit' && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setPodModal(true)}
                disabled={busy}
                className="neu-raised neu-btn px-5 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 font-semibold"
              >
                <PackageCheck className="w-5 h-5" /> Complete Delivery (POD)
              </button>
            </div>
          )}
        </motion.div>

        {/* Items card */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Items
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty Delivered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {(d.sd_delivery_items || []).map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">
                      {it.sd_order_items?.description || 'Item'}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">
                      {it.quantity_delivered}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* POD record */}
        {podRecord && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="neu-raised rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-4">
              Proof of Delivery
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Recipient</div>
                <div className="text-slate-800 dark:text-white font-medium">{podRecord.recipient_name}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Contact</div>
                <div className="text-slate-800 dark:text-white font-medium">{podRecord.recipient_contact || '—'}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Delivered At</div>
                <div className="text-slate-800 dark:text-white font-medium text-sm">
                  {new Date(podRecord.delivered_at).toLocaleString('en-ZA')}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Notes</div>
                <div className="text-slate-800 dark:text-white font-medium">{podRecord.notes || '—'}</div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* POD modal */}
      {podModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">
              Complete Delivery — Proof of Delivery
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Enter recipient details. Once confirmed, supplier-order quantities and order status will update.
            </p>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Name <span className="text-red-500">*</span>
                </label>
                <input value={pod.recipient_name}
                  onChange={(e) => setPod({ ...pod, recipient_name: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Contact
                </label>
                <input value={pod.recipient_contact}
                  onChange={(e) => setPod({ ...pod, recipient_contact: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Signature URL <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input value={pod.signature_url}
                  onChange={(e) => setPod({ ...pod, signature_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Photo URL <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input value={pod.photo_url}
                  onChange={(e) => setPod({ ...pod, photo_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes
                </label>
                <textarea rows={2} value={pod.notes}
                  onChange={(e) => setPod({ ...pod, notes: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPodModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold text-slate-700 dark:text-slate-200">
                Cancel
              </button>
              <button onClick={submitPOD} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50">
                {busy ? 'Saving...' : 'Complete Delivery'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
