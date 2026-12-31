import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowRight, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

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

const zar = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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
    <tr className="border-t dark:border-gray-700 align-top">
      <td className="px-3 py-2">{item.description}</td>
      <td className="px-3 py-2">{item.quantity_ordered}</td>
      <td className="px-3 py-2">
        <input type="number" min="0" step="0.001" value={confirmed}
          onChange={(e) => setConfirmed(e.target.value)}
          className="neu-inset w-20 px-2 py-1 rounded bg-transparent" />
      </td>
      <td className="px-3 py-2">
        <input type="number" min="0" step="0.001" value={collected}
          onChange={(e) => setCollected(e.target.value)}
          className="neu-inset w-20 px-2 py-1 rounded bg-transparent" />
      </td>
      <td className="px-3 py-2">
        <input type="number" min="0" step="0.001" value={delivered}
          onChange={(e) => setDelivered(e.target.value)}
          className="neu-inset w-20 px-2 py-1 rounded bg-transparent" />
      </td>
      <td className="px-3 py-2">
        <input type="number" min="0" step="0.001" value={cancelled}
          onChange={(e) => setCancelled(e.target.value)}
          className="neu-inset w-20 px-2 py-1 rounded bg-transparent" />
      </td>
      <td className="px-3 py-2 font-mono">{zar(item.unit_cost)}</td>
      <td className="px-3 py-2 font-mono">{zar(item.line_total)}</td>
      <td className="px-3 py-2">
        <button
          onClick={save} disabled={busy}
          className="text-xs px-2 py-1 rounded bg-[#0D5F89] text-white flex items-center gap-1 disabled:opacity-50"
        >
          <Save className="w-3 h-3" /> Save
        </button>
      </td>
    </tr>
  )
}

export default function SupplierOrderDetail() {
  const { id } = useParams()
  const { isDark } = useThemeStore()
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
      <div className={isDark ? 'dark' : ''}>
        <Navbar />
        <div className="text-center py-12 text-gray-500">Loading…</div>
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
    else toast.success(`Status: ${s}`)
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/supplier-orders" className="hover:underline">Supplier Orders</Link>
            <ChevronRight className="w-4 h-4" />
            <span>{so.supplier_order_number}</span>
          </div>

          <div className="neu-raised rounded-xl p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold font-mono">{so.supplier_order_number}</h1>
                <p className="text-sm text-gray-500">
                  {so.supplier_name} · {so.supplier_type?.replace(/_/g, ' ')} · Order {so.sd_orders?.order_number}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-sm bg-[#0D5F89] text-white capitalize self-start">
                {so.status}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
              <div><div className="text-gray-500">Supplier order date</div><div>{so.supplier_order_date || '—'}</div></div>
              <div><div className="text-gray-500">Expected delivery</div><div>{so.expected_delivery_date || '—'}</div></div>
              <div><div className="text-gray-500">Total cost</div><div className="font-semibold">{zar(so.total_cost)}</div></div>
              <div><div className="text-gray-500">Delivery cost</div><div>{zar(so.delivery_cost)}</div></div>
            </div>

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
                      {s} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="neu-raised rounded-xl overflow-x-auto">
            <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Items — fulfilment quantities</div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                <tr>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2">Ordered</th>
                  <th className="px-3 py-2">Confirmed</th>
                  <th className="px-3 py-2">Collected</th>
                  <th className="px-3 py-2">Delivered</th>
                  <th className="px-3 py-2">Cancelled</th>
                  <th className="px-3 py-2">Unit cost</th>
                  <th className="px-3 py-2">Line total</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {(so.sd_supplier_order_items || []).map((it) => (
                  <LineRow key={it.id} item={it} onSave={handleSaveLine} busy={busy} />
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
