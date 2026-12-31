import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Search, History, ChevronDown, ChevronUp } from 'lucide-react'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'

const SEVERITY_BADGE = {
  info:     'bg-blue-100 text-blue-700',
  warning:  'bg-amber-100 text-amber-700',
  error:    'bg-red-100 text-red-700',
  critical: 'bg-red-600 text-white',
}

export default function AuditLog() {
  const { isDark } = useThemeStore()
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
    <div className={isDark ? 'dark' : ''}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link to="/supply-delivery" className="hover:underline">Supply &amp; Delivery</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Audit Trail</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <History className="w-6 h-6 text-emerald-400" />
              Audit Trail
            </h1>
            <span className="text-sm text-gray-500">{auditLog.length} entries</span>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search action, entity, user, description…"
                className="neu-inset w-full pl-9 pr-3 py-2 rounded-lg bg-transparent"
              />
            </div>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="neu-inset px-3 py-2 rounded-lg bg-transparent text-sm"
            >
              <option value="">All severities</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              <option value="critical">Critical</option>
            </select>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="neu-inset px-3 py-2 rounded-lg bg-transparent text-sm"
            >
              <option value="">All entities</option>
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
              className="neu-raised px-4 py-2 rounded-lg text-sm bg-[#0D5F89] text-white"
            >
              Search
            </button>
          </div>

          {auditLogLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : auditLog.length === 0 ? (
            <div className="neu-inset rounded-xl p-12 text-center text-gray-500">
              <History className="w-10 h-10 mx-auto mb-3 opacity-50" />
              No audit entries match your filters.
            </div>
          ) : (
            <div className="neu-raised rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-left">
                  <tr>
                    <th className="px-3 py-2 w-8"></th>
                    <th className="px-3 py-2">When</th>
                    <th className="px-3 py-2">User</th>
                    <th className="px-3 py-2">Action</th>
                    <th className="px-3 py-2">Entity</th>
                    <th className="px-3 py-2">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLog.map((row) => {
                    const isExpanded = expandedId === row.id
                    const hasDetails = row.old_values || row.new_values || row.description
                    return (
                      <>
                        <tr
                          key={row.id}
                          onClick={() => setExpandedId(isExpanded ? null : row.id)}
                          className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                        >
                          <td className="px-3 py-2">
                            {hasDetails && (isExpanded
                              ? <ChevronUp className="w-4 h-4 text-gray-400" />
                              : <ChevronDown className="w-4 h-4 text-gray-400" />
                            )}
                          </td>
                          <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                            {new Date(row.created_at).toLocaleString('en-ZA')}
                          </td>
                          <td className="px-3 py-2 text-xs">{row.user_email || '—'}</td>
                          <td className="px-3 py-2 font-medium">{row.action}</td>
                          <td className="px-3 py-2 text-xs">
                            <span className="text-gray-500">{row.entity_type?.replace(/_/g, ' ')}</span>
                            {row.entity_name && <> · <span className="font-mono">{row.entity_name}</span></>}
                          </td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${SEVERITY_BADGE[row.severity] || ''}`}>
                              {row.severity || '—'}
                            </span>
                          </td>
                        </tr>
                        {isExpanded && hasDetails && (
                          <tr key={row.id + '-detail'} className="border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                            <td colSpan={6} className="px-3 py-3">
                              {row.description && (
                                <div className="text-sm mb-2"><span className="text-gray-500">Description:</span> {row.description}</div>
                              )}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                {row.old_values && Object.keys(row.old_values).length > 0 && (
                                  <div>
                                    <div className="text-gray-500 mb-1">Before</div>
                                    <pre className="neu-inset rounded p-2 overflow-x-auto font-mono">
                                      {JSON.stringify(row.old_values, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                {row.new_values && Object.keys(row.new_values).length > 0 && (
                                  <div>
                                    <div className="text-gray-500 mb-1">After</div>
                                    <pre className="neu-inset rounded p-2 overflow-x-auto font-mono">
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
          )}
        </motion.div>
      </div>
    </div>
  )
}
