import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import html2pdf from 'html2pdf.js'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import { quotationApi } from '../api/quotationApi'
import { orderApi } from '../api/orderApi'
import QuotationPDF from '../components/QuotationPDF'
import { USER_ROLES } from '../../../types/authTypes'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, FileText, Edit, Download,
  Send, CheckCircle2, XCircle, Copy, Trash2, ShoppingCart, Clock
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

const formatQty = (qty) => {
  const n = Number(qty || 0)
  return Number.isInteger(n) ? n.toString() : n.toFixed(3).replace(/\.?0+$/, '')
}

const statusBadgeClass = (status) => {
  const map = {
    draft: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    expired: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    cancelled: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-500',
  }
  return map[status] || map.draft
}

export default function QuotationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()
  const pdfRef = useRef()

  const [quotation, setQuotation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [convertOpen, setConvertOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [convertForm, setConvertForm] = useState({
    requested_delivery_date: '',
    delivery_address: '',
    delivery_method: '',
    special_instructions: '',
  })

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  useEffect(() => { load() }, [id])

  const load = async () => {
    setLoading(true)
    const { data, error } = await quotationApi.getQuotation(id)
    if (error || !data) {
      toast.error('Quotation not found')
      navigate('/supply-delivery/quotations')
      return
    }
    setQuotation(data)
    setLoading(false)
  }

  const isExpired = () => {
    if (quotation?.status !== 'sent') return false
    if (!quotation?.validity_date) return false
    return new Date(quotation.validity_date) < new Date()
  }

  const downloadPdf = () => {
    if (!pdfRef.current) return
    html2pdf().set({
      margin: 0,
      filename: `${quotation.quotation_number}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    }).from(pdfRef.current).save()
  }

  const handleIssue = async () => {
    if (isExpired()) {
      if (!window.confirm('Validity date is in the past. Issue anyway?')) return
    }
    setBusy(true)
    const { error } = await quotationApi.setQuotationStatus(id, 'sent')
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation issued')
    load()
  }

  const handleAccept = async () => {
    setBusy(true)
    const { error } = await quotationApi.setQuotationStatus(id, 'accepted', {
      accepted_at: new Date().toISOString(),
    })
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation marked as accepted')
    load()
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Rejection reason required'); return }
    setBusy(true)
    const { error } = await quotationApi.setQuotationStatus(id, 'rejected', {
      rejected_at: new Date().toISOString(),
      rejection_reason: rejectReason.trim(),
    })
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation marked as rejected')
    setRejectOpen(false)
    setRejectReason('')
    load()
  }

  const handleExpire = async () => {
    setBusy(true)
    const { error } = await quotationApi.setQuotationStatus(id, 'expired')
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation marked as expired')
    load()
  }

  const handleCancel = async () => {
    if (!window.confirm('Cancel this quotation? It cannot be re-issued — use Clone to create a new draft.')) return
    setBusy(true)
    const { error } = await quotationApi.setQuotationStatus(id, 'cancelled')
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation cancelled')
    load()
  }

  const handleClone = async () => {
    if (!window.confirm('Create a new draft copy? The original quotation remains as historical.')) return
    setBusy(true)
    const { data, error } = await quotationApi.cloneQuotation(id)
    setBusy(false)
    if (error) { toast.error(error.message || 'Clone failed'); return }
    toast.success('Cloned as new draft')
    navigate(`/supply-delivery/quotations/${data.id}/edit`)
  }

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this draft quotation?')) return
    setBusy(true)
    const { error } = await quotationApi.deleteQuotation(id)
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Quotation deleted')
    navigate('/supply-delivery/quotations')
  }

  const handleConvert = async () => {
    setBusy(true)
    const { data, error } = await orderApi.createOrderFromQuotation(id, {
      requested_delivery_date: convertForm.requested_delivery_date || null,
      delivery_address: convertForm.delivery_address.trim() || null,
      delivery_method: convertForm.delivery_method || null,
      special_instructions: convertForm.special_instructions.trim() || null,
    })
    setBusy(false)
    if (error) { toast.error(error.message || 'Conversion failed'); return }
    toast.success(`Order ${data.order_number} created`)
    setConvertOpen(false)
    navigate(`/supply-delivery/orders/${data.id}`)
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

  const hasOrder = (quotation.sd_orders || []).length > 0
  const linkedOrder = hasOrder ? quotation.sd_orders[0] : null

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
          <span className="text-slate-800 dark:text-white font-medium">{quotation.quotation_number}</span>
        </div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                <FileText className="w-8 h-8 text-emerald-600" />
                {quotation.quotation_number}
              </h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadgeClass(quotation.status)}`}>
                  {quotation.status?.replace('_', ' ')}
                </span>
                {isExpired() && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                    Expired (validity passed)
                  </span>
                )}
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {quotation.sd_customers?.company_name}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={downloadPdf}
                className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center gap-2">
                <Download className="w-4 h-4" /> PDF
              </button>
              {quotation.status === 'draft' && canEdit && (
                <>
                  <button onClick={() => navigate(`/supply-delivery/quotations/${id}/edit`)}
                    className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 flex items-center gap-2">
                    <Edit className="w-4 h-4" /> Edit
                  </button>
                  <button onClick={handleIssue} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50">
                    <Send className="w-4 h-4" /> Issue
                  </button>
                  <button onClick={handleDelete} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm hover:bg-red-700 flex items-center gap-2 disabled:opacity-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
              {quotation.status === 'sent' && canEdit && (
                <>
                  <button onClick={handleAccept} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50">
                    <CheckCircle2 className="w-4 h-4" /> Mark Accepted
                  </button>
                  <button onClick={() => setRejectOpen(true)} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm hover:bg-red-700 flex items-center gap-2 disabled:opacity-50">
                    <XCircle className="w-4 h-4" /> Mark Rejected
                  </button>
                  {isExpired() && (
                    <button onClick={handleExpire} disabled={busy}
                      className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-orange-600 text-white text-sm hover:bg-orange-700 flex items-center gap-2 disabled:opacity-50">
                      <Clock className="w-4 h-4" /> Mark Expired
                    </button>
                  )}
                </>
              )}
              {quotation.status === 'accepted' && canEdit && !hasOrder && (
                <button onClick={() => setConvertOpen(true)} disabled={busy}
                  className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50">
                  <ShoppingCart className="w-4 h-4" /> Convert to Order
                </button>
              )}
              {hasOrder && (
                <button onClick={() => navigate(`/supply-delivery/orders/${linkedOrder.id}`)}
                  className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" /> View Order {linkedOrder.order_number}
                </button>
              )}
              {quotation.status !== 'draft' && canEdit && (
                <button onClick={handleClone} disabled={busy}
                  className="neu-raised neu-btn px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center gap-2 disabled:opacity-50">
                  <Copy className="w-4 h-4" /> Clone Draft
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 mb-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Customer</span>
              <p className="text-slate-800 dark:text-white font-medium">{quotation.sd_customers?.company_name}</p>
              {quotation.sd_customers?.contact_person && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{quotation.sd_customers.contact_person}</p>
              )}
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Issue Date</span>
              <p className="text-slate-800 dark:text-white">{formatDate(quotation.issue_date)}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Valid Until</span>
              <p className="text-slate-800 dark:text-white">{formatDate(quotation.validity_date)}</p>
            </div>
          </div>
        </motion.div>

        {/* Items */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl overflow-hidden mb-5">
          <table className="w-full">
            <thead className="bg-slate-100 dark:bg-slate-700/50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Unit Price</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Disc</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {(quotation.sd_quotation_items || []).map((it, idx) => (
                <tr key={it.id}>
                  <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="text-slate-800 dark:text-white font-medium">{it.description}</div>
                    {it.sd_products?.sku && (
                      <div className="text-xs font-mono text-slate-400">{it.sd_products.sku}</div>
                    )}
                    {it.price_overridden && it.override_reason && (
                      <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        Override: {it.override_reason}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-slate-600 dark:text-slate-400">{formatQty(it.quantity)}</td>
                  <td className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-400">{formatZAR(it.unit_price)}</td>
                  <td className="px-4 py-3 text-sm text-center text-slate-500 dark:text-slate-400">{it.discount_percent ? `${it.discount_percent}%` : '—'}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">{formatZAR(it.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Totals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="neu-raised rounded-2xl p-6 mb-5">
          <div className="flex justify-end">
            <div className="w-full md:w-80 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Subtotal:</span><span className="text-slate-800 dark:text-white">{formatZAR(quotation.subtotal)}</span></div>
              {quotation.discount_amount > 0 && (
                <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Discount:</span><span className="text-slate-800 dark:text-white">-{formatZAR(quotation.discount_amount)}</span></div>
              )}
              {quotation.delivery_charge > 0 && (
                <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Delivery:</span><span className="text-slate-800 dark:text-white">{formatZAR(quotation.delivery_charge)}</span></div>
              )}
              {quotation.other_charges > 0 && (
                <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Other:</span><span className="text-slate-800 dark:text-white">{formatZAR(quotation.other_charges)}</span></div>
              )}
              <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">VAT ({quotation.vat_rate}%):</span><span className="text-slate-800 dark:text-white">{formatZAR(quotation.vat_amount)}</span></div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-slate-300 dark:border-slate-600">
                <span className="text-slate-800 dark:text-white">Total:</span>
                <span className="text-emerald-600 dark:text-emerald-400">{formatZAR(quotation.total_amount)}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Terms & Notes */}
        {(quotation.terms || quotation.notes) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="neu-raised rounded-2xl p-6 space-y-4">
            {quotation.terms && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">Terms &amp; Conditions</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{quotation.terms}</p>
              </div>
            )}
            {quotation.notes && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">Notes</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{quotation.notes}</p>
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Hidden PDF */}
      <div style={{ position: 'fixed', left: '-9999px', top: 0, pointerEvents: 'none' }}>
        <QuotationPDF ref={pdfRef} quotation={quotation} items={quotation.sd_quotation_items} customer={quotation.sd_customers} />
      </div>

      {/* Reject modal */}
      {rejectOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Mark as Rejected?</h3>
            <p className="text-slate-500 mb-4 text-sm">Provide the reason the customer rejected this quotation.</p>
            <textarea rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Price too high, chose alternative supplier"
              className="w-full px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setRejectOpen(false); setRejectReason('') }}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">Cancel</button>
              <button onClick={handleReject} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
                {busy ? 'Saving...' : 'Mark Rejected'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Convert to Order modal */}
      {convertOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Convert to Customer Order</h3>
            <p className="text-slate-500 mb-4 text-sm">Order will be created with the same items and prices as this quotation.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Requested Delivery Date</label>
                <input type="date" value={convertForm.requested_delivery_date}
                  onChange={(e) => setConvertForm({ ...convertForm, requested_delivery_date: e.target.value })}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Delivery Address</label>
                <textarea rows={2} value={convertForm.delivery_address}
                  onChange={(e) => setConvertForm({ ...convertForm, delivery_address: e.target.value })}
                  placeholder="Full delivery address"
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Delivery Method</label>
                <select value={convertForm.delivery_method}
                  onChange={(e) => setConvertForm({ ...convertForm, delivery_method: e.target.value })}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="">— Select —</option>
                  <option value="supplier_direct">Supplier Direct</option>
                  <option value="ndanduleni_arranged">Ndanduleni Arranged</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Special Instructions</label>
                <textarea rows={2} value={convertForm.special_instructions}
                  onChange={(e) => setConvertForm({ ...convertForm, special_instructions: e.target.value })}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setConvertOpen(false)}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">Cancel</button>
              <button onClick={handleConvert} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50">
                {busy ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
