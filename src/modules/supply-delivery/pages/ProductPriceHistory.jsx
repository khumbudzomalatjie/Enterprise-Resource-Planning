import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { ChevronRight, Sparkles, Sun, Moon, History, ArrowRight } from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

const formatDate = (date) =>
  date ? new Date(date).toLocaleString('en-ZA', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  }) : '—'

export default function ProductPriceHistory() {
  const { id } = useParams() // product id, optional
  const { isDark, toggleTheme } = useThemeStore()
  const { priceHistory, priceHistoryLoading, fetchPriceHistory, products, fetchProducts } =
    useSupplyDeliveryStore()

  useEffect(() => {
    fetchPriceHistory(id || null)
    if (id && products.length === 0) fetchProducts()
  }, [id])

  const product = useMemo(
    () => (id ? products.find((p) => p.id === id) : null),
    [id, products]
  )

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
          <Link to="/supply-delivery/products" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Products</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Price History</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <History className="w-8 h-8 text-emerald-600" />
            Price History
          </h1>
          {product && (
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {product.name} {product.sku && <span className="font-mono">({product.sku})</span>}
            </p>
          )}
          {!id && <p className="text-slate-500 dark:text-slate-400 mt-1">All products — most recent changes</p>}
        </motion.div>

        {priceHistoryLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          </div>
        ) : priceHistory.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <History className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No price changes recorded yet</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm">
              Price history is captured automatically when a product price is changed.
            </p>
          </motion.div>
        ) : (
          <div className="neu-raised rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  {!id && <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Product</th>}
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Old Price</th>
                  <th className="px-3 py-3"></th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">New Price</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Changed</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {priceHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    {!id && (
                      <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">
                        {h.sd_products?.name || '—'}
                        {h.sd_products?.sku && (
                          <span className="block text-xs font-mono text-slate-400">{h.sd_products.sku}</span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3 text-sm text-right text-slate-500 dark:text-slate-400">
                      {h.old_price != null ? formatZAR(h.old_price) : '—'}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-400">
                      <ArrowRight className="w-4 h-4 inline" />
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">
                      {formatZAR(h.new_price)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(h.changed_at)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{h.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
