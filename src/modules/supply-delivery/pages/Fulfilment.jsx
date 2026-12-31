import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Package, Clock, CheckCircle2, XCircle, Undo2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const APPROVAL_COLORS = {
  pending:   'bg-amber-100 text-amber-700',
  approved:  'bg-emerald-100 text-emerald-700',
  rejected:  'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-600',
}

export default function Fulfilment({ initialTab = 'overview' }) {
  const { isDark } = useThemeStore()
  const {
    fulfilment, fulfilmentLoading, fetchFulfilment,
    partialApprovals, partialApprovalsLoading, fetchPartialApprovals,
    requestPartialApproval, respondPartialApproval, withdrawPartialApproval,
  } = useSupplyDeliveryStore()

  const [tab, setTab] = useState(initialTab)
  const [reqModal, setReqModal] = useState(null) // { row }
  const [reqQty, setReqQty] = useState('')
  const [availQty, setAvailQty] = useState('')
  const [respModal, setRespModal] = useState(null) // { approval, decision }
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Fulfilment</span>
          </div>

          <h1 className="text-2xl font-bold mb-4">Fulfilment &amp; Approvals</h1>

          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setTab('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                tab === 'overview' ? 'bg-[#0D5F89] text-white' : 'neu-raised'
              }`}
            >
              Fulfilment Overview
            </button>
            <button
              onClick={() => setTab('approvals')}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                tab === 'approvals' ? 'bg-[#0D5F89] text-white' : 'neu-raised'
              }`}
            >
              Partial Approvals
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-xs bg-amber-500 text-white">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {tab === 'overview' && (
            <>
              {fulfilmentLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : fulfilment.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  <Package className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  No order lines yet. Create an order first.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Order</th>
                        <th className="px-3 py-2">Item</th>
                        <th className="px-3 py-2 text-right">Ordered</th>
                        <th className="px-3 py-2 text-right">Confirmed</th>
                        <th className="px-3 py-2 text-right">Collected</th>
                        <th className="px-3 py-2 text-right">Delivered</th>
                        <th className="px-3 py-2 text-right">Cancelled</th>
                        <th className="px-3 py-2 text-right">Outstanding</th>
                        <th className="px-3 py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fulfilment.map((row) => {
                        const canRequest =
                          Number(row.qty_outstanding) > 0 &&
                          Number(row.pending_approvals) === 0 &&
                          !['cancelled', 'closed'].includes(row.order_status)
                        return (
                          <tr key={row.order_item_id} className="border-t dark:border-gray-700">
                            <td className="px-3 py-2 font-mono">
                              <Link to={`/supply-delivery/orders/${row.order_id}`} className="hover:underline">
                                {row.order_number}
                              </Link>
                            </td>
                            <td className="px-3 py-2">{row.description}</td>
                            <td className="px-3 py-2 text-right">{row.quantity_ordered}</td>
                            <td className="px-3 py-2 text-right">{row.qty_confirmed}</td>
                            <td className="px-3 py-2 text-right">{row.qty_collected}</td>
                            <td className="px-3 py-2 text-right">{row.qty_delivered}</td>
                            <td className="px-3 py-2 text-right">{row.qty_cancelled}</td>
                            <td className="px-3 py-2 text-right font-semibold">
                              {row.qty_outstanding}
                            </td>
                            <td className="px-3 py-2">
                              {Number(row.pending_approvals) > 0 ? (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                  pending approval
                                </span>
                              ) : canRequest ? (
                                <button
                                  onClick={() => openRequest(row)}
                                  className="text-xs px-2 py-1 rounded bg-[#0D5F89] text-white hover:opacity-90"
                                >
                                  Request partial
                                </button>
                              ) : Number(row.qty_outstanding) <= 0 ? (
                                <span className="text-xs text-emerald-600">complete</span>
                              ) : (
                                <span className="text-xs text-gray-400">—</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {tab === 'approvals' && (
            <>
              {partialApprovalsLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : partialApprovals.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  No partial-delivery approvals yet.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Order</th>
                        <th className="px-3 py-2">Item</th>
                        <th className="px-3 py-2 text-right">Requested</th>
                        <th className="px-3 py-2 text-right">Available</th>
                        <th className="px-3 py-2 text-right">Outstanding</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partialApprovals.map((a) => (
                        <tr key={a.id} className="border-t dark:border-gray-700">
                          <td className="px-3 py-2 font-mono">
                            {a.sd_orders?.order_number || '—'}
                          </td>
                          <td className="px-3 py-2">
                            {a.sd_order_items?.description || '—'}
                          </td>
                          <td className="px-3 py-2 text-right">{a.requested_quantity}</td>
                          <td className="px-3 py-2 text-right">{a.available_quantity}</td>
                          <td className="px-3 py-2 text-right">{a.outstanding_quantity}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${APPROVAL_COLORS[a.status] || ''}`}>
                              {a.status}
                            </span>
                            {a.customer_response_notes && (
                              <div className="text-xs text-gray-500 mt-1">{a.customer_response_notes}</div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {a.status === 'pending' ? (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => openRespond(a, 'approved')}
                                  className="text-xs px-2 py-1 rounded bg-emerald-600 text-white flex items-center gap-1"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve
                                </button>
                                <button
                                  onClick={() => openRespond(a, 'rejected')}
                                  className="text-xs px-2 py-1 rounded bg-red-600 text-white flex items-center gap-1"
                                >
                                  <XCircle className="w-3 h-3" /> Reject
                                </button>
                                <button
                                  onClick={() => handleWithdraw(a)}
                                  className="text-xs px-2 py-1 rounded border flex items-center gap-1"
                                >
                                  <Undo2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* Request modal */}
      {reqModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="neu-raised rounded-xl p-6 w-full max-w-md bg-[#0f172a] text-white">
            <h2 className="text-lg font-semibold mb-1">Request Partial Delivery</h2>
            <p className="text-sm text-gray-400 mb-4">
              {reqModal.order_number} — {reqModal.description} (outstanding: {reqModal.qty_outstanding})
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Supplier available quantity</label>
                <input
                  type="number" min="0" step="0.001" value={availQty}
                  onChange={(e) => setAvailQty(e.target.value)}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Quantity customer can accept now</label>
                <input
                  type="number" min="0" step="0.001" value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-5">
              <button onClick={() => setReqModal(null)} className="neu-raised px-4 py-2 rounded-lg text-sm">
                Cancel
              </button>
              <button
                onClick={submitRequest} disabled={busy}
                className="neu-raised px-4 py-2 rounded-lg text-sm bg-[#0D5F89] text-white disabled:opacity-50"
              >
                {busy ? 'Sending…' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Respond modal */}
      {respModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="neu-raised rounded-xl p-6 w-full max-w-md bg-[#0f172a] text-white">
            <h2 className="text-lg font-semibold mb-1 capitalize">
              {respModal.decision === 'approved' ? 'Approve' : 'Reject'} Partial Delivery
            </h2>
            <p className="text-sm text-gray-400 mb-4">
              {respModal.approval.sd_orders?.order_number} — {respModal.approval.sd_order_items?.description}
              {' '}(requested: {respModal.approval.requested_quantity})
            </p>
            <label className="block text-sm mb-1">Customer response notes</label>
            <textarea
              rows={3} value={respNotes} onChange={(e) => setRespNotes(e.target.value)}
              className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
              placeholder={respModal.decision === 'rejected' ? 'Reason for rejection…' : 'Optional notes…'}
            />
            <div className="flex gap-2 justify-end mt-5">
              <button onClick={() => setRespModal(null)} className="neu-raised px-4 py-2 rounded-lg text-sm">
                Cancel
              </button>
              <button
                onClick={submitRespond} disabled={busy}
                className={`neu-raised px-4 py-2 rounded-lg text-sm text-white disabled:opacity-50 ${
                  respModal.decision === 'approved' ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              >
                {busy ? 'Saving…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
