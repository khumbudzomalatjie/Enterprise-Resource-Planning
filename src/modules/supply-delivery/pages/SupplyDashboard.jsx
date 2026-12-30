import { useEffect } from 'react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import {
  Truck, FileText, Package, Send, Receipt, Sparkles, Sun, Moon
} from 'lucide-react'

export default function SupplyDashboard() {
  const { dashboardStats, fetchDashboardStats, loading } = useSupplyDeliveryStore()
  const { isDark, toggleTheme } = useThemeStore()

  useEffect(() => { fetchDashboardStats() }, [])

  const tiles = [
    { icon: FileText, label: 'Total Quotations', value: dashboardStats?.totalQuotations, sub: `${dashboardStats?.pendingQuotations ?? 0} pending` },
    { icon: Package,  label: 'Active Orders',    value: dashboardStats?.activeOrders },
    { icon: Send,     label: 'Pending Deliveries', value: dashboardStats?.pendingDeliveries },
    { icon: Receipt,  label: 'Draft Invoices',   value: dashboardStats?.draftInvoices },
  ]

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <div className="fixed top-20 right-4 z-30 flex items-center gap-4">
        <div className="neu-inset px-5 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">
            Supply &amp; Delivery
          </span>
        </div>
        <button
          onClick={toggleTheme}
          className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform"
        >
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Truck className="w-8 h-8 text-emerald-600" />
            Supply &amp; Delivery
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Sourcing, fulfilment, delivery, invoicing
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tiles.map((tile) => (
            <div key={tile.label} className="neu-raised rounded-2xl p-6">
              <tile.icon className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-3" />
              <div className="text-3xl font-bold text-slate-800 dark:text-white">
                {loading ? '…' : (tile.value ?? 0)}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{tile.label}</div>
              {tile.sub && (
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{tile.sub}</div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 neu-raised rounded-2xl p-6">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Phase 2 foundation is live. Product catalogue, customers, quotations,
            sourcing, fulfilment, deliveries and invoicing pages are added in
            Phases 3–10.
          </p>
        </div>
      </main>
    </div>
  )
}
