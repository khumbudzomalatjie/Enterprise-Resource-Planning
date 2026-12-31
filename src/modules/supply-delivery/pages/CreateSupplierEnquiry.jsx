import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

export default function CreateSupplierEnquiry() {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { orders, ordersLoading, fetchOrders, createEnquiry } = useSupplyDeliveryStore()
  const [orderId, setOrderId] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchOrders() }, [])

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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/enquiries" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Enquiries</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">New</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <FileSearch className="w-8 h-8 text-emerald-600" />
            New Supplier Enquiry
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Create an enquiry from a confirmed order to gather supplier quotes
          </p>
        </motion.div>

        <motion.form onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 space-y-5">

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Order
            </label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
              disabled={ordersLoading}
            >
              <option value="">{ordersLoading ? 'Loading orders...' : 'Select a confirmed order'}</option>
              {eligibleOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order_number} — {formatZAR(o.total_amount)}
                </option>
              ))}
            </select>
            {eligibleOrders.length === 0 && !ordersLoading && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                No orders in confirmed/sourcing status. Confirm an order first.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
              placeholder="Any special sourcing instructions..."
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || !orderId}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 font-semibold"
            >
              <Save className="w-5 h-5" /> {saving ? 'Creating...' : 'Create Enquiry'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/supply-delivery/enquiries')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      </main>
    </div>
  )
}
