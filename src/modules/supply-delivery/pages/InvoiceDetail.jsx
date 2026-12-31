import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Send, Plus, Trash2, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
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

export default function InvoiceDetail() {
  const { id } = useParams()
  const { isDark } = useThemeStore()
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

  const inv = currentInvoice
  if (invoiceLoading || !inv) {
    return (
      <div className={isDark ? 'dark' : ''}>
        <Navbar />
        <div className="text-center py-12 text-gray-500">Loading…</div>
      </div>
    )
  }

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
    if (amt > inv.balance) return toast.error(`Cannot exceed balance (${zar(inv.balance)})`)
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
    if (!confirm(`Delete payment of ${zar(p.amount)}?`)) return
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/invoices" className="hover:underline">Invoices</Link>
            <ChevronRight className="w-4 h-4" />
            <span>{inv.invoice_number}</span>
          </div>

          <div className="neu-raised rounded-xl p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold font-mono">{inv.invoice_number}</h1>
                <p className="text-sm text-gray-500">
                  {inv.sd_customers?.company_name || 'Customer'} · Order {inv.sd_orders?.order_number || '—'}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm text-white self-start ${inv.is_overdue ? 'bg-red-600' : 'bg-[#0D5F89]'}`}>
                {inv.is_overdue ? 'overdue' : inv.status?.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
              <div><div className="text-gray-500">Invoice date</div><div>{inv.invoice_date}</div></div>
              <div><div className="text-gray-500">Due date</div><div>{inv.due_date || '—'}</div></div>
              <div><div className="text-gray-500">Total</div><div className="font-semibold">{zar(inv.total_amount)}</div></div>
              <div><div className="text-gray-500">Balance</div><div className="font-semibold text-amber-500">{zar(inv.balance)}</div></div>
            </div>

            <div className="mt-4 pt-4 border-t dark:border-gray-700 flex flex-wrap gap-2">
              {inv.status === 'draft' && (
                <button onClick={handleIssue} disabled={busy}
                  className="neu-raised px-4 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2 disabled:opacity-50">
                  <Send className="w-4 h-4" /> Issue Invoice
                </button>
              )}
              {['issued', 'partially_paid'].includes(inv.status) && inv.balance > 0 && (
                <button onClick={openPayModal} disabled={busy}
                  className="neu-raised px-4 py-2 rounded-lg bg-emerald-600 text-white flex items-center gap-2 disabled:opacity-50">
                  <Plus className="w-4 h-4" /> Record Payment
                </button>
              )}
              {['draft', 'issued'].includes(inv.status) && Number(inv.amount_paid || 0) === 0 && (
                <button onClick={handleCancel} disabled={busy}
                  className="neu-raised px-4 py-2 rounded-lg text-red-600 flex items-center gap-2 disabled:opacity-50">
                  <XCircle className="w-4 h-4" /> Cancel Invoice
                </button>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="neu-raised rounded-xl overflow-hidden mb-6">
            <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Line items</div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                <tr>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2 text-right">Qty delivered</th>
                  <th className="px-3 py-2 text-right">Unit price</th>
                  <th className="px-3 py-2 text-right">Discount</th>
                  <th className="px-3 py-2 text-right">Line total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-t dark:border-gray-700">
                    <td className="px-3 py-2">{it.description}</td>
                    <td className="px-3 py-2 text-right">{it.quantity_delivered}</td>
                    <td className="px-3 py-2 text-right font-mono">{zar(it.unit_price)}</td>
                    <td className="px-3 py-2 text-right">{it.discount_percent || 0}%</td>
                    <td className="px-3 py-2 text-right font-mono">{zar(it.line_total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 dark:bg-gray-800 text-sm">
                <tr><td colSpan={4} className="px-3 py-2 text-right">Subtotal</td><td className="px-3 py-2 text-right font-mono">{zar(inv.subtotal)}</td></tr>
                {Number(inv.discount_amount || 0) > 0 && (
                  <tr><td colSpan={4} className="px-3 py-2 text-right">Discount</td><td className="px-3 py-2 text-right font-mono">-{zar(inv.discount_amount)}</td></tr>
                )}
                {Number(inv.delivery_charge || 0) > 0 && (
                  <tr><td colSpan={4} className="px-3 py-2 text-right">Delivery</td><td className="px-3 py-2 text-right font-mono">{zar(inv.delivery_charge)}</td></tr>
                )}
                {Number(inv.other_charges || 0) > 0 && (
                  <tr><td colSpan={4} className="px-3 py-2 text-right">Other</td><td className="px-3 py-2 text-right font-mono">{zar(inv.other_charges)}</td></tr>
                )}
                <tr><td colSpan={4} className="px-3 py-2 text-right">VAT ({inv.vat_rate}%)</td><td className="px-3 py-2 text-right font-mono">{zar(inv.vat_amount)}</td></tr>
                <tr><td colSpan={4} className="px-3 py-2 text-right font-semibold">Total</td><td className="px-3 py-2 text-right font-mono font-semibold">{zar(inv.total_amount)}</td></tr>
              </tfoot>
            </table>
          </div>

          {/* Payments */}
          <div className="neu-raised rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">
              Payments <span className="text-gray-500 font-normal">({payments.length})</span>
            </div>
            {payments.length === 0 ? (
              <div className="p-6 text-sm text-gray-500">No payments recorded yet.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Method</th>
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-t dark:border-gray-700">
                      <td className="px-3 py-2">{p.payment_date}</td>
                      <td className="px-3 py-2 capitalize">{p.method || '—'}</td>
                      <td className="px-3 py-2 font-mono text-xs">{p.reference || '—'}</td>
                      <td className="px-3 py-2 text-right font-mono">{zar(p.amount)}</td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => handleDeletePayment(p)} disabled={busy}
                          className="text-red-600 p-1 rounded hover:bg-red-50 disabled:opacity-50" title="Delete payment">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </div>

      {/* Payment modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="neu-raised rounded-xl p-6 w-full max-w-md bg-[#0f172a] text-white">
            <h2 className="text-lg font-semibold mb-1">Record Payment</h2>
            <p className="text-sm text-gray-400 mb-4">
              {inv.invoice_number} — balance {zar(inv.balance)}
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Amount (ZAR)</label>
                <input type="number" min="0" step="0.01" value={pay.amount}
                  onChange={(e) => setPay({ ...pay, amount: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Method</label>
                <select value={pay.method}
                  onChange={(e) => setPay({ ...pay, method: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent">
                  <option value="eft">EFT</option>
                  <option value="cash">Cash</option>
                  <option value="cheque">Cheque</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">Reference</label>
                <input value={pay.reference}
                  onChange={(e) => setPay({ ...pay, reference: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  placeholder="Bank ref / receipt #" />
              </div>
              <div>
                <label className="block text-sm mb-1">Payment date</label>
                <input type="date" value={pay.payment_date}
                  onChange={(e) => setPay({ ...pay, payment_date: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-sm mb-1">Notes</label>
                <textarea rows={2} value={pay.notes}
                  onChange={(e) => setPay({ ...pay, notes: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-5">
              <button onClick={() => setPayModal(false)} className="neu-raised px-4 py-2 rounded-lg text-sm">
                Cancel
              </button>
              <button onClick={submitPayment} disabled={busy}
                className="neu-raised px-4 py-2 rounded-lg text-sm bg-emerald-600 text-white disabled:opacity-50">
                {busy ? 'Saving…' : 'Record Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
