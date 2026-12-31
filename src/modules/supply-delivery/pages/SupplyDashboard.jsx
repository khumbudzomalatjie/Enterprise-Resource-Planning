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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8 text-emerald-400" />
              <div>
                <h1 className="text-2xl font-bold">Supply &amp; Delivery</h1>
                <p className="text-sm text-gray-400">Sourcing, fulfilment, delivery, invoicing</p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="neu-raised px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" /> Supply &amp; Delivery
              </span>
              <button onClick={toggleTheme} className="neu-raised p-2 rounded-lg" aria-label="Toggle theme">
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {kpis.map((kpi) => {
              const Icon = kpi.icon
              return (
                <div key={kpi.label} className="neu-raised rounded-xl p-5">
                  <Icon className="w-6 h-6 text-emerald-400 mb-3" />
                  <div className="text-3xl font-bold">{kpi.value}</div>
                  <div className="text-sm text-gray-400 mt-1">{kpi.label}</div>
                  {kpi.sub && <div className="text-xs text-gray-500 mt-0.5">{kpi.sub}</div>}
                </div>
              )
            })}
          </div>

          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-sm">Sections</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map((section) => {
              const Icon = section.icon
              return (
                <button
                  key={section.path}
                  onClick={() => navigate(section.path)}
                  className="neu-raised rounded-xl p-4 flex items-center justify-between text-left hover:opacity-90 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-6 h-6 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{section.title}</div>
                      <div className="text-xs text-gray-400 truncate">{section.description}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
                </button>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
