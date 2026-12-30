import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, ChevronRight, Search, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import { useThemeStore } from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const STATUS_COLORS = {
  draft:     'bg-gray-100 text-gray-700',
  sent:      'bg-blue-100 text-blue-700',
  responded: 'bg-amber-100 text-amber-700',
  closed:    'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function SupplierEnquiries() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const { enquiries, enquiriesLoading, fetchEnquiries } = useSupplyDeliveryStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchEnquiries(statusFilter ? { status: statusFilter } : {})
  }, [statusFilter])

  const filtered = enquiries.filter((e) =>
    !search ||
    (e.enquiry_number || '').toLowerCase().includes(search.toLowerCase()) ||
    (e.sd_orders?.order_number || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Supplier Enquiries</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold">Supplier Enquiries</h1>
            <button
              onClick={() => navigate('/supply-delivery/enquiries/new')}
              className="neu-raised px-4 py-2 rounded-lg flex items-center gap-2 bg-[#0D5F89] text-white hover:opacity-90"
            >
              <Plus className="w-4 h-4" /> New Enquiry
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search enquiry # or order #"
                className="neu-inset w-full pl-9 pr-3 py-2 rounded-lg bg-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="neu-inset px-3 py-2 rounded-lg bg-transparent"
            >
              <option value="">All statuses</option>
              {['draft','sent','responded','closed','cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {enquiriesLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
              No enquiries yet. Create one from a confirmed order.
            </div>
          ) : (
            <div className="neu-raised rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-4 py-3">Enquiry #</th>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Quotes</th>
                    <th className="px-4 py-3">Selected</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e) => {
                    const sel = (e.sd_supplier_quotes || []).find((q) => q.is_selected)
                    return (
                      <tr
                        key={e.id}
                        onClick={() => navigate(`/supply-delivery/enquiries/${e.id}`)}
                        className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                      >
                        <td className="px-4 py-3 font-mono">{e.enquiry_number}</td>
                        <td className="px-4 py-3 font-mono">{e.sd_orders?.order_number || '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[e.status] || ''}`}>
                            {e.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">{(e.sd_supplier_quotes || []).length}</td>
                        <td className="px-4 py-3">{sel ? sel.supplier_name : '—'}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {e.created_at ? new Date(e.created_at).toLocaleDateString('en-ZA') : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
