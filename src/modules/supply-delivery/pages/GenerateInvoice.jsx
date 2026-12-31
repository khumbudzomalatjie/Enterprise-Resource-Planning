import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Receipt } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const zar = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function GenerateInvoice() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderIdFromUrl = searchParams.get('orderId')

  const { isDark } = useThemeStore()
  const { orders, ordersLoading, fetchOrders, checkInvoiceEligibility, generateInvoice } = useSupplyDeliveryStore()

  const [selected, setSelected] = useState(orderIdFromUrl || '')
  const [checking, setChecking] = useState(false)
  const [eligibility, setEligibility] = useState(null)
  const [dueDays, setDueDays] = useState('30')
  const [generating, setGenerating] = useState(false)

  // Guard so we only auto-check the URL order once
  const autoCheckedRef = useRef(false)

  useEffect(() => {
    fetchOrders()
  }, [])

  const runCheck = async (orderId) => {
    setSelected(orderId)
    setEligibility(null)
    if (!orderId) return
    setChecking(true)
    const res = await checkInvoiceEligibility(orderId)
    setChecking(false)
    if (res.success) setEligibility(res.data)
    else toast.error(res.error || 'Check failed')
  }

  // Auto-check when arriving with ?orderId=...
  useEffect(() => {
    if (!orderIdFromUrl || autoCheckedRef.current) return
    autoCheckedRef.current = true
    runCheck(orderIdFromUrl)
  }, [orderIdFromUrl])

  const eligibleOrders = (orders || []).filter((o) =>
    ['delivered', 'closed'].includes(o.status)
  )

  const handleGenerate = async () => {
    if (!selected || !eligibility?.eligible) return
    setGenerating(true)
    const res = await generateInvoice(selected, Number(dueDays || 30))
    setGenerating(false)
    if (res.success) {
      toast.success('Invoice generated')
      navigate(`/supply-delivery/invoices/${res.data}`)
    } else {
      toast.error(res.error || 'Failed to generate invoice')
    }
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/supply-delivery/invoices" className="hover:underline">Invoices</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Generate</span>
          </div>

          <h1 className="text-2xl font-bold mb-6">Generate Invoice from Order</h1>

          <div className="neu-raised rounded-xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1">Order</label>
              <select
                value={selected}
                onChange={(e) => runCheck(e.target.value)}
                className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent"
                disabled={ordersLoading}
              >
                <option value="">{ordersLoading ? 'Loading…' : 'Select a delivered/closed order'}</option>
                {eligibleOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.order_number} — {o.status.replace(/_/g, ' ')} — {zar(o.total_amount)}
                  </option>
                ))}
              </select>
              {eligibleOrders.length === 0 && !ordersLoading && (
                <p className="text-xs text-amber-600 mt-1">
                  No orders are delivered or closed. Complete deliveries first.
                </p>
              )}
            </div>

            {checking && (
              <div className="text-sm text-gray-500">Checking eligibility…</div>
            )}

            {eligibility && !checking && (
              <div className={`rounded-lg p-3 text-sm ${eligibility.eligible ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                {eligibility.eligible ? '✓ Eligible for invoicing' : '✗ ' + eligibility.reason}
              </div>
            )}

            {eligibility?.eligible && (
              <div>
                <label className="block text-sm font-medium mb-1">Payment terms (days)</label>
                <input type="number" min="0" value={dueDays}
                  onChange={(e) => setDueDays(e.target.value)}
                  className="neu-inset w-full px-3 py-2 rounded-lg bg-transparent" />
                <p className="text-xs text-gray-500 mt-1">
                  Due date = invoice date + {dueDays || 30} days.
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleGenerate}
                disabled={generating || !eligibility?.eligible}
                className="neu-raised px-5 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2 disabled:opacity-50"
              >
                <Receipt className="w-4 h-4" /> {generating ? 'Generating…' : 'Generate Invoice'}
              </button>
              <button onClick={() => navigate('/supply-delivery/invoices')}
                className="neu-raised px-5 py-2 rounded-lg">
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
