import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

export default function AddSupplierQuote() {
  const { id: enquiryId } = useParams()
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const {
    currentEnquiry, enquiryLoading, fetchEnquiry,
    suppliers, fetchSuppliers, procurementVendors, fetchProcurementVendors,
    addSupplierQuote,
  } = useSupplyDeliveryStore()

  const [supplierType, setSupplierType] = useState('external_supplier')
  const [supplierId, setSupplierId] = useState('')
  const [supplierName, setSupplierName] = useState('')
  const [quoteRef, setQuoteRef] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [leadTime, setLeadTime] = useState('')
  const [availability, setAvailability] = useState('')
  const [deliveryCost, setDeliveryCost] = useState('0')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (enquiryId) fetchEnquiry(enquiryId)
    fetchSuppliers()
    fetchProcurementVendors()
  }, [enquiryId])

  useEffect(() => {
    const orderItems = currentEnquiry?.sd_orders?.sd_order_items || []
    if (orderItems.length && items.length === 0) {
      setItems(orderItems.map((oi) => ({
        order_item_id: oi.id,
        description: oi.description,
        quantity: oi.quantity_ordered,
        unit_cost: '',
        line_total: 0,
        available_quantity: oi.quantity_ordered,
      })))
    }
  }, [currentEnquiry])

  useEffect(() => {
    if (supplierType === 'external_supplier') {
      const s = suppliers.find((x) => x.id === supplierId)
      setSupplierName(s?.company_name || '')
    } else {
      const v = procurementVendors.find((x) => x.id === supplierId)
      setSupplierName(v?.company_name || v?.trading_name || '')
    }
  }, [supplierId, supplierType, suppliers, procurementVendors])

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => {
      if (i !== idx) return it
      const next = { ...it, [field]: value }
      if (field === 'quantity' || field === 'unit_cost') {
        next.line_total = Number(next.quantity || 0) * Number(next.unit_cost || 0)
      }
      return next
    }))
  }

  const totalCost = items.reduce((sum, it) => sum + Number(it.line_total || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!supplierName) return toast.error('Select a supplier')
    if (items.some((it) => !it.unit_cost)) return toast.error('Enter unit cost for every line')
    setSaving(true)
    const res = await addSupplierQuote({
      enquiry_id: enquiryId,
      supplier_type: supplierType,
      supplier_id: supplierId || null,
      supplier_name: supplierName,
      quote_reference: quoteRef || null,
      valid_until: validUntil || null,
      total_cost: totalCost,
      delivery_cost: Number(deliveryCost || 0),
      lead_time_days: leadTime ? Number(leadTime) : null,
      availability: availability || null,
      notes: notes || null,
      items: items.map((it) => ({
        order_item_id: it.order_item_id,
        description: it.description,
        quantity: Number(it.quantity),
        unit_cost: Number(it.unit_cost),
        line_total: Number(it.line_total),
        available_quantity: it.available_quantity ? Number(it.available_quantity) : null,
      })),
    })
    setSaving(false)
    if (res.success) {
      toast.success('Quote recorded')
      navigate(`/supply-delivery/enquiries/${enquiryId}`)
    } else {
      toast.error(res.error || 'Failed to record quote')
    }
  }

  if (enquiryLoading || !currentEnquiry) {
    return (
      <div className={isDark ? 'dark' : ''}>
        <Navbar />
        <div className="text-center py-12 text-gray-500">Loading…</div>
      </div>
    )
  }

  const supplierOptions = supplierType === 'external_supplier' ? suppliers : procurementVendors

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/enquiries" className="hover:underline">Enquiries</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to={`/supply-delivery/enquiries/${enquiryId}`} className="hover:underline">{currentEnquiry.enquiry_number}</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Add Quote</span>
          </div>

          <h1 className="text-2xl font-bold mb-6">Add Supplier Quote</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="neu-raised rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier type</label>
                  <select
                    value={supplierType}
                    onChange={(e) => { setSupplierType(e.target.value); setSupplierId('') }}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  >
                    <option value="external_supplier">External supplier</option>
                    <option value="procurement_vendor">Procurement vendor (read-only)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  >
                    <option value="">— select —</option>
                    {supplierOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.company_name}{s.vendor_code ? ` (${s.vendor_code})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Quote reference</label>
                  <input
                    value={quoteRef}
                    onChange={(e) => setQuoteRef(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Valid until</label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Lead time (days)</label>
                  <input
                    type="number" min="0" value={leadTime}
                    onChange={(e) => setLeadTime(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Availability</label>
                  <input
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    placeholder="e.g. in stock, 7-day lead"
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Delivery cost (ZAR)</label>
                  <input
                    type="number" min="0" step="0.01" value={deliveryCost}
                    onChange={(e) => setDeliveryCost(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                />
              </div>
            </div>

            <div className="neu-raised rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Line items</div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2 w-24">Qty</th>
                    <th className="px-3 py-2 w-32">Unit cost</th>
                    <th className="px-3 py-2 w-32">Line total</th>
                    <th className="px-3 py-2 w-24">Avail.</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={it.order_item_id} className="border-t dark:border-gray-700">
                      <td className="px-3 py-2">{it.description}</td>
                      <td className="px-3 py-2">
                        <input
                          type="number" min="0" step="0.001" value={it.quantity}
                          onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                          className="neu-inset w-full px-2 py-1 rounded bg-transparent"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number" min="0" step="0.01" value={it.unit_cost}
                          onChange={(e) => updateItem(idx, 'unit_cost', e.target.value)}
                          className="neu-inset w-full px-2 py-1 rounded bg-transparent"
                        />
                      </td>
                      <td className="px-3 py-2 font-mono">
                        R {Number(it.line_total || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number" min="0" step="0.001" value={it.available_quantity}
                          onChange={(e) => updateItem(idx, 'available_quantity', e.target.value)}
                          className="neu-inset w-full px-2 py-1 rounded bg-transparent"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-4 py-3 border-t dark:border-gray-700 flex justify-end gap-4 text-sm">
                <span className="text-gray-500">Total cost</span>
                <span className="font-semibold">
                  R {totalCost.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="neu-raised px-5 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Quote'}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/supply-delivery/enquiries/${enquiryId}`)}
                className="neu-raised px-5 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
