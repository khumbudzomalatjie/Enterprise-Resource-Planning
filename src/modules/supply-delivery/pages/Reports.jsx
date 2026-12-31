import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronRight, BarChart3, AlertTriangle, TrendingUp, Truck, Users,
  Sparkles, Sun, Moon,
} from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const TABS = [
  { key: 'aging',        label: 'Aging Debtors',       icon: AlertTriangle },
  { key: 'profitability', label: 'Profitability',       icon: TrendingUp },
  { key: 'supplier',     label: 'Supplier Spend',      icon: Users },
  { key: 'delivery',     label: 'Delivery Performance', icon: Truck },
]

const BUCKET_BADGES = {
  current: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  '1-30':  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  '31-60': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  '61-90': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  '90+':   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function Reports() {
  const { isDark, toggleTheme } = useThemeStore()
  const [tab, setTab] = useState('aging')
  const [from, setFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 90)
    return d.toISOString().slice(0, 10)
  })
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))

  const {
    agingReport, agingLoading, fetchAgingReport,
    profitabilityReport, profitabilityLoading, fetchProfitabilityReport,
    supplierSpendReport, supplierSpendLoading, fetchSupplierSpendReport,
    deliveryPerformanceReport, deliveryPerformanceLoading, fetchDeliveryPerformanceReport,
  } = useSupplyDeliveryStore()

  useEffect(() => {
    if (tab === 'aging') fetchAgingReport()
    else if (tab === 'profitability') fetchProfitabilityReport(from, to)
    else if (tab === 'supplier') fetchSupplierSpendReport(from, to)
    else if (tab === 'delivery') fetchDeliveryPerformanceReport(from, to)
  }, [tab, from, to])

  const agingSummary = useMemo(() => {
    const buckets = { current: 0, '1-30': 0, '31-60': 0, '61-90': 0, '90+': 0 }
    agingReport.forEach((r) => { buckets[r.bucket] = (buckets[r.bucket] || 0) + Number(r.balance || 0) })
    return buckets
  }, [agingReport])

  const profitSummary = useMemo(() => {
    const revenue = profitabilityReport.reduce((s, r) => s + Number(r.revenue || 0), 0)
    const cost    = profitabilityReport.reduce((s, r) => s + Number(r.cost    || 0), 0)
    const margin  = revenue - cost
    return {
      revenue, cost, margin,
      marginPct: revenue > 0 ? (margin / revenue * 100) : 0,
    }
  }, [profitabilityReport])

  const spendTotal = useMemo(
    () => supplierSpendReport.reduce((s, r) => s + Number(r.grand_total || 0), 0),
    [supplierSpendReport]
  )

  const deliverySummary = useMemo(() => {
    const total = deliveryPerformanceReport.length
    const onTime = deliveryPerformanceReport.filter((r) => r.on_time === true).length
    const late   = deliveryPerformanceReport.filter((r) => r.on_time === false).length
    return { total, onTime, late, pct: total > 0 ? (onTime / total * 100) : 0 }
  }, [deliveryPerformanceReport])

  const showDateFilter = tab !== 'aging'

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
          <span className="text-slate-800 dark:text-white font-medium">Reports</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-emerald-600" />
              Reports
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Aging, profitability, supplier spend and delivery performance
            </p>
          </div>
          {showDateFilter && (
            <div className="flex items-center gap-2 text-sm">
              <label className="text-slate-500 dark:text-slate-400">From</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                className="px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              <label className="text-slate-500 dark:text-slate-400">To</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
                className="px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>
          )}
        </motion.div>

        {/* Tabs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.key
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`neu-raised neu-btn px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            )
          })}
        </motion.div>

        {/* ── AGING ─────────────────────────────────────── */}
        {tab === 'aging' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {Object.entries(agingSummary).map(([bucket, amt]) => (
                <div key={bucket} className="neu-raised rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{bucket}</div>
                  <div className="text-lg font-bold text-slate-800 dark:text-white">{formatZAR(amt)}</div>
                </div>
              ))}
            </div>

            {agingLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading aging report...</p>
              </div>
            ) : agingReport.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <AlertTriangle className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No outstanding invoices</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">Nothing to age right now</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Invoice</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Customer</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Due</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Days Overdue</th>
                        <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Bucket</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Total</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Paid</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {agingReport.map((r) => (
                        <tr key={r.invoice_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-mono text-slate-700 dark:text-slate-300">{r.invoice_number}</td>
                          <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{r.customer_name}</td>
                          <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.due_date || '—'}</td>
                          <td className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-400">{r.days_overdue ?? '—'}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${BUCKET_BADGES[r.bucket] || ''}`}>
                              {r.bucket}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-600 dark:text-slate-400">{formatZAR(r.total_amount)}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-600 dark:text-slate-400">{formatZAR(r.amount_paid)}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-slate-800 dark:text-white">{formatZAR(r.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* ── PROFITABILITY ─────────────────────────────── */}
        {tab === 'profitability' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Revenue</div>
                <div className="text-lg font-bold text-slate-800 dark:text-white">{formatZAR(profitSummary.revenue)}</div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Cost</div>
                <div className="text-lg font-bold text-slate-800 dark:text-white">{formatZAR(profitSummary.cost)}</div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Margin</div>
                <div className={`text-lg font-bold ${profitSummary.margin >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {formatZAR(profitSummary.margin)}
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Margin %</div>
                <div className={`text-lg font-bold ${profitSummary.marginPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {profitSummary.marginPct.toFixed(1)}%
                </div>
              </div>
            </div>

            {profitabilityLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading profitability...</p>
              </div>
            ) : profitabilityReport.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <TrendingUp className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No orders in the selected range</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">Try widening the date filter</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Order</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Customer</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Status</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Revenue</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Cost</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Margin</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Margin %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {profitabilityReport.map((r) => (
                        <tr key={r.order_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-mono text-slate-700 dark:text-slate-300">
                            <Link to={`/supply-delivery/orders/${r.order_id}`} className="hover:text-emerald-600 dark:hover:text-emerald-400">
                              {r.order_number}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{r.customer_name}</td>
                          <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.order_date}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 capitalize">{r.status?.replace(/_/g, ' ')}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(r.revenue)}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-600 dark:text-slate-400">{formatZAR(r.cost)}</td>
                          <td className={`px-4 py-3 text-sm text-right font-mono ${Number(r.margin) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {formatZAR(r.margin)}
                          </td>
                          <td className={`px-4 py-3 text-sm text-right ${Number(r.margin_pct) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {Number(r.margin_pct || 0).toFixed(1)}%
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

        {/* ── SUPPLIER SPEND ────────────────────────────── */}
        {tab === 'supplier' && (
          <>
            <div className="neu-raised rounded-2xl p-5 mb-6 inline-block">
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Total Spend</div>
              <div className="text-lg font-bold text-slate-800 dark:text-white">{formatZAR(spendTotal)}</div>
            </div>

            {supplierSpendLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading supplier spend...</p>
              </div>
            ) : supplierSpendReport.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <Users className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No supplier orders in the range</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">Try widening the date filter</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Supplier</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Type</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Orders</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Items Cost</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Delivery</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {supplierSpendReport.map((r, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-semibold text-slate-800 dark:text-white">{r.supplier_name}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 capitalize">{r.supplier_type?.replace(/_/g, ' ')}</td>
                          <td className="px-4 py-3 text-sm text-right text-slate-800 dark:text-white">{r.order_count}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-600 dark:text-slate-400">{formatZAR(r.total_cost)}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono text-slate-600 dark:text-slate-400">{formatZAR(r.total_delivery_cost)}</td>
                          <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-slate-800 dark:text-white">{formatZAR(r.grand_total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* ── DELIVERY PERFORMANCE ──────────────────────── */}
        {tab === 'delivery' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Total Deliveries</div>
                <div className="text-lg font-bold text-slate-800 dark:text-white">{deliverySummary.total}</div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">On Time</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{deliverySummary.onTime}</div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Late</div>
                <div className="text-lg font-bold text-red-600 dark:text-red-400">{deliverySummary.late}</div>
              </div>
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">On-Time %</div>
                <div className="text-lg font-bold text-slate-800 dark:text-white">{deliverySummary.pct.toFixed(1)}%</div>
              </div>
            </div>

            {deliveryPerformanceLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading delivery performance...</p>
              </div>
            ) : deliveryPerformanceReport.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <Truck className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No deliveries in the range</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">Try widening the date filter</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="neu-raised rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Delivery</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Order</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Method</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Expected</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Actual</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Days</th>
                        <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">On-time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {deliveryPerformanceReport.map((r) => (
                        <tr key={r.delivery_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-mono text-slate-700 dark:text-slate-300">
                            <Link to={`/supply-delivery/deliveries/${r.delivery_id}`} className="hover:text-emerald-600 dark:hover:text-emerald-400">
                              {r.delivery_number}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-slate-600 dark:text-slate-400">{r.order_number}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 capitalize">{r.method?.replace(/_/g, ' ')}</td>
                          <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.expected_date || '—'}</td>
                          <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.actual_date || '—'}</td>
                          <td className={`px-4 py-3 text-sm text-right ${
                            r.days_variance > 0 ? 'text-red-600 dark:text-red-400' :
                            r.days_variance < 0 ? 'text-emerald-600 dark:text-emerald-400' :
                            'text-slate-600 dark:text-slate-400'
                          }`}>
                            {r.days_variance ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {r.on_time === true && <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>}
                            {r.on_time === false && <span className="text-red-600 dark:text-red-400 font-bold">✗</span>}
                            {r.on_time === null && <span className="text-slate-400">—</span>}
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
    </div>
  )
}
