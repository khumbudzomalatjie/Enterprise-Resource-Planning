import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Truck, Plus } from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const STATUS_COLORS = {
  scheduled:            'bg-gray-100 text-gray-700',
  collection_pending:   'bg-amber-100 text-amber-700',
  collected:            'bg-blue-100 text-blue-700',
  in_transit:           'bg-indigo-100 text-indigo-700',
  partially_delivered:  'bg-purple-100 text-purple-700',
  delivered:            'bg-emerald-100 text-emerald-700',
  failed:               'bg-red-100 text-red-700',
  cancelled:            'bg-red-100 text-red-700',
}

export default function Deliveries() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const { deliveries, deliveriesLoading, fetchDeliveries } = useSupplyDeliveryStore()
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchDeliveries(statusFilter ? { status: statusFilter } : {})
  }, [statusFilter])

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Deliveries</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold">Deliveries</h1>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="neu-inset px-3 py-2 rounded-lg bg-transparent text-sm"
              >
                <option value="">All statuses</option>
                {Object.keys(STATUS_COLORS).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button
                onClick={() => navigate('/supply-delivery/deliveries/new')}
                className="neu-raised px-4 py-2 rounded-lg flex items-center gap-2 bg-[#0D5F89] text-white"
              >
                <Plus className="w-4 h-4" /> New Delivery
              </button>
            </div>
          </div>

          {deliveriesLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : deliveries.length === 0 ? (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              <Truck className="w-10 h-10 mx-auto mb-3 opacity-50" />
              No deliveries yet. Create one from an order with outstanding items.
            </div>
          ) : (
            <div className="neu-raised rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-4 py-3">Delivery #</th>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expected</th>
                    <th className="px-4 py-3">Actual</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d) => (
                    <tr
                      key={d.id}
                      onClick={() => navigate(`/supply-delivery/deliveries/${d.id}`)}
                      className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    >
                      <td className="px-4 py-3 font-mono">{d.delivery_number}</td>
                      <td className="px-4 py-3 font-mono">{d.sd_orders?.order_number || '—'}</td>
                      <td className="px-4 py-3 text-xs capitalize">{d.method?.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[d.status] || ''}`}>
                          {d.status?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">{d.expected_delivery_date || '—'}</td>
                      <td className="px-4 py-3">{d.actual_delivery_date || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
