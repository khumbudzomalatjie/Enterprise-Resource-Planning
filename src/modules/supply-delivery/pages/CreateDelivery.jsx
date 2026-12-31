import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

export default function CreateDelivery() {
  const navigate = useNavigate()
  const { isDark } = useThemeStore()
  const {
    orders, ordersLoading, fetchOrders,
    fetchEligibleDeliveryItems, createDelivery,
    transportProviders, fetchTransportProviders,
  } = useSupplyDeliveryStore()

  const [orderId, setOrderId] = useState('')
  const [method, setMethod] = useState('supplier_direct')
  const [expectedDate, setExpectedDate] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [collectionAddress, setCollectionAddress] = useState('')
  const [providerId, setProviderId] = useState('')
  const [driverName, setDriverName] = useState('')
  const [vehicleReg, setVehicleReg] = useState('')
  const [transportCost, setTransportCost] = useState('0')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchOrders()
    fetchTransportProviders()
  }, [])

  useEffect(() => {
    if (!orderId) { setItems([]); return }
    (async () => {
      const res = await fetchEligibleDeliveryItems(orderId)
      if (res.success) {
        setItems(
          (res.data || []).map((it) => ({
            order_item_id: it.order_item_id,
            supplier_order_item_id: it.id,
            description: it.sd_order_items?.description || 'Item',
            supplier_name: it.sd_supplier_orders?.supplier_name || '',
            quantity_ordered: it.quantity_ordered,
            outstanding: Number(it.quantity_outstanding || 0),
            selected: false,
            quantity_delivered: Number(it.quantity_outstanding || 0),
          }))
        )
      }
    })()
  }, [orderId])

  const eligibleOrders = (orders || []).filter((o) =>
    ['confirmed', 'sourcing', 'in_fulfilment', 'partially_delivered'].includes(o.status)
  )

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)))
  }

  const toggleItem = (idx) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, selected: !it.selected } : it)))
  }

  const selectedItems = items.filter((it) => it.selected && Number(it.quantity_delivered) > 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!orderId) return toast.error('Select an order')
    if (selectedItems.length === 0) return toast.error('Select at least one item with quantity > 0')
    setSaving(true)
    const res = await createDelivery({
      order_id: orderId,
      method,
      expected_delivery_date: expectedDate || null,
      delivery_address: deliveryAddress || null,
      collection_address: method === 'ndanduleni_arranged' ? collectionAddress : null,
      transport_provider_id: providerId || null,
      driver_name: driverName || null,
      vehicle_registration: vehicleReg || null,
      transport_cost: Number(transportCost || 0),
      notes: notes || null,
      items: selectedItems.map((it) => ({
        order_item_id: it.order_item_id,
        supplier_order_item_id: it.supplier_order_item_id,
        quantity_delivered: Number(it.quantity_delivered),
        notes: null,
      })),
    })
    setSaving(false)
    if (res.success) {
      toast.success('Delivery scheduled')
      navigate(`/supply-delivery/deliveries/${res.data}`)
    } else {
      toast.error(res.error || 'Failed to create delivery')
    }
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/deliveries" className="hover:underline">Deliveries</Link>
            <ChevronRight className="w-4 h-4" />
            <span>New</span>
          </div>

          <h1 className="text-2xl font-bold mb-6">New Delivery</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="neu-raised rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Order</label>
                  <select
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                    disabled={ordersLoading}
                  >
                    <option value="">{ordersLoading ? 'Loading…' : 'Select an order'}</option>
                    {eligibleOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.order_number} — R {Number(o.total_amount || 0).toLocaleString('en-ZA')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Method</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                  >
                    <option value="supplier_direct">Supplier direct</option>
                    <option value="ndanduleni_arranged">Ndanduleni arranged</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Expected delivery</label>
                  <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Transport provider</label>
                  <select value={providerId} onChange={(e) => setProviderId(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent">
                    <option value="">— none —</option>
                    {transportProviders.map((p) => (
                      <option key={p.id} value={p.id}>{p.company_name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Delivery address</label>
                  <input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                    placeholder="Address where goods are delivered" />
                </div>
                {method === 'ndanduleni_arranged' && (
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-1">Collection address</label>
                    <input value={collectionAddress} onChange={(e) => setCollectionAddress(e.target.value)}
                      className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                      placeholder="Address where goods are collected from supplier" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Driver name</label>
                  <input value={driverName} onChange={(e) => setDriverName(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Vehicle registration</label>
                  <input value={vehicleReg} onChange={(e) => setVehicleReg(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Transport cost (ZAR)</label>
                  <input type="number" min="0" step="0.01" value={transportCost}
                    onChange={(e) => setTransportCost(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Notes</label>
                  <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                    className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                </div>
              </div>
            </div>

            <div className="neu-raised rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b dark:border-gray-700 font-semibold">Items to deliver</div>
              {items.length === 0 && orderId ? (
                <div className="p-6 text-sm text-gray-500">
                  No eligible supplier-order items with outstanding quantity. Ensure supplier order quantities
                  are set on the supplier order first.
                </div>
              ) : items.length === 0 ? (
                <div className="p-6 text-sm text-gray-500">Select an order to load items.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                    <tr>
                      <th className="px-3 py-2 w-8"></th>
                      <th className="px-3 py-2">Item</th>
                      <th className="px-3 py-2">Supplier</th>
                      <th className="px-3 py-2 text-right">Outstanding</th>
                      <th className="px-3 py-2 text-right w-32">Qty delivered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => (
                      <tr key={it.supplier_order_item_id} className="border-t dark:border-gray-700">
                        <td className="px-3 py-2">
                          <input type="checkbox" checked={it.selected}
                            onChange={() => toggleItem(idx)} />
                        </td>
                        <td className="px-3 py-2">{it.description}</td>
                        <td className="px-3 py-2 text-xs">{it.supplier_name}</td>
                        <td className="px-3 py-2 text-right">{it.outstanding}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number" min="0" step="0.001" max={it.outstanding}
                            value={it.quantity_delivered}
                            onChange={(e) => updateItem(idx, 'quantity_delivered', e.target.value)}
                            disabled={!it.selected}
                            className="neu-inset w-full px-2 py-1 rounded bg-transparent disabled:opacity-50"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex gap-2">
              <button type="submit" disabled={saving}
                className="neu-raised px-5 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2 disabled:opacity-50">
                <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Create Delivery'}
              </button>
              <button type="button" onClick={() => navigate('/supply-delivery/deliveries')}
                className="neu-raised px-5 py-2 rounded-lg">
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
