import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronRight, Search, History, ChevronDown, ChevronUp,
  Sparkles, Sun, Moon,
} from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const SEVERITY_BADGES = {
  info:     'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  warning:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  error:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  critical: 'bg-red-600 text-white',
}

export default function AuditLog() {
  const { isDark, toggleTheme } = useThemeStore()
  const { auditLog, auditLogLoading, fetchAuditLog } = useSupplyDeliveryStore()
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('')
  const [entityType, setEntityType] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    fetchAuditLog({
      severity: severity || undefined,
      entityType: entityType || undefined,
      search: search || undefined,
      limit: 500,
    })
  }, [severity, entityType])

  const runSearch = () => {
    fetchAuditLog({
      severity: severity || undefined,
      entityType: entityType || undefined,
      search: search || undefined,
      limit: 500,
    })
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') runSearch()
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Audit Trail</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <History className="w-8 h-8 text-emerald-600" />
              Audit Trail
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {auditLog.length} entries · full history of Supply &amp; Delivery actions
            </p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search action, entity, user, description..."
                className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400"
              />
            </div>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="">All Severities</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              <option value="critical">Critical</option>
            </select>
            <select value={entityType} onChange={(e) => setEntityType(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="">All Entities</option>
              <option value="sd_quotation">Quotation</option>
              <option value="sd_order">Order</option>
              <option value="sd_supplier_quote">Supplier Quote</option>
              <option value="sd_supplier_order">Supplier Order</option>
              <option value="sd_supplier_order_item">Supplier Order Line</option>
              <option value="sd_partial_delivery_approval">Partial Approval</option>
              <option value="sd_delivery">Delivery</option>
              <option value="sd_invoice">Invoice</option>
              <option value="sd_payment">Payment</option>
            </select>
            <button
              onClick={runSearch}
              className="neu-raised neu-btn px-6 py-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-semibold"
            >
              Search
            </button>
          </div>
        </motion.div>

        {auditLogLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading audit trail...</p>
          </div>
        ) : auditLog.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <History className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No audit entries</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm">
              {search || severity || entityType
                ? 'Try adjusting your filters'
                : 'Audit entries are created as you work through Supply & Delivery actions'}
            </p>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="neu-raised rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 w-10"></th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">When</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">User</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Action</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Entity</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {auditLog.map((row) => {
                    const isExpanded = expandedId === row.id
                    const hasDetails = row.old_values || row.new_values || row.description
                    return (
                      <>
                        <tr
                          key={row.id}
                          onClick={() => hasDetails && setExpandedId(isExpanded ? null : row.id)}
                          className={`transition-colors ${hasDetails ? 'hover:bg-slate-50 dark:hover:bg-slate-700/30 cursor-pointer' : ''}`}
                        >
                          <td className="px-4 py-3">
                            {hasDetails && (isExpanded
                              ? <ChevronUp className="w-4 h-4 text-slate-400" />
                              : <ChevronDown className="w-4 h-4 text-slate-400" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {new Date(row.created_at).toLocaleString('en-ZA')}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                            {row.user_email || '—'}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-white">
                            {row.action}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className="text-slate-500 dark:text-slate-400">{row.entity_type?.replace(/_/g, ' ')}</span>
                            {row.entity_name && (
                              <> · <span className="font-mono text-slate-700 dark:text-slate-300">{row.entity_name}</span></>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${SEVERITY_BADGES[row.severity] || ''}`}>
                              {row.severity || '—'}
                            </span>
                          </td>
                        </tr>
                        {isExpanded && hasDetails && (
                          <tr key={row.id + '-detail'} className="bg-slate-50 dark:bg-slate-700/30">
                            <td colSpan={6} className="px-4 py-4">
                              {row.description && (
                                <div className="text-sm mb-3 text-slate-700 dark:text-slate-300">
                                  <span className="text-slate-500 dark:text-slate-400">Description: </span>
                                  {row.description}
                                </div>
                              )}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                {row.old_values && Object.keys(row.old_values).length > 0 && (
                                  <div>
                                    <div className="text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider text-xs font-semibold">Before</div>
                                    <pre className="neu-inset rounded-xl p-3 overflow-x-auto font-mono text-slate-700 dark:text-slate-300">
{JSON.stringify(row.old_values, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                {row.new_values && Object.keys(row.new_values).length > 0 && (
                                  <div>
                                    <div className="text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider text-xs font-semibold">After</div>
                                    <pre className="neu-inset rounded-xl p-3 overflow-x-auto font-mono text-slate-700 dark:text-slate-300">
{JSON.stringify(row.new_values, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  )
}
