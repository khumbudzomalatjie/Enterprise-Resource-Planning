import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, CheckCircle2, Plus, Trash2, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import { useThemeStore } from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const zar = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function EnquiryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const {
    currentEnquiry, enquiryLoading, fetchEnquiry,
    selectQuote, deleteQuote, createSupplierOrderFromQuote,
  } = useSupplyDeliveryStore()

  const [busy, setBusy] = useState(false)

  useEffect(() => { if (id) fetchEnquiry(id) }, [id])

  const quotes = currentEnquiry?.sd_supplier_quotes || []
  const selected = quotes.find((q) => q.is_selected)
  const orderItems = currentEnquiry?.sd_orders?.sd_order_items || []

  const comparisonRows = useMemo(() => {
    return orderItems.map((oi) => {
      const row = { item: oi, quotes: {} }
      quotes.forEach((q) => {
        const qi = (q.sd_supplier_quote_items || []).find((x) => x.order_item_id === oi.id)
        row.quotes[q.id] = qi || null
      })
      return row
    })
  }, [orderItems, quotes])

  const handleSelect = async (q) => {
    if (busy) return
    setBusy(true)
    const res = await selectQuote(id, q.id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to select quote')
    else toast.success('Quote selected')
  }

  const handleDelete = async (q) => {
    if (!confirm(`Delete quote from ${q.supplier_name}?`)) return
    setBusy(true)
    const res = await deleteQuote(q.id, id)
    setBusy(false)
    if (!res.success) toast.error(res.error || 'Failed to delete quote')
    else toast.success('Quote deleted')
  }

  const handleCreateSupplierOrder = async () => {
    if (!selected) return
    if (!confirm(`Create supplier order from ${selected.supplier_name}?`)) return
    setBusy(true)
    const res = await createSupplierOrderFromQuote(selected.id)
    setBusy(false)
    if (res.success) {
      toast.success('Supplier order created')
      navigate(`/supply-delivery/supplier-orders/${res.data}`)
    } else {
      toast.error(res.error || 'Failed to create supplier order')
    }
  }

  if (enquiryLoading || !currentEnquiry) {
    return (
      <div className={isDark ? 'dark' : ''}>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-500">Loading…</div>
      </div>
    )
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/enquiries" className="hover:underline">Enquiries</Link>
            <ChevronRight className="w-4 h-4" />
            <span>{currentEnquiry.enquiry_number}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">{currentEnquiry.enquiry_number}</h1>
              <p className="text-sm text-gray-500">
                Order {currentEnquiry.sd_orders?.order_number} · {quotes.length} quotes
                {selected && <> · <span className="text-emerald-600 font-semibold">selected: {selected.supplier_name}</span></>}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/supply-delivery/enquiries/${id}/quotes/new`)}
                className="neu-raised px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Quote
              </button>
              {selected && (
                <button
                  onClick={handleCreateSupplierOrder}
                  disabled={busy}
                  className="neu-raised px-4 py-2 rounded-lg flex items-center gap-2 bg-[#0D5F89] text-white disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" /> Create Supplier Order
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {quotes.map((q) => (
              <div
                key={q.id}
                className={`neu-raised rounded-xl p-4 relative ${q.is_selected ? 'ring-2 ring-emerald-500' : ''}`}
              >
                {q.is_selected && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 absolute top-3 right-3" />
                )}
                <h3 className="font-semibold">{q.supplier_name}</h3>
                <p className="text-xs text-gray-500 mb-2 capitalize">
                  {q.supplier_type?.replace(/_/g, ' ')}
                  {q.quote_reference && ` · ${q.quote_reference}`}
                </p>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between"><span className="text-gray-500">Total</span><span className="font-semibold">{zar(q.total_cost)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Delivery</span><span>{zar(q.delivery_cost)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Lead time</span><span>{q.lead_time_days ?? '—'} days</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Available</span><span>{q.availability || '—'}</span></div>
                  <div className="flex justify-between font-semibold border-t dark:border-gray-700 pt-2 mt-2">
                    <span>Grand total</span><span>{zar((Number(q.total_cost)||0) + (Number(q.delivery_cost)||0))}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  {!q.is_selected && (
                    <button
                      onClick={() => handleSelect(q)}
                      disabled={busy}
                      className="flex-1 text-xs px-2 py-1.5 rounded bg-emerald-600 text-white disabled:opacity-50"
                    >
                      Select
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(q)}
                    disabled={busy}
                    className="text-xs px-2 py-1.5 rounded border text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {quotes.length > 0 && (
            <div className="neu-raised rounded-xl overflow-x-auto">
              <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Line-by-line comparison</div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2">Qty</th>
                    {quotes.map((q) => (
                      <th key={q.id} className="px-3 py-2">{q.supplier_name}{q.is_selected ? ' ✓' : ''}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map(({ item, quotes: byQuote }) => (
                    <tr key={item.id} className="border-t dark:border-gray-700">
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2">{item.quantity_ordered}</td>
                      {quotes.map((q) => {
                        const qi = byQuote[q.id]
                        return (
                          <td key={q.id} className="px-3 py-2">
                            {qi ? (
                              <div>
                                <div className="font-mono">{zar(qi.unit_cost)}</div>
                                <div className="text-xs text-gray-500">
                                  avail: {qi.available_quantity ?? '—'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400">—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {quotes.length === 0 && (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              No supplier quotes yet. Click <b>Add Quote</b> to record one.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
