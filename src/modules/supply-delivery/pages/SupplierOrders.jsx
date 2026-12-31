import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Truck } from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-700',
  sent: 'bg-blue-100 text-blue-700',
  awaiting_confirmation: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  processing: 'bg-purple-100 text-purple-700',
  ready: 'bg-cyan-100 text-cyan-700',
  dispatched: 'bg-orange-100 text-orange-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function SupplierOrders() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const { supplierOrders, supplierOrdersLoading, fetchSupplierOrders } = useSupplyDeliveryStore()
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchSupplierOrders(statusFilter ? { status: statusFilter } : {})
  }, [statusFilter])

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Supplier Orders</span>
          </div>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Supplier Orders</h1>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="neu-inset px-3 py-2 rounded-lg bg-transparent"
            >
              <option value="">All statuses</option>
              {Object.keys(STATUS_COLORS).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {supplierOrdersLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : supplierOrders.length === 0 ? (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              <Truck className="w-10 h-10 mx-auto mb-3 opacity-50" />
              No supplier orders yet. Create one from a selected supplier quote.
            </div>
          ) : (
            <div className="neu-raised rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-4 py-3">SO #</th>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expected</th>
                    <th className="px-4 py-3">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierOrders.map((so) => (
                    <tr
                      key={so.id}
                      onClick={() => navigate(`/supply-delivery/supplier-orders/${so.id}`)}
                      className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    >
                      <td className="px-4 py-3 font-mono">{so.supplier_order_number}</td>
                      <td className="px-4 py-3 font-mono">{so.sd_orders?.order_number || '—'}</td>
                      <td className="px-4 py-3">{so.supplier_name}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[so.status] || ''}`}>
                          {so.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{so.expected_delivery_date || '—'}</td>
                      <td className="px-4 py-3">
                        R {Number(so.total_cost || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                      </td>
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
