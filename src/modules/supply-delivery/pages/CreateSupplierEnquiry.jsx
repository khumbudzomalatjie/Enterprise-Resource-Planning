import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import { useThemeStore } from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

export default function CreateSupplierEnquiry() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const { orders, ordersLoading, fetchOrders, createEnquiry } = useSupplyDeliveryStore()
  const [orderId, setOrderId] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Only orders eligible for sourcing
    fetchOrders()
  }, [])

  const eligibleOrders = (orders || []).filter((o) =>
    ['confirmed', 'sourcing', 'in_fulfilment'].includes(o.status)
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!orderId) return toast.error('Select an order')
    setSaving(true)
    const res = await createEnquiry({ order_id: orderId, notes })
    setSaving(false)
    if (res.success) {
      toast.success(`Enquiry ${res.data.enquiry_number} created`)
      navigate(`/supply-delivery/enquiries/${res.data.id}`)
    } else {
      toast.error(res.error || 'Failed to create enquiry')
    }
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/enquiries" className="hover:underline">Enquiries</Link>
            <ChevronRight className="w-4 h-4" />
            <span>New</span>
          </div>

          <h1 className="text-2xl font-bold mb-6">New Supplier Enquiry</h1>

          <form onSubmit={handleSubmit} className="neu-raised rounded-xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1">Order</label>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                disabled={ordersLoading}
              >
                <option value="">{ordersLoading ? 'Loading orders…' : 'Select a confirmed order'}</option>
                {eligibleOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.order_number} — R {Number(o.total_amount || 0).toLocaleString('en-ZA')}
                  </option>
                ))}
              </select>
              {eligibleOrders.length === 0 && !ordersLoading && (
                <p className="text-xs text-amber-600 mt-1">
                  No orders in confirmed/sourcing status. Confirm an order first.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                placeholder="Any special sourcing instructions…"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving || !orderId}
                className="neu-raised px-5 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? 'Creating…' : 'Create Enquiry'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/supply-delivery/enquiries')}
                className="neu-raised px-5 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
