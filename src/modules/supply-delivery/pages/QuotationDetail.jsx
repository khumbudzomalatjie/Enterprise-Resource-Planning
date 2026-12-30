import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import { quotationApi } from '../api/quotationApi'
import { USER_ROLES } from '../../../types/authTypes'
import { formatZAR, calcLineTotal, formatDateLong } from '../utils/quotationCalc'
import { downloadElementAsPDF } from '../utils/pdfDownload'
import QuotationPDF from '../components/QuotationPDF'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileText, Edit, Send, CheckCircle2,
  XCircle, Download, ArrowRight, RotateCcw, Ban, AlertTriangle, ExternalLink
} from 'lucide-react'

const STATUS_BADGES = {
  draft: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  expired: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
  cancelled: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
}

export default function QuotationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()
  const pdfRef = useRef()

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  const [quotation, setQuotation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [rejectModal, setRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => { loadQuotation() }, [id])

  const loadQuotation = async () => {
    setLoading(true)
    const { data, error } = await quotationApi.getQuotation(id)
    if (error) {
      toast.error('Quotation not found')
      navigate('/supply-delivery/quotations')
      return
    }
    setQuotation(data)
    setLoading(false)
  }

  const updateStatus = async (status, extra = {}) => {
    setBusy(true)
    const { error } = await quotationApi.updateQuotationStatus(id, status, extra)
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success(`Marked as ${status.replace(/_/g, ' ')}`)
    setRejectModal(false)
    setRejectReason('')
    await loadQuotation()
  }

  const convertToOrder = async () => {
    setBusy(true)
    const { orderId, error } = await quotationApi.convertToOrder(id)
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Order created')
    navigate(`/supply-delivery/orders/${orderId}`)
  }

  const downloadPDF = () => {
    const filename = `${quotation.quotation_number}.pdf`
    downloadElementAsPDF(pdfRef.current, filename)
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

  const items = (quotation.sd_quotation_items || []).sort((a, b) => a.item_number - b.item_number)
  const order = quotation.sd_orders
  const isExpired = quotation.validity_date && new Date(quotation.validity_date) < new Date() && quotation.status === 'sent'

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
          <Link to="/supply-delivery/quotations" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Quotations</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">
            {quotation.quotation_number}
          </span>
        </div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{quotation.quotation_number}</span>
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[quotation.status] || ''}`}>
                {quotation.status.replace(/_/g, ' ')}
              </span>
              {isExpired && (
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Past Validity
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {canEdit && quotation.status === 'draft' && (
              <button onClick={() => navigate(`/supply-delivery/quotations/${id}/edit`)}
                className="neu-raised neu-btn px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-sm flex items-center gap-2">
                <Edit className="w-4 h-4" /> Edit
              </button>
            )}
            <button onClick={downloadPDF}
              className="neu-raised neu-btn px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-sm flex items-center gap-2">
              <Download className="w-4 h-4" /> Download PDF
            </button>
          </div>
        </motion.div>

        {/* Action bar */}
        {canEdit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
            className="neu-raised rounded-2xl p-4 mb-6 flex flex-wrap gap-2">
            {quotation.status === 'draft' && (
              <>
                <button onClick={() => updateStatus('sent')} disabled={busy}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                  <Send className="w-4 h-4" /> Mark as Sent
                </button>
                <button onClick={() => updateStatus('cancelled')} disabled={busy}
                  className="px-4 py-2 rounded-xl bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-400 dark:hover:bg-slate-500 disabled:opacity-50 flex items-center gap-2">
                  <Ban className="w-4 h-4" /> Cancel
                </button>
              </>
            )}
            {quotation.status === 'sent' && (
              <>
                <button onClick={() => updateStatus('accepted')} disabled={busy}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Mark Accepted
                </button>
                <button onClick={() => setRejectModal(true)} disabled={busy}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
                  <XCircle className="w-4 h-4" /> Mark Rejected
                </button>
                <button onClick={() => updateStatus('draft')} disabled={busy}
                  className="px-4 py-2 rounded-xl bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-400 dark:hover:bg-slate-500 disabled:opacity-50 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" /> Revert to Draft
                </button>
              </>
            )}
            {quotation.status === 'accepted' && !order && (
              <button onClick={convertToOrder} disabled={busy}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2">
                <ArrowRight className="w-4 h-4" /> Convert to Order
              </button>
            )}
            {quotation.status === 'accepted' && order && (
              <Link to={`/supply-delivery/orders/${order.id}`}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> View Order {order.order_number}
              </Link>
            )}
          </motion.div>
        )}

        {/* Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Customer</div>
            <div className="font-semibold text-slate-800 dark:text-white">
              {quotation.sd_customers?.company_name || '—'}
            </div>
            {quotation.sd_customers?.email && (
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quotation.sd_customers.email}</div>
            )}
          </div>
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Issued</div>
            <div className="font-semibold text-slate-800 dark:text-white">
              {formatDateLong(quotation.issue_date)}
            </div>
          </div>
          <div className="neu-raised rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Valid Until</div>
            <div className={`font-semibold ${isExpired ? 'text-red-600' : 'text-slate-800 dark:text-white'}`}>
              {formatDateLong(quotation.validity_date)}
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
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Unit Price</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Disc %</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {items.map((it, idx) => (
                <tr key={it.id}>
                  <td className="px-4 py-3 text-sm text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">
                    {it.description}
                    {it.price_overridden && (
                      <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        ⚠ Price overridden{it.override_reason ? `: ${it.override_reason}` : ''}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-slate-800 dark:text-white">
                    {Number(it.quantity)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-slate-800 dark:text-white">
                    {formatZAR(it.unit_price)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-slate-600 dark:text-slate-400">
                    {it.discount_percent ? `${it.discount_percent}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">
                    {formatZAR(it.line_total || calcLineTotal(it.quantity, it.unit_price, it.discount_percent))}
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
              <span className="font-medium text-slate-800 dark:text-white">{formatZAR(quotation.subtotal)}</span>
            </div>
            {quotation.discount_amount > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Discount</span>
                <span className="text-emerald-600 dark:text-emerald-400">-{formatZAR(quotation.discount_amount)}</span>
              </div>
            )}
            {quotation.delivery_charge > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Delivery</span>
                <span className="font-medium text-slate-800 dark:text-white">{formatZAR(quotation.delivery_charge)}</span>
              </div>
            )}
            {quotation.other_charges > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Other Charges</span>
                <span className="font-medium text-slate-800 dark:text-white">{formatZAR(quotation.other_charges)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">VAT ({quotation.vat_rate}%)</span>
              <span className="font-medium text-slate-800 dark:text-white">{formatZAR(quotation.vat_amount)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700 mt-3">
              <span className="text-base font-bold text-slate-800 dark:text-white">Total</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatZAR(quotation.total_amount)}</span>
            </div>
          </div>
        </motion.div>

        {/* Notes & terms */}
        {(quotation.notes || quotation.terms) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {quotation.notes && (
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Notes</div>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{quotation.notes}</p>
              </div>
            )}
            {quotation.terms && (
              <div className="neu-raised rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Terms</div>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{quotation.terms}</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-center mb-4">
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Mark as Rejected?</h3>
              <p className="text-slate-500 mb-4">
                Please provide a reason for rejection.
              </p>
            </div>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. Price too high; customer chose another supplier"
              className="w-full px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(false); setRejectReason('') }}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">
                Cancel
              </button>
              <button onClick={() => updateStatus('rejected', { rejection_reason: rejectReason.trim() || null })}
                disabled={busy}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
                {busy ? 'Saving...' : 'Mark Rejected'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden PDF for download */}
      <div style={{ position: 'fixed', left: '-9999px', top: 0 }}>
        <QuotationPDF ref={pdfRef} quotation={quotation} items={items} customer={quotation.sd_customers} />
      </div>
    </div>
  )
}
