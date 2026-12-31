import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Receipt, CheckCircle2, AlertTriangle
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

export default function GenerateInvoice() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderIdFromUrl = searchParams.get('orderId')

  const { isDark, toggleTheme } = useThemeStore()
  const { orders, ordersLoading, fetchOrders, checkInvoiceEligibility, generateInvoice } = useSupplyDeliveryStore()

  const [selected, setSelected] = useState(orderIdFromUrl || '')
  const [checking, setChecking] = useState(false)
  const [eligibility, setEligibility] = useState(null)
  const [dueDays, setDueDays] = useState('30')
  const [generating, setGenerating] = useState(false)

  const autoCheckedRef = useRef(false)

  useEffect(() => { fetchOrders() }, [])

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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/invoices" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Invoices</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Generate</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Receipt className="w-8 h-8 text-emerald-600" />
            Generate Invoice from Order
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            The order must be fully delivered or formally closed to invoice
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="neu-raised rounded-2xl p-6 space-y-5">

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Order
            </label>
            <select
              value={selected}
              onChange={(e) => runCheck(e.target.value)}
              className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
              disabled={ordersLoading}
            >
              <option value="">{ordersLoading ? 'Loading...' : 'Select a delivered/closed order'}</option>
              {eligibleOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order_number} — {o.status.replace(/_/g, ' ')} — {formatZAR(o.total_amount)}
                </option>
              ))}
            </select>
            {eligibleOrders.length === 0 && !ordersLoading && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                No orders are delivered or closed. Complete deliveries first.
              </p>
            )}
          </div>

          {checking && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600"></div>
              Checking eligibility...
            </div>
          )}

          {eligibility && !checking && (
            <div className={`rounded-xl p-4 text-sm flex items-start gap-3 ${
              eligibility.eligible
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300'
            }`}>
              {eligibility.eligible
                ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
                : <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />}
              <div>
                {eligibility.eligible ? 'Eligible for invoicing' : eligibility.reason}
              </div>
            </div>
          )}

          {eligibility?.eligible && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Payment Terms (days)
              </label>
              <input type="number" min="0" value={dueDays}
                onChange={(e) => setDueDays(e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Due date = invoice date + {dueDays || 30} days.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleGenerate}
              disabled={generating || !eligibility?.eligible}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 font-semibold"
            >
              <Receipt className="w-5 h-5" /> {generating ? 'Generating...' : 'Generate Invoice'}
            </button>
            <button onClick={() => navigate('/supply-delivery/invoices')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold">
              Cancel
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
