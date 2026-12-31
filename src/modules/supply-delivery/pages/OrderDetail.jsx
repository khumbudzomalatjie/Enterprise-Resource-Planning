import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import { orderApi } from '../api/orderApi'
import { USER_ROLES } from '../../../types/authTypes'
import { formatZAR, calcLineTotal, formatDateLong } from '../utils/quotationCalc'
import { downloadElementAsPDF } from '../utils/pdfDownload'
import OrderPDF from '../components/OrderPDF'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Package, Download,
  ExternalLink, Ban, AlertTriangle, Receipt
} from 'lucide-react'

const STATUS_BADGES = {
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  sourcing: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  in_fulfilment: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  partially_delivered: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  closed: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()
  const pdfRef = useRef()

  const canManage = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER].includes(profile?.role)
  const canManageInvoice = [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.OPERATIONS_MANAGER,
    USER_ROLES.FINANCE_OFFICER,
  ].includes(profile?.role)

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [cancelModal, setCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => { loadOrder() }, [id])

  const loadOrder = async () => {
    setLoading(true)
    const { data, error } = await orderApi.getOrder(id)
    if (error) {
      toast.error('Order not found')
      navigate('/supply-delivery/orders')
      return
    }
    setOrder(data)
    setLoading(false)
  }

  const cancelOrder = async () => {
    if (!cancelReason.trim()) { toast.error('Cancellation reason required'); return }
    setBusy(true)
    const { error } = await orderApi.cancelOrder(id, cancelReason.trim())
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Order cancelled')
    setCancelModal(false)
    setCancelReason('')
    await loadOrder()
  }

  const downloadPDF = () => {
    downloadElementAsPDF(pdfRef.current, `${order.order_number}.pdf`)
  }

  if (loading) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  const items = (order.sd_order_items || []).sort((a, b) => a.item_number - b.item_number)
  const canCancel = canManage && !['cancelled', 'closed', 'delivered'].includes(order.status)
  const canInvoice = canManageInvoice && ['delivered', 'closed'].includes(order.status)

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <div className="fixed top-20 right-4 z-30 flex items-center gap-4">
        <div className="neu-inset px-5 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">SD</span>
        </div>
        <button onClick={toggleTheme} className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/orders" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Customer Orders</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">{order.order_number}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Package className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{order.order_number}</span>
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[order.status] || ''}`}>
                {order.status.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {order.sd_quotations?.quotation_number && (
              <Link to={`/supply-delivery/quotations?search=${order.sd_quotations.quotation_number}`}
                className="neu-raised neu-btn px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-sm flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> View Quotation
              </Link>
            )}
            <button onClick={downloadPDF}
              className="neu-raised neu-btn px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-sm flex items-center gap-2">
              <Download className="w-4 h-4" /> Download PDF
            </button>
            {canInvoice && (
              <button onClick={() => navigate(`/supply-delivery/invoices/new?orderId=${order.id}`)}
                className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4" /> Invoice Order
              </button>
            )}
            {canCancel && (
              <button onClick={() => setCancelModal(true)}
                className="neu-raised neu-btn px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 text-sm flex items-center gap-2">
                <Ban className="w-4 h-4" /> Cancel Order
              </button>
            )}
          </div>
        </motion.div>

        {order.status === 'cancelled' && (
          <div className="neu-raised rounded-2xl p-4 mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <div className="font-semibold text-red-700 dark:text-red-400">Order Cancelled</div>
                {order.cancellation_reason && (
                  <div className="text-sm text-red-600 dark:text-red-400 mt-1">{order.cancellation_reason}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Customer</div>
            <div className="font-semibold text-slate-800 dark:text-white">
              {order.sd_customers?.company_name || '—'}
            </div>
          </div>
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Order Date</div>
            <div className="font-semibold text-slate-800 dark:text-white">
              {formatDateLong(order.order_date)}
            </div>
          </div>
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Quotation Ref</div>
            <div className="font-semibold text-slate-800 dark:text-white font-mono">
              {order.sd_quotations?.quotation_number || '—'}
            </div>
          </div>
        </div>

        {/* Items */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl overflow-hidden mb-6">
          <table className="w-full">
            <thead className="bg-slate-100 dark:bg-slate-700/50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty Ordered</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Unit Price</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Disc %</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {items.map((it, idx) => (
                <tr key={it.id}>
                  <td className="px-4 py-3 text-sm text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{it.description}</td>
                  <td className="px-4 py-3 text-sm text-center text-slate-800 dark:text-white">
                    {Number(it.quantity_ordered)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-slate-800 dark:text-white">
                    {formatZAR(it.unit_price)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-slate-600 dark:text-slate-400">
                    {it.discount_percent ? `${it.discount_percent}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">
                    {formatZAR(it.line_total || calcLineTotal(it.quantity_ordered, it.unit_price, it.discount_percent))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Totals */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="neu-raised rounded-2xl p-6 flex justify-end">
          <div className="w-full max-w-sm space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-medium text-slate-800 dark:text-white">{formatZAR(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Discount</span>
                <span className="text-emerald-600 dark:text-emerald-400">-{formatZAR(order.discount_amount)}</span>
              </div>
            )}
            {order.delivery_charge > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Delivery</span>
                <span className="font-medium text-slate-800 dark:text-white">{formatZAR(order.delivery_charge)}</span>
              </div>
            )}
            {order.other_charges > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Other Charges</span>
                <span className="font-medium text-slate-800 dark:text-white">{formatZAR(order.other_charges)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">VAT ({order.vat_rate}%)</span>
              <span className="font-medium text-slate-800 dark:text-white">{formatZAR(order.vat_amount)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700 mt-3">
              <span className="text-base font-bold text-slate-800 dark:text-white">Total</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatZAR(order.total_amount)}</span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Cancel modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-center mb-4">
              <Ban className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Cancel Order?</h3>
              <p className="text-slate-500 mb-4">This cannot be undone. Provide a reason.</p>
            </div>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              placeholder="Reason for cancellation"
              className="w-full px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => { setCancelModal(false); setCancelReason('') }}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">
                Cancel
              </button>
              <button onClick={cancelOrder} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
                {busy ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden PDF */}
      <div style={{ position: 'fixed', left: '-9999px', top: 0 }}>
        <OrderPDF ref={pdfRef} order={order} items={items} customer={order.sd_customers} />
      </div>
    </div>
  )
}
