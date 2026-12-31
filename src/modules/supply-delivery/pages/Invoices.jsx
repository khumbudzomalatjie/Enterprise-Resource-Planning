import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Receipt, Search } from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const STATUS_COLORS = {
  draft:          'bg-gray-100 text-gray-700',
  issued:         'bg-blue-100 text-blue-700',
  partially_paid: 'bg-amber-100 text-amber-700',
  paid:           'bg-emerald-100 text-emerald-700',
  overdue:        'bg-red-100 text-red-700',
  cancelled:      'bg-red-100 text-red-600',
}

const zar = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const TABS = [
  { key: '',               label: 'All' },
  { key: 'draft',          label: 'Draft' },
  { key: 'issued',         label: 'Issued' },
  { key: 'partially_paid', label: 'Partially Paid' },
  { key: 'paid',           label: 'Paid' },
  { key: 'overdue',        label: 'Overdue' },
  { key: 'cancelled',      label: 'Cancelled' },
]

export default function Invoices() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const { invoices, invoicesLoading, fetchInvoices } = useSupplyDeliveryStore()
  const [tab, setTab] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    // For the overdue tab, fetch all non-cancelled and filter client-side
    fetchInvoices(tab && tab !== 'overdue' ? { status: tab } : {})
  }, [tab])

  const filtered = invoices
    .filter((inv) => {
      if (tab === 'overdue') return inv.is_overdue
      if (!tab) return true
      return inv.status === tab
    })
    .filter((inv) =>
      !search ||
      (inv.invoice_number || '').toLowerCase().includes(search.toLowerCase()) ||
      (inv.sd_customers?.company_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (inv.sd_orders?.order_number || '').toLowerCase().includes(search.toLowerCase())
    )

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Invoices</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold">Invoices</h1>
            <Link
              to="/supply-delivery/invoices/new"
              className="neu-raised px-4 py-2 rounded-lg flex items-center gap-2 bg-[#0D5F89] text-white self-start"
            >
              + Generate from Order
            </Link>
          </div>

          <div className="flex flex-wrap gap-1 mb-4">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  tab === t.key ? 'bg-[#0D5F89] text-white' : 'neu-raised'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative mb-4">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice #, customer, order #"
              className="neu-inset w-full pl-9 pr-3 py-2 rounded-lg bg-transparent"
            />
          </div>

          {invoicesLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              <Receipt className="w-10 h-10 mx-auto mb-3 opacity-50" />
              No invoices match. Generate one from a delivered or closed order.
            </div>
          ) : (
            <div className="neu-raised rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-4 py-3">Invoice #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Balance</th>
                    <th className="px-4 py-3">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => navigate(`/supply-delivery/invoices/${inv.id}`)}
                      className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    >
                      <td className="px-4 py-3 font-mono">{inv.invoice_number}</td>
                      <td className="px-4 py-3">{inv.sd_customers?.company_name || '—'}</td>
                      <td className="px-4 py-3 font-mono">{inv.sd_orders?.order_number || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${inv.is_overdue ? STATUS_COLORS.overdue : (STATUS_COLORS[inv.status] || '')}`}>
                          {inv.is_overdue ? 'overdue' : inv.status?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">{zar(inv.total_amount)}</td>
                      <td className="px-4 py-3 text-right font-mono">{zar(inv.amount_paid)}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">{zar(inv.balance)}</td>
                      <td className="px-4 py-3">{inv.due_date || '—'}</td>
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
