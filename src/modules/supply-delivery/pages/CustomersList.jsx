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
  Search, Plus, Eye, Edit, ChevronRight, Sparkles, Sun, Moon,
  Building2, Mail, Phone
} from 'lucide-react'

export default function CustomersList() {
  const { customers, customersLoading, fetchCustomers } = useSupplyDeliveryStore()
  const { profile } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  useEffect(() => { loadCustomers() }, [statusFilter])

  const loadCustomers = () => {
    const filters = {}
    if (statusFilter !== 'all') filters.status = statusFilter
    fetchCustomers(filters)
  }

  const filtered = customers.filter((c) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      c.company_name?.toLowerCase().includes(q) ||
      c.contact_person?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q)
    )
  })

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
          <span className="text-slate-800 dark:text-white font-medium">Customers</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Building2 className="w-8 h-8 text-emerald-600" />
              Customers
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{customers.length} customers total</p>
          </div>
          {canEdit && (
            <button
              onClick={() => navigate('/supply-delivery/customers/new')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Plus className="w-5 h-5" /><span>Add Customer</span>
            </button>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, contact, email..."
                className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </motion.div>

        {customersLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading customers...</p>
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <Building2 className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No customers found</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Start by adding your first customer'}
            </p>
            {!search && statusFilter === 'all' && canEdit && (
              <button
                onClick={() => navigate('/supply-delivery/customers/new')}
                className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
                <Plus className="w-5 h-5" /><span>Add First Customer</span>
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c, index) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="neu-raised rounded-2xl p-5 transition-all hover:scale-[1.02] cursor-pointer"
                onClick={() => navigate(`/supply-delivery/customers/${c.id}`)}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-slate-800 dark:text-white text-lg">{c.company_name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                    c.account_status === 'active'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : c.account_status === 'on_hold'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                  }`}>
                    {c.account_status?.replace('_', ' ')}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  {c.contact_person && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5" /><span className="truncate">{c.contact_person}</span>
                    </div>
                  )}
                  {c.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5" /><span className="truncate">{c.email}</span>
                    </div>
                  )}
                  {c.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" /><span>{c.phone}</span>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/customers/${c.id}`) }}
                    className="p-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600 transition-colors" title="View Details">
                    <Eye className="w-4 h-4" />
                  </button>
                  {canEdit && (
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/customers/${c.id}/edit`) }}
                      className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
