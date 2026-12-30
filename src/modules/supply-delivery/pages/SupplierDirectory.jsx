import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { USER_ROLES } from '../../../types/authTypes'
import toast from 'react-hot-toast'
import {
  Search, Plus, Eye, Edit, Trash2, ChevronRight, Sparkles, Sun, Moon,
  ShoppingCart, Truck, Lock, CheckCircle2, Ban, Mail, Phone, MapPin
} from 'lucide-react'

const getProcurementCategoryLabel = (category) => {
  const labels = {
    cleaning_chemicals: 'Cleaning Chemicals',
    equipment: 'Equipment',
    ppe: 'PPE & Safety',
    consumables: 'Consumables',
    uniforms: 'Uniforms',
    vehicle_maintenance: 'Vehicle Maintenance',
    office_supplies: 'Office Supplies',
    other: 'Other',
  }
  return labels[category] || category?.replace('_', ' ') || 'N/A'
}

export default function SupplierDirectory() {
  const {
    suppliers, suppliersLoading, fetchSuppliers, updateSupplier, deleteSupplier,
    procurementVendors, procurementVendorsLoading, fetchProcurementVendors,
  } = useSupplyDeliveryStore()
  const { profile } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const navigate = useNavigate()

  const [tab, setTab] = useState('procurement') // 'procurement' | 'external'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [supplierToDelete, setSupplierToDelete] = useState(null)
  const [processing, setProcessing] = useState(null)

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  useEffect(() => {
    if (tab === 'procurement') loadProcurementVendors()
    else loadExternalSuppliers()
  }, [tab, statusFilter, categoryFilter])

  const loadProcurementVendors = () => {
    const filters = {}
    if (statusFilter !== 'all') filters.status = statusFilter
    if (categoryFilter !== 'all') filters.category = categoryFilter
    fetchProcurementVendors(filters)
  }

  const loadExternalSuppliers = () => {
    const filters = {}
    if (statusFilter === 'active' || statusFilter === 'inactive') filters.active = statusFilter
    fetchSuppliers(filters)
  }

  const filteredVendors = procurementVendors.filter((v) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      v.company_name?.toLowerCase().includes(q) ||
      v.vendor_code?.toLowerCase().includes(q) ||
      v.contact_person?.toLowerCase().includes(q) ||
      v.email?.toLowerCase().includes(q)
    )
  })

  const filteredSuppliers = suppliers.filter((s) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      s.company_name?.toLowerCase().includes(q) ||
      s.contact_person?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    )
  })

  const handleToggleActive = async (supplier, e) => {
    e.stopPropagation()
    setProcessing(supplier.id)
    const result = await updateSupplier(supplier.id, { is_active: !supplier.is_active })
    setProcessing(null)
    if (result.success) {
      toast.success(`${supplier.company_name} ${supplier.is_active ? 'deactivated' : 'activated'}`)
      loadExternalSuppliers()
    } else {
      toast.error(result.error || 'Failed to update supplier')
    }
  }

  const confirmDelete = async () => {
    if (!supplierToDelete) return
    setProcessing(supplierToDelete.id)
    const result = await deleteSupplier(supplierToDelete.id)
    setProcessing(null)
    if (result.success) {
      toast.success(`${supplierToDelete.company_name} deleted`)
      setSupplierToDelete(null)
    } else {
      toast.error(
        result.error?.includes('foreign key') || result.error?.includes('violates')
          ? 'Cannot delete — supplier is used in quotes or orders. Deactivate it instead.'
          : result.error || 'Failed to delete supplier'
      )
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
        <button onClick={toggleTheme} className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Supplier Directory</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Truck className="w-8 h-8 text-emerald-600" />
              Supplier Directory
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Procurement vendors (read-only) and independent external suppliers
            </p>
          </div>
          {tab === 'external' && canEdit && (
            <button
              onClick={() => navigate('/supply-delivery/suppliers/new')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Plus className="w-5 h-5" /><span>Add External Supplier</span>
            </button>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-700">
          <button onClick={() => { setTab('procurement'); setSearch(''); setStatusFilter('all'); setCategoryFilter('all') }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              tab === 'procurement'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}>
            <ShoppingCart className="w-4 h-4" />
            Procurement Vendors
          </button>
          <button onClick={() => { setTab('external'); setSearch(''); setStatusFilter('all'); setCategoryFilter('all') }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              tab === 'external'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}>
            <Truck className="w-4 h-4" />
            External Suppliers
          </button>
        </div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder={tab === 'procurement'
                  ? 'Search by name, code, contact, email...'
                  : 'Search by name, contact, email...'}
                className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="all">All Status</option>
              {tab === 'procurement' ? (
                <>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="blacklisted">Blacklisted</option>
                </>
              ) : (
                <>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </>
              )}
            </select>
            {tab === 'procurement' && (
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                <option value="all">All Categories</option>
                <option value="cleaning_chemicals">Cleaning Chemicals</option>
                <option value="equipment">Equipment</option>
                <option value="ppe">PPE &amp; Safety</option>
                <option value="consumables">Consumables</option>
                <option value="uniforms">Uniforms</option>
                <option value="vehicle_maintenance">Vehicle Maintenance</option>
                <option value="office_supplies">Office Supplies</option>
                <option value="other">Other</option>
              </select>
            )}
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════ */}
        {/* PROCUREMENT VENDORS TAB                         */}
        {/* ═══════════════════════════════════════════════ */}
        {tab === 'procurement' && (
          <>
            <div className="mb-4 neu-inset rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Lock className="w-4 h-4" />
              <span>
                Read-only — vendors are managed in the <strong>Procurement</strong> module. To add or edit a vendor, go to Procurement → Vendors.
              </span>
            </div>

            {procurementVendorsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading vendors...</p>
              </div>
            ) : filteredVendors.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <ShoppingCart className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No procurement vendors found</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">
                  {search || statusFilter !== 'all' || categoryFilter !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'Procurement vendors added in the Procurement module will appear here automatically'}
                </p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVendors.map((v, index) => (
                  <motion.div key={v.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="neu-raised rounded-2xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800 dark:text-white text-lg">{v.company_name}</h3>
                        {v.trading_name && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{v.trading_name}</p>
                        )}
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-mono">{v.vendor_code}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          v.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : v.status === 'inactive'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                        }`}>
                          {v.status?.replace('_', ' ')}
                        </span>
                        {v.is_preferred && (
                          <span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                            Preferred
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                      <div>
                        <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700">
                          {getProcurementCategoryLabel(v.vendor_category)}
                        </span>
                      </div>
                      {v.contact_person && (
                        <div className="flex items-center gap-2">
                          <span className="truncate">{v.contact_person}</span>
                        </div>
                      )}
                      {v.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5" /><span className="truncate">{v.email}</span>
                        </div>
                      )}
                      {v.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5" /><span>{v.phone}</span>
                        </div>
                      )}
                      {v.city && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5" /><span>{v.city}</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Read-only
                      </span>
                      <Link to="/procurement/vendors"
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
                        Open in Procurement →
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}

        {/* ═══════════════════════════════════════════════ */}
        {/* EXTERNAL SUPPLIERS TAB                          */}
        {/* ═══════════════════════════════════════════════ */}
        {tab === 'external' && (
          <>
            {suppliersLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-slate-500 dark:text-slate-400">Loading suppliers...</p>
              </div>
            ) : filteredSuppliers.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16 neu-raised rounded-3xl">
                <Truck className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No external suppliers found</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">
                  {search || statusFilter !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'Start by adding your first external supplier'}
                </p>
                {!search && statusFilter === 'all' && canEdit && (
                  <button
                    onClick={() => navigate('/supply-delivery/suppliers/new')}
                    className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
                    <Plus className="w-5 h-5" /><span>Add First External Supplier</span>
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSuppliers.map((s, index) => (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="neu-raised rounded-2xl p-5 transition-all hover:scale-[1.02] cursor-pointer"
                    onClick={() => navigate(`/supply-delivery/suppliers/${s.id}`)}>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-slate-800 dark:text-white text-lg">{s.company_name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                        s.is_active
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                      }`}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                      {s.product_categories?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {s.product_categories.slice(0, 3).map((cat, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700">
                              {cat}
                            </span>
                          ))}
                          {s.product_categories.length > 3 && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700">
                              +{s.product_categories.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                      {s.contact_person && (
                        <div className="truncate">{s.contact_person}</div>
                      )}
                      {s.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5" /><span className="truncate">{s.email}</span>
                        </div>
                      )}
                      {s.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5" /><span>{s.phone}</span>
                        </div>
                      )}
                      {s.lead_time_days && (
                        <div className="text-xs text-slate-500 dark:text-slate-500">
                          Lead time: {s.lead_time_days} days
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {s.performance_rating != null ? (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ★ {s.performance_rating}/5
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Unrated</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/suppliers/${s.id}`) }}
                          className="p-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600 transition-colors" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEdit && (
                          <>
                            <button
                              onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/suppliers/${s.id}/edit`) }}
                              className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => handleToggleActive(s, e)}
                              disabled={processing === s.id}
                              className={`p-2 rounded-lg transition-colors ${
                                s.is_active
                                  ? 'hover:bg-amber-100 dark:hover:bg-amber-900/30 text-slate-400 hover:text-amber-600'
                                  : 'hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600'
                              }`}
                              title={s.is_active ? 'Deactivate' : 'Activate'}>
                              {processing === s.id
                                ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                                : s.is_active ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setSupplierToDelete(s) }}
                              disabled={processing === s.id}
                              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Delete modal */}
      {supplierToDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-center">
              <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Delete External Supplier?</h3>
              <p className="text-slate-500 mb-1">You are about to delete:</p>
              <p className="font-semibold text-lg text-slate-800 dark:text-white">{supplierToDelete.company_name}</p>
              <p className="text-xs text-slate-400 mt-2 mb-4">
                Suppliers used in quotes or orders cannot be deleted — deactivate them instead.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setSupplierToDelete(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">
                  Cancel
                </button>
                <button onClick={confirmDelete} disabled={processing === supplierToDelete.id}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
                  {processing === supplierToDelete.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
