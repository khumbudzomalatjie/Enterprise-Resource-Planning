import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, PackageCheck,
  Clock, CheckCircle2, XCircle, Undo2, Package
} from 'lucide-react'

const APPROVAL_BADGES = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  withdrawn: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400',
}

export default function Fulfilment({ initialTab = 'overview' }) {
  const { isDark, toggleTheme } = useThemeStore()
  const {
    fulfilment, fulfilmentLoading, fetchFulfilment,
    partialApprovals, partialApprovalsLoading, fetchPartialApprovals,
    requestPartialApproval, respondPartialApproval, withdrawPartialApproval,
  } = useSupplyDeliveryStore()

  const [tab, setTab] = useState(initialTab)
  const [reqModal, setReqModal] = useState(null)
  const [reqQty, setReqQty] = useState('')
  const [availQty, setAvailQty] = useState('')
  const [respModal, setRespModal] = useState(null)
  const [respNotes, setRespNotes] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { fetchFulfilment() }, [])
  useEffect(() => { if (tab === 'approvals') fetchPartialApprovals() }, [tab])

  const openRequest = (row) => {
    setReqModal(row)
    setReqQty(String(row.qty_outstanding))
    setAvailQty(String(row.qty_outstanding))
  }

  const submitRequest = async () => {
    if (busy) return
    const rq = Number(reqQty)
    const aq = Number(availQty)
    if (!rq || rq <= 0) return toast.error('Requested quantity must be > 0')
    if (!aq || aq <= 0) return toast.error('Available quantity must be > 0')
    if (rq > aq) return toast.error('Requested cannot exceed available')
    setBusy(true)
    const res = await requestPartialApproval({
      order_item_id: reqModal.order_item_id,
      requested_quantity: rq,
      available_quantity: aq,
    })
    setBusy(false)
    if (res.success) {
      toast.success('Partial-delivery approval requested')
      setReqModal(null)
    } else {
      toast.error(res.error || 'Failed to request')
    }
  }

  const openRespond = (approval, decision) => {
    setRespModal({ approval, decision })
    setRespNotes('')
  }

  const submitRespond = async () => {
    if (busy) return
    setBusy(true)
    const res = await respondPartialApproval(respModal.approval.id, respModal.decision, respNotes)
    setBusy(false)
    if (res.success) {
      toast.success(`Approval ${respModal.decision}`)
      setRespModal(null)
    } else {
      toast.error(res.error || 'Failed to respond')
    }
  }

  const handleWithdraw = async (a) => {
    if (!confirm('Withdraw this approval request?')) return
    setBusy(true)
    const res = await withdrawPartialApproval(a.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to withdraw')
    else toast.success('Withdrawn')
  }

  const pendingCount = partialApprovals.filter((a) => a.status === 'pending').length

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
          <span className="text-slate-800 dark:text-white font-medium">Fulfilment</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <PackageCheck className="w-8 h-8 text-emerald-600" />
            Fulfilment &amp; Approvals
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Line-by-line fulfilment tracking and partial-delivery approvals
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setTab('overview')}
            className={`neu-raised neu-btn px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              tab === 'overview'
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
            }`}
          >
            <Package className="w-4 h-4" /> Fulfilment Overview
          </button>
          <button
            onClick={() => setTab('approvals')}
            className={`neu-raised neu-btn px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              tab === 'approvals'
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
            }`}
          >
            <Clock className="w-4 h-4" /> Partial Approvals
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-xs bg-amber-500 text-white font-bold">
                {pendingCount}
              </span>
            )}
          </button>
        </motion.div>

        {/* Overview tab */}
        {tab === 'overview' && (
          <>
            {fulfilmentLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading fulfilment...</p>
              </div>
            ) : fulfilment.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <Package className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No order lines yet</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">
                  Create an order first — fulfilment appears as supplier orders are placed
                </p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Order</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Item</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Ordered</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Confirmed</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Collected</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Delivered</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Cancelled</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Outstanding</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {fulfilment.map((row) => {
                        const canRequest =
                          Number(row.qty_outstanding) > 0 &&
                          Number(row.pending_approvals) === 0 &&
                          !['cancelled', 'closed'].includes(row.order_status)
                        return (
                          <tr key={row.order_item_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                            <td className="px-4 py-3 text-sm font-mono">
                              <Link to={`/supply-delivery/orders/${row.order_id}`}
                                className="text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400">
                                {row.order_number}
                              </Link>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{row.description}</td>
                            <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{row.quantity_ordered}</td>
                            <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{row.qty_confirmed}</td>
                            <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{row.qty_collected}</td>
                            <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{row.qty_delivered}</td>
                            <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{row.qty_cancelled}</td>
                            <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">
                              {row.qty_outstanding}
                            </td>
                            <td className="px-4 py-3">
                              {Number(row.pending_approvals) > 0 ? (
                                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 font-medium">
                                  pending approval
                                </span>
                              ) : canRequest ? (
                                <button
                                  onClick={() => openRequest(row)}
                                  className="neu-raised neu-btn text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-medium"
                                >
                                  Request partial
                                </button>
                              ) : Number(row.qty_outstanding) <= 0 ? (
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">complete</span>
                              ) : (
                                <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* Approvals tab */}
        {tab === 'approvals' && (
          <>
            {partialApprovalsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading approvals...</p>
              </div>
            ) : partialApprovals.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <Clock className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No partial-delivery approvals</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">
                  Request one from the Fulfilment Overview tab when a partial delivery is needed
                </p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Order</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Item</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Requested</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Available</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Outstanding</th>
                        <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Status</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {partialApprovals.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-mono text-slate-700 dark:text-slate-300">
                            {a.sd_orders?.order_number || '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">
                            {a.sd_order_items?.description || '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{a.requested_quantity}</td>
                          <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{a.available_quantity}</td>
                          <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{a.outstanding_quantity}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${APPROVAL_BADGES[a.status] || ''}`}>
                              {a.status}
                            </span>
                            {a.customer_response_notes && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                {a.customer_response_notes}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {a.status === 'pending' ? (
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => openRespond(a, 'approved')}
                                  className="neu-raised neu-btn text-xs px-2 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1 font-medium"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve
                                </button>
                                <button
                                  onClick={() => openRespond(a, 'rejected')}
                                  className="neu-raised neu-btn text-xs px-2 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-1 font-medium"
                                >
                                  <XCircle className="w-3 h-3" /> Reject
                                </button>
                                <button
                                  onClick={() => handleWithdraw(a)}
                                  className="neu-raised neu-btn text-xs px-2 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                                  title="Withdraw"
                                >
                                  <Undo2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        )}
      </main>

      {/* Request modal */}
      {reqModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Request Partial Delivery</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {reqModal.order_number} — {reqModal.description} (outstanding: {reqModal.qty_outstanding})
            </p>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Supplier available quantity
                </label>
                <input
                  type="number" min="0" step="0.001" value={availQty}
                  onChange={(e) => setAvailQty(e.target.value)}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Quantity customer can accept now
                </label>
                <input
                  type="number" min="0" step="0.001" value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReqModal(null)}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold text-slate-700 dark:text-slate-200">
                Cancel
              </button>
              <button onClick={submitRequest} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50">
                {busy ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Respond modal */}
      {respModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1 capitalize">
              {respModal.decision === 'approved' ? 'Approve' : 'Reject'} Partial Delivery
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {respModal.approval.sd_orders?.order_number} — {respModal.approval.sd_order_items?.description}
              {' '}(requested: {respModal.approval.requested_quantity})
            </p>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Customer response notes
            </label>
            <textarea
              rows={3} value={respNotes} onChange={(e) => setRespNotes(e.target.value)}
              className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300 mb-4"
              placeholder={respModal.decision === 'rejected' ? 'Reason for rejection...' : 'Optional notes...'}
            />
            <div className="flex gap-3">
              <button onClick={() => setRespModal(null)}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold text-slate-700 dark:text-slate-200">
                Cancel
              </button>
              <button onClick={submitRespond} disabled={busy}
                className={`flex-1 py-3 rounded-xl text-white font-semibold disabled:opacity-50 ${
                  respModal.decision === 'approved'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}>
                {busy ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
