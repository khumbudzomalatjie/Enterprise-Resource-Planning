import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Truck, FileText, Package, Send, Receipt,
  Tag, Building2, ShoppingCart, ChevronRight,
  Sparkles, Sun, Moon, FileSearch, ClipboardList,
  PackageCheck, BarChart3, History,
} from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

export default function SupplyDashboard() {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()

  const {
    dashboardStats, fetchDashboardStats,
    quotations, fetchQuotations,
    orders, fetchOrders,
  } = useSupplyDeliveryStore()

  useEffect(() => {
    fetchDashboardStats()
    fetchQuotations()
    fetchOrders()
  }, [])

  const stats = dashboardStats || {}
  const totalQuotations = stats.totalQuotations ?? quotations.length
  const pendingQuotations =
    stats.pendingQuotations ??
    quotations.filter((q) => ['draft', 'pending_approval', 'sent'].includes(q.status)).length
  const activeOrders =
    stats.activeOrders ??
    orders.filter((o) => !['completed', 'delivered', 'cancelled', 'closed'].includes(o.status)).length
  const pendingDeliveries = stats.pendingDeliveries ?? 0
  const draftInvoices = stats.draftInvoices ?? 0

  const kpis = [
    { icon: FileText, value: totalQuotations, label: 'Total Quotations', sub: `${pendingQuotations} pending` },
    { icon: Package, value: activeOrders, label: 'Active Orders' },
    { icon: Send, value: pendingDeliveries, label: 'Pending Deliveries' },
    { icon: Receipt, value: draftInvoices, label: 'Draft Invoices' },
  ]

  const sections = [
    { title: 'Product Catalogue',  description: 'Manage products, categories, pricing and history',       icon: Package,       path: '/supply-delivery/products' },
    { title: 'Product Categories', description: 'Group products by category',                              icon: Tag,           path: '/supply-delivery/product-categories' },
    { title: 'Customers',          description: 'Independent customer database, contacts and addresses',   icon: Building2,     path: '/supply-delivery/customers' },
    { title: 'Supplier Directory', description: 'Procurement vendors (read-only) and external suppliers', icon: Truck,         path: '/supply-delivery/suppliers' },
    { title: 'Quotations',         description: 'Create and manage quotations, PDF, accept/reject',       icon: FileText,      path: '/supply-delivery/quotations' },
    { title: 'Customer Orders',    description: 'Orders converted from accepted quotations',              icon: ShoppingCart,  path: '/supply-delivery/orders' },
    { title: 'Supplier Enquiries', description: 'Send enquiries to suppliers and compare quotes',         icon: FileSearch,    path: '/supply-delivery/enquiries' },
    { title: 'Supplier Orders',    description: 'Purchase orders placed with vendors and external suppliers', icon: ClipboardList, path: '/supply-delivery/supplier-orders' },
    { title: 'Fulfilment',         description: 'Line-by-line fulfilment and partial-delivery approvals', icon: PackageCheck,  path: '/supply-delivery/fulfilment' },
    { title: 'Deliveries',         description: 'Schedule, dispatch and complete with POD',               icon: Send,          path: '/supply-delivery/deliveries' },
    { title: 'Invoices',           description: 'Generate invoices, record payments, track balances',     icon: Receipt,       path: '/supply-delivery/invoices' },
    { title: 'Reports',            description: 'Aging, profitability, spend, delivery performance',     icon: BarChart3,     path: '/supply-delivery/reports' },
    { title: 'Audit Trail',        description: 'Full history of SD actions',                             icon: History,       path: '/supply-delivery/audit' },
  ]

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Truck className="w-8 h-8 text-emerald-600" />
              Supply &amp; Delivery
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Sourcing, fulfilment, delivery, invoicing
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="neu-inset px-4 py-2 rounded-full flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">SD</span>
            </div>
            <button onClick={toggleTheme}
              className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
              {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
            </button>
          </div>
        </motion.div>

        {/* KPI cards */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi) => {
            const Icon = kpi.icon
            return (
              <div key={kpi.label} className="neu-raised rounded-2xl p-5">
                <Icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-3" />
                <div className="text-3xl font-bold text-slate-800 dark:text-white">{kpi.value}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{kpi.label}</div>
                {kpi.sub && <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{kpi.sub}</div>}
              </div>
            )
          })}
        </motion.div>

        {/* Sections */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Sections</span>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <button
                key={section.path}
                onClick={() => navigate(section.path)}
                className="neu-raised neu-btn rounded-2xl p-4 flex items-center justify-between text-left hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 dark:text-white truncate">{section.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{section.description}</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              </button>
            )
          })}
        </motion.div>
      </main>
    </div>
  )
}
