import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowRight, PackageCheck, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const NEXT_STATUSES = {
  scheduled:          (method) =>
    method === 'ndanduleni_arranged' ? ['collection_pending', 'cancelled'] : ['in_transit', 'cancelled'],
  collection_pending: () => ['collected', 'cancelled'],
  collected:          () => ['in_transit', 'cancelled'],
  in_transit:         () => ['failed', 'cancelled'],  // 'delivered' handled by POD flow
  failed:             () => ['scheduled', 'cancelled'],
  delivered:          () => [],
  partially_delivered: () => [],
  cancelled:          () => [],
}

export default function DeliveryDetail() {
  const { id } = useParams()
  const { isDark } = useThemeStore()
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

  const d = currentDelivery
  if (deliveryLoading || !d) {
    return (
      <div className={isDark ? 'dark' : ''}>
        <Navbar />
        <div className="text-center py-12 text-gray-500">Loading…</div>
      </div>
    )
  }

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

  const handleCancel = async () => {
    if (busy) return
    if (!confirm('Cancel this delivery?')) return
    setBusy(true)
    const res = await cancelDelivery(d.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed')
    else toast.success('Delivery cancelled')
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/deliveries" className="hover:underline">Deliveries</Link>
            <ChevronRight className="w-4 h-4" />
            <span>{d.delivery_number}</span>
          </div>

          <div className="neu-raised rounded-xl p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold font-mono">{d.delivery_number}</h1>
                <p className="text-sm text-gray-500">
                  Order {d.sd_orders?.order_number} · <span className="capitalize">{d.method?.replace(/_/g, ' ')}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-sm bg-[#0D5F89] text-white capitalize">
                  {d.status?.replace(/_/g, ' ')}
                </span>
                <button
                  onClick={() => window.print()}
                  className="neu-raised p-2 rounded-lg"
                  title="Print delivery note"
                >
                  <FileText className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
              <div><div className="text-gray-500">Expected</div><div>{d.expected_delivery_date || '—'}</div></div>
              <div><div className="text-gray-500">Actual</div><div>{d.actual_delivery_date || '—'}</div></div>
              <div><div className="text-gray-500">Driver</div><div>{d.driver_name || '—'}</div></div>
              <div><div className="text-gray-500">Vehicle</div><div>{d.vehicle_registration || '—'}</div></div>
              <div className="col-span-2"><div className="text-gray-500">Delivery address</div><div>{d.delivery_address || '—'}</div></div>
              {d.collection_address && (
                <div className="col-span-2"><div className="text-gray-500">Collection address</div><div>{d.collection_address}</div></div>
              )}
            </div>

            {/* Advance status buttons */}
            {nexts.length > 0 && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700">
                <div className="text-xs text-gray-500 mb-2">Advance status</div>
                <div className="flex flex-wrap gap-2">
                  {nexts.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleAdvance(s)}
                      disabled={busy}
                      className={`neu-raised px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 disabled:opacity-50 ${
                        s === 'cancelled' ? 'text-red-600' : 'bg-[#0D5F89] text-white'
                      }`}
                    >
                      {s.replace(/_/g, ' ')} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Complete with POD */}
            {d.status === 'in_transit' && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700">
                <button
                  onClick={() => setPodModal(true)}
                  disabled={busy}
                  className="neu-raised px-4 py-2 rounded-lg bg-emerald-600 text-white flex items-center gap-2 disabled:opacity-50"
                >
                  <PackageCheck className="w-4 h-4" /> Complete Delivery (POD)
                </button>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="neu-raised rounded-xl overflow-hidden mb-6">
            <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Items</div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                <tr>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2 text-right">Qty delivered</th>
                </tr>
              </thead>
              <tbody>
                {(d.sd_delivery_items || []).map((it) => (
                  <tr key={it.id} className="border-t dark:border-gray-700">
                    <td className="px-3 py-2">{it.sd_order_items?.description || 'Item'}</td>
                    <td className="px-3 py-2 text-right">{it.quantity_delivered}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* POD record */}
          {podRecord && (
            <div className="neu-raised rounded-xl p-5">
              <div className="font-semibold mb-2">Proof of Delivery</div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><div className="text-gray-500">Recipient</div><div>{podRecord.recipient_name}</div></div>
                <div><div className="text-gray-500">Contact</div><div>{podRecord.recipient_contact || '—'}</div></div>
                <div><div className="text-gray-500">Delivered at</div><div>{new Date(podRecord.delivered_at).toLocaleString('en-ZA')}</div></div>
                <div><div className="text-gray-500">Notes</div><div>{podRecord.notes || '—'}</div></div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* POD modal */}
      {podModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="neu-raised rounded-xl p-6 w-full max-w-md bg-[#0f172a] text-white">
            <h2 className="text-lg font-semibold mb-1">Complete Delivery — Proof of Delivery</h2>
            <p className="text-sm text-gray-400 mb-4">
              Enter recipient details. Once confirmed, supplier-order quantities and order status will update.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Recipient name *</label>
                <input value={pod.recipient_name}
                  onChange={(e) => setPod({ ...pod, recipient_name: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Recipient contact</label>
                <input value={pod.recipient_contact}
                  onChange={(e) => setPod({ ...pod, recipient_contact: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Signature URL (optional)</label>
                <input value={pod.signature_url}
                  onChange={(e) => setPod({ ...pod, signature_url: e.target.value })}
                  placeholder="https://…"
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Photo URL (optional)</label>
                <input value={pod.photo_url}
                  onChange={(e) => setPod({ ...pod, photo_url: e.target.value })}
                  placeholder="https://…"
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Notes</label>
                <textarea rows={2} value={pod.notes}
                  onChange={(e) => setPod({ ...pod, notes: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-5">
              <button onClick={() => setPodModal(false)} className="neu-raised px-4 py-2 rounded-lg text-sm">
                Cancel
              </button>
              <button onClick={submitPOD} disabled={busy}
                className="neu-raised px-4 py-2 rounded-lg text-sm bg-emerald-600 text-white disabled:opacity-50">
                {busy ? 'Saving…' : 'Complete Delivery'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
