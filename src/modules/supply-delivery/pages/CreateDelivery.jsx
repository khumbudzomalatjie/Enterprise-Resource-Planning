import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Truck, Save
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

export default function CreateDelivery() {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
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
          <Link to="/supply-delivery/deliveries" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Deliveries</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">New</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Truck className="w-8 h-8 text-emerald-600" />
            New Delivery
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Schedule a delivery for an order with outstanding items
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Delivery details */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="neu-raised rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
              Delivery Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Order</label>
                <select
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                  disabled={ordersLoading}
                >
                  <option value="">{ordersLoading ? 'Loading...' : 'Select an order'}</option>
                  {eligibleOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.order_number} — {formatZAR(o.total_amount)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <option value="supplier_direct">Supplier Direct</option>
                  <option value="ndanduleni_arranged">Ndanduleni Arranged</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Expected Delivery</label>
                <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Transport Provider</label>
                <select value={providerId} onChange={(e) => setProviderId(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="">— none —</option>
                  {transportProviders.map((p) => (
                    <option key={p.id} value={p.id}>{p.company_name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Delivery Address</label>
                <input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                  placeholder="Address where goods are delivered" />
              </div>
              {method === 'ndanduleni_arranged' && (
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Collection Address</label>
                  <input value={collectionAddress} onChange={(e) => setCollectionAddress(e.target.value)}
                    className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
                    placeholder="Address where goods are collected from supplier" />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Driver Name</label>
                <input value={driverName} onChange={(e) => setDriverName(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Vehicle Registration</label>
                <input value={vehicleReg} onChange={(e) => setVehicleReg(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Transport Cost (ZAR)</label>
                <input type="number" min="0" step="0.01" value={transportCost}
                  onChange={(e) => setTransportCost(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
              </div>
            </div>
          </motion.div>

          {/* Items card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Items to Deliver
              </h2>
            </div>

            {items.length === 0 && orderId ? (
              <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
                No eligible supplier-order items with outstanding quantity.
                Ensure supplier order quantities are set on the supplier order first.
              </div>
            ) : items.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
                Select an order to load items.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-100 dark:bg-slate-700/50">
                    <tr>
                      <th className="text-left px-4 py-3 w-10"></th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Item</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Supplier</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Outstanding</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-36">Qty Delivered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {items.map((it, idx) => (
                      <tr key={it.supplier_order_item_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3">
                          <input type="checkbox" checked={it.selected}
                            onChange={() => toggleItem(idx)}
                            className="w-4 h-4 accent-emerald-600" />
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{it.description}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">{it.supplier_name}</td>
                        <td className="px-4 py-3 text-sm text-right text-slate-700 dark:text-slate-300">{it.outstanding}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number" min="0" step="0.001" max={it.outstanding}
                            value={it.quantity_delivered}
                            onChange={(e) => updateItem(idx, 'quantity_delivered', e.target.value)}
                            disabled={!it.selected}
                            className="w-full px-2 py-1.5 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 disabled:opacity-50"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="flex flex-col sm:flex-row gap-3">
            <button type="submit" disabled={saving}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 font-semibold">
              <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Create Delivery'}
            </button>
            <button type="button" onClick={() => navigate('/supply-delivery/deliveries')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold">
              Cancel
            </button>
          </motion.div>
        </form>
      </main>
    </div>
  )
}
