import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, BarChart3, AlertTriangle, TrendingUp, Truck, Users } from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const zar = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const TABS = [
  { key: 'aging',        label: 'Aging Debtors',       icon: AlertTriangle },
  { key: 'profitability', label: 'Profitability',       icon: TrendingUp },
  { key: 'supplier',     label: 'Supplier Spend',      icon: Users },
  { key: 'delivery',     label: 'Delivery Performance', icon: Truck },
]

const BUCKET_COLORS = {
  current: 'bg-emerald-100 text-emerald-700',
  '1-30':  'bg-blue-100 text-blue-700',
  '31-60': 'bg-amber-100 text-amber-700',
  '61-90': 'bg-orange-100 text-orange-700',
  '90+':   'bg-red-100 text-red-700',
}

const SEVERITY_BADGE = {
  info: 'bg-blue-100 text-blue-700',
  warning: 'bg-amber-100 text-amber-700',
  error: 'bg-red-100 text-red-700',
  critical: 'bg-red-600 text-white',
}

export default function Reports() {
  const { isDark } = useThemeStore()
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
      count: profitabilityReport.length,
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Reports</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-emerald-400" />
              Reports
            </h1>

            {showDateFilter && (
              <div className="flex items-center gap-2 text-sm">
                <label className="text-gray-500">From</label>
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                  className="neu-inset px-3 py-1.5 rounded-lg bg-transparent" />
                <label className="text-gray-500">To</label>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
                  className="neu-inset px-3 py-1.5 rounded-lg bg-transparent" />
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-1 mb-6">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 ${
                    tab === t.key ? 'bg-[#0D5F89] text-white' : 'neu-raised'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              )
            })}
          </div>

          {/* ── AGING ─────────────────────────────────────── */}
          {tab === 'aging' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                {Object.entries(agingSummary).map(([bucket, amt]) => (
                  <div key={bucket} className="neu-raised rounded-xl p-4">
                    <div className="text-xs text-gray-500 mb-1">{bucket}</div>
                    <div className="text-lg font-bold">{zar(amt)}</div>
                  </div>
                ))}
              </div>

              {agingLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : agingReport.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  No outstanding invoices — nothing to age.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Invoice</th>
                        <th className="px-3 py-2">Customer</th>
                        <th className="px-3 py-2">Due</th>
                        <th className="px-3 py-2 text-right">Days Overdue</th>
                        <th className="px-3 py-2">Bucket</th>
                        <th className="px-3 py-2 text-right">Total</th>
                        <th className="px-3 py-2 text-right">Paid</th>
                        <th className="px-3 py-2 text-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agingReport.map((r) => (
                        <tr key={r.invoice_id} className="border-t dark:border-gray-700">
                          <td className="px-3 py-2 font-mono">{r.invoice_number}</td>
                          <td className="px-3 py-2">{r.customer_name}</td>
                          <td className="px-3 py-2">{r.due_date || '—'}</td>
                          <td className="px-3 py-2 text-right">{r.days_overdue ?? '—'}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${BUCKET_COLORS[r.bucket] || ''}`}>
                              {r.bucket}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.total_amount)}</td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.amount_paid)}</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold">{zar(r.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── PROFITABILITY ─────────────────────────────── */}
          {tab === 'profitability' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Revenue</div>
                  <div className="text-lg font-bold">{zar(profitSummary.revenue)}</div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Cost</div>
                  <div className="text-lg font-bold">{zar(profitSummary.cost)}</div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Margin</div>
                  <div className={`text-lg font-bold ${profitSummary.margin >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {zar(profitSummary.margin)}
                  </div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Margin %</div>
                  <div className={`text-lg font-bold ${profitSummary.marginPct >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {profitSummary.marginPct.toFixed(1)}%
                  </div>
                </div>
              </div>

              {profitabilityLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : profitabilityReport.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  No orders in the selected range.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Order</th>
                        <th className="px-3 py-2">Customer</th>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2 text-right">Revenue</th>
                        <th className="px-3 py-2 text-right">Cost</th>
                        <th className="px-3 py-2 text-right">Margin</th>
                        <th className="px-3 py-2 text-right">Margin %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitabilityReport.map((r) => (
                        <tr key={r.order_id} className="border-t dark:border-gray-700">
                          <td className="px-3 py-2 font-mono">
                            <Link to={`/supply-delivery/orders/${r.order_id}`} className="hover:underline">
                              {r.order_number}
                            </Link>
                          </td>
                          <td className="px-3 py-2">{r.customer_name}</td>
                          <td className="px-3 py-2">{r.order_date}</td>
                          <td className="px-3 py-2 text-xs">{r.status?.replace(/_/g, ' ')}</td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.revenue)}</td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.cost)}</td>
                          <td className={`px-3 py-2 text-right font-mono ${Number(r.margin) >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {zar(r.margin)}
                          </td>
                          <td className={`px-3 py-2 text-right ${Number(r.margin_pct) >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {Number(r.margin_pct || 0).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── SUPPLIER SPEND ────────────────────────────── */}
          {tab === 'supplier' && (
            <>
              <div className="neu-raised rounded-xl p-4 mb-6 inline-block">
                <div className="text-xs text-gray-500">Total spend</div>
                <div className="text-lg font-bold">{zar(spendTotal)}</div>
              </div>

              {supplierSpendLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : supplierSpendReport.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  No supplier orders in the selected range.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Supplier</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2 text-right">Orders</th>
                        <th className="px-3 py-2 text-right">Items cost</th>
                        <th className="px-3 py-2 text-right">Delivery</th>
                        <th className="px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {supplierSpendReport.map((r, idx) => (
                        <tr key={idx} className="border-t dark:border-gray-700">
                          <td className="px-3 py-2 font-semibold">{r.supplier_name}</td>
                          <td className="px-3 py-2 text-xs capitalize">{r.supplier_type?.replace(/_/g, ' ')}</td>
                          <td className="px-3 py-2 text-right">{r.order_count}</td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.total_cost)}</td>
                          <td className="px-3 py-2 text-right font-mono">{zar(r.total_delivery_cost)}</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold">{zar(r.grand_total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── DELIVERY PERFORMANCE ──────────────────────── */}
          {tab === 'delivery' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Total deliveries</div>
                  <div className="text-lg font-bold">{deliverySummary.total}</div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">On time</div>
                  <div className="text-lg font-bold text-emerald-500">{deliverySummary.onTime}</div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">Late</div>
                  <div className="text-lg font-bold text-red-500">{deliverySummary.late}</div>
                </div>
                <div className="neu-raised rounded-xl p-4">
                  <div className="text-xs text-gray-500">On-time %</div>
                  <div className="text-lg font-bold">{deliverySummary.pct.toFixed(1)}%</div>
                </div>
              </div>

              {deliveryPerformanceLoading ? (
                <div className="text-center py-12 text-gray-500">Loading…</div>
              ) : deliveryPerformanceReport.length === 0 ? (
                <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
                  No deliveries in the selected range.
                </div>
              ) : (
                <div className="neu-raised rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                      <tr>
                        <th className="px-3 py-2">Delivery</th>
                        <th className="px-3 py-2">Order</th>
                        <th className="px-3 py-2">Method</th>
                        <th className="px-3 py-2">Expected</th>
                        <th className="px-3 py-2">Actual</th>
                        <th className="px-3 py-2 text-right">Days</th>
                        <th className="px-3 py-2">On-time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deliveryPerformanceReport.map((r) => (
                        <tr key={r.delivery_id} className="border-t dark:border-gray-700">
                          <td className="px-3 py-2 font-mono">
                            <Link to={`/supply-delivery/deliveries/${r.delivery_id}`} className="hover:underline">
                              {r.delivery_number}
                            </Link>
                          </td>
                          <td className="px-3 py-2 font-mono">{r.order_number}</td>
                          <td className="px-3 py-2 text-xs capitalize">{r.method?.replace(/_/g, ' ')}</td>
                          <td className="px-3 py-2">{r.expected_date || '—'}</td>
                          <td className="px-3 py-2">{r.actual_date || '—'}</td>
                          <td className={`px-3 py-2 text-right ${r.days_variance > 0 ? 'text-red-500' : r.days_variance < 0 ? 'text-emerald-500' : ''}`}>
                            {r.days_variance ?? '—'}
                          </td>
                          <td className="px-3 py-2">
                            {r.on_time === true && <span className="text-emerald-500">✓</span>}
                            {r.on_time === false && <span className="text-red-500">✗</span>}
                            {r.on_time === null && <span className="text-gray-400">—</span>}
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
    </div>
  )
}
