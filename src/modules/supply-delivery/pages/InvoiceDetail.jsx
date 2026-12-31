import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Receipt, Send, Plus, Trash2, XCircle
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

const statusBadgeClass = (status, isOverdue) => {
  if (isOverdue) return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  const map = {
    draft: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
    issued: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    partially_paid: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    cancelled: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  }
  return map[status] || map.draft
}

export default function InvoiceDetail() {
  const { id } = useParams()
  const { isDark, toggleTheme } = useThemeStore()
  const {
    currentInvoice, invoiceLoading, fetchInvoice,
    issueInvoice, recordPayment, deletePayment, cancelInvoice,
  } = useSupplyDeliveryStore()

  const [busy, setBusy] = useState(false)
  const [payModal, setPayModal] = useState(false)
  const [pay, setPay] = useState({
    amount: '', method: 'eft', reference: '', payment_date: '', notes: '',
  })

  useEffect(() => { if (id) fetchInvoice(id) }, [id])

  if (invoiceLoading || !currentInvoice) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading invoice...</p>
        </div>
      </div>
    )
  }

  const inv = currentInvoice
  const payments = inv.sd_payments || []
  const items = inv.sd_invoice_items || []

  const handleIssue = async () => {
    if (busy) return
    setBusy(true)
    const res = await issueInvoice(inv.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to issue')
    else toast.success('Invoice issued')
  }

  const openPayModal = () => {
    setPay({ amount: String(inv.balance.toFixed(2)), method: 'eft', reference: '', payment_date: '', notes: '' })
    setPayModal(true)
  }

  const submitPayment = async () => {
    if (busy) return
    const amt = Number(pay.amount)
    if (!amt || amt <= 0) return toast.error('Amount must be > 0')
    if (amt > inv.balance) return toast.error(`Cannot exceed balance (${formatZAR(inv.balance)})`)
    setBusy(true)
    const res = await recordPayment(inv.id, {
      amount: amt,
      method: pay.method,
      reference: pay.reference || null,
      payment_date: pay.payment_date || null,
      notes: pay.notes || null,
    })
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to record payment')
    else { toast.success('Payment recorded'); setPayModal(false) }
  }

  const handleDeletePayment = async (p) => {
    if (!confirm(`Delete payment of ${formatZAR(p.amount)}?`)) return
    setBusy(true)
    const res = await deletePayment(p.id, inv.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to delete')
    else toast.success('Payment reversed')
  }

  const handleCancel = async () => {
    if (busy) return
    const reason = prompt('Cancel reason?')
    if (reason === null) return
    setBusy(true)
    const res = await cancelInvoice(inv.id, reason)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to cancel')
    else toast.success('Invoice cancelled')
  }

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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/invoices" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Invoices</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium font-mono">{inv.invoice_number}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Receipt className="w-8 h-8 text-emerald-600" />
              <span className="font-mono">{inv.invoice_number}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {inv.sd_customers?.company_name || 'Customer'} · Order {inv.sd_orders?.order_number || '—'}
            </p>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${statusBadgeClass(inv.status, inv.is_overdue)}`}>
            {inv.is_overdue ? 'overdue' : inv.status?.replace(/_/g, ' ')}
          </span>
        </motion.div>

        {/* Info + actions card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Invoice Date</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(inv.invoice_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Due Date</div>
              <div className="text-slate-800 dark:text-white font-medium">{formatDate(inv.due_date)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Total</div>
              <div className="text-slate-800 dark:text-white font-semibold">{formatZAR(inv.total_amount)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Balance</div>
              <div className="text-amber-600 dark:text-amber-400 font-semibold">{formatZAR(inv.balance)}</div>
            </div>
          </div>

          {(inv.status === 'draft' || (['issued', 'partially_paid'].includes(inv.status) && inv.balance > 0)) && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="flex flex-wrap gap-2">
                {inv.status === 'draft' && (
                  <button onClick={handleIssue} disabled={busy}
                    className="neu-raised neu-btn px-5 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 font-semibold text-sm">
                    <Send className="w-4 h-4" /> Issue Invoice
                  </button>
                )}
                {['issued', 'partially_paid'].includes(inv.status) && inv.balance > 0 && (
                  <button onClick={openPayModal} disabled={busy}
                    className="neu-raised neu-btn px-5 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 font-semibold text-sm">
                    <Plus className="w-4 h-4" /> Record Payment
                  </button>
                )}
                {['draft', 'issued'].includes(inv.status) && Number(inv.amount_paid || 0) === 0 && (
                  <button onClick={handleCancel} disabled={busy}
                    className="neu-raised neu-btn px-5 py-2.5 rounded-xl bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 disabled:opacity-50 font-semibold text-sm">
                    <XCircle className="w-4 h-4" /> Cancel Invoice
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Items */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Line Items
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Qty Delivered</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Unit Price</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Discount</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {items.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{it.description}</td>
                    <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{it.quantity_delivered}</td>
                    <td className="px-4 py-3 text-sm text-right font-mono text-slate-700 dark:text-slate-300">{formatZAR(it.unit_price)}</td>
                    <td className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-400">{it.discount_percent || 0}%</td>
                    <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-slate-800 dark:text-white">{formatZAR(it.line_total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-300">Subtotal</td>
                  <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(inv.subtotal)}</td>
                </tr>
                {Number(inv.discount_amount || 0) > 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-300">Discount</td>
                    <td className="px-4 py-3 text-sm text-right font-mono text-emerald-600 dark:text-emerald-400">-{formatZAR(inv.discount_amount)}</td>
                  </tr>
                )}
                {Number(inv.delivery_charge || 0) > 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-300">Delivery</td>
                    <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(inv.delivery_charge)}</td>
                  </tr>
                )}
                {Number(inv.other_charges || 0) > 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-300">Other</td>
                    <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(inv.other_charges)}</td>
                  </tr>
                )}
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-sm text-right text-slate-600 dark:text-slate-300">VAT ({inv.vat_rate}%)</td>
                  <td className="px-4 py-3 text-sm text-right font-mono text-slate-800 dark:text-white">{formatZAR(inv.vat_amount)}</td>
                </tr>
                <tr className="border-t border-slate-300 dark:border-slate-600">
                  <td colSpan={4} className="px-4 py-3 text-base font-bold text-right text-slate-800 dark:text-white">Total</td>
                  <td className="px-4 py-3 text-base font-bold text-right font-mono text-emerald-600 dark:text-emerald-400">{formatZAR(inv.total_amount)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </motion.div>

        {/* Payments */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="neu-raised rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Payments <span className="text-slate-400 dark:text-slate-500 font-normal">({payments.length})</span>
            </h2>
          </div>
          {payments.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No payments recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Method</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Reference</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Amount</th>
                    <th className="text-right px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatDate(p.payment_date)}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300 capitalize">{p.method || '—'}</td>
                      <td className="px-4 py-3 text-sm font-mono text-slate-600 dark:text-slate-400 text-xs">{p.reference || '—'}</td>
                      <td className="px-4 py-3 text-sm text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">{formatZAR(p.amount)}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDeletePayment(p)} disabled={busy}
                          className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                          title="Delete payment">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </main>

      {/* Payment modal */}
      {payModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Record Payment</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {inv.invoice_number} — balance {formatZAR(inv.balance)}
            </p>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Amount (ZAR)</label>
                <input type="number" min="0" step="0.01" value={pay.amount}
                  onChange={(e) => setPay({ ...pay, amount: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Method</label>
                <select value={pay.method}
                  onChange={(e) => setPay({ ...pay, method: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="eft">EFT</option>
                  <option value="cash">Cash</option>
                  <option value="cheque">Cheque</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Reference</label>
                <input value={pay.reference}
                  onChange={(e) => setPay({ ...pay, reference: e.target.value })}
                  placeholder="Bank ref / receipt #"
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Date</label>
                <input type="date" value={pay.payment_date}
                  onChange={(e) => setPay({ ...pay, payment_date: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes</label>
                <textarea rows={2} value={pay.notes}
                  onChange={(e) => setPay({ ...pay, notes: e.target.value })}
                  className="w-full px-3 py-2 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPayModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold text-slate-700 dark:text-slate-200">
                Cancel
              </button>
              <button onClick={submitPayment} disabled={busy}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50">
                {busy ? 'Saving...' : 'Record Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
