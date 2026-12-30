import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { customerApi } from '../api/customerApi'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Building2, Save, X
} from 'lucide-react'

const CATEGORY_OPTIONS = [
  'Private Business', 'Government Department', 'Municipality',
  'School', 'Public Entity', 'Other Organisation',
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'closed', label: 'Closed' },
]

export default function CustomerForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { createCustomer, updateCustomer } = useSupplyDeliveryStore()

  const [form, setForm] = useState({
    company_name: '',
    registration_number: '',
    vat_number: '',
    contact_person: '',
    phone: '',
    email: '',
    billing_address: '',
    customer_category: '',
    payment_terms_days: 30,
    account_status: 'active',
    notes: '',
    is_active: true,
  })
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (mode === 'edit' && id) loadCustomer()
  }, [mode, id])

  const loadCustomer = async () => {
    const { data, error } = await customerApi.getCustomer(id)
    if (error) {
      toast.error('Failed to load customer')
      navigate('/supply-delivery/customers')
      return
    }
    setForm({
      company_name: data.company_name || '',
      registration_number: data.registration_number || '',
      vat_number: data.vat_number || '',
      contact_person: data.contact_person || '',
      phone: data.phone || '',
      email: data.email || '',
      billing_address: data.billing_address || '',
      customer_category: data.customer_category || '',
      payment_terms_days: data.payment_terms_days ?? 30,
      account_status: data.account_status || 'active',
      notes: data.notes || '',
      is_active: data.is_active,
    })
    setLoading(false)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.company_name.trim()) { toast.error('Company name is required'); return }

    setSaving(true)
    const payload = {
      company_name: form.company_name.trim(),
      registration_number: form.registration_number.trim() || null,
      vat_number: form.vat_number.trim() || null,
      contact_person: form.contact_person.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      billing_address: form.billing_address.trim() || null,
      customer_category: form.customer_category || null,
      payment_terms_days: Number(form.payment_terms_days) || 30,
      account_status: form.account_status,
      notes: form.notes.trim() || null,
      is_active: form.is_active,
    }

    const result = mode === 'create'
      ? await createCustomer(payload)
      : await updateCustomer(id, payload)
    setSaving(false)

    if (!result.success) { toast.error(result.error || 'Save failed'); return }
    toast.success(mode === 'create' ? 'Customer created' : 'Customer updated')
    navigate(`/supply-delivery/customers/${result.data.id}`)
  }

  const title = mode === 'create' ? 'Add Customer' : 'Edit Customer'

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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/customers" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Customers</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{title}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Building2 className="w-8 h-8 text-emerald-600" />
            {title}
          </h1>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading...</p>
          </div>
        ) : (
          <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="neu-raised rounded-2xl p-6 space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Company / Customer Name <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.company_name} onChange={(e) => set('company_name', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Registration Number</label>
                <input type="text" value={form.registration_number} onChange={(e) => set('registration_number', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">VAT Number</label>
                <input type="text" value={form.vat_number} onChange={(e) => set('vat_number', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Contact Person</label>
                <input type="text" value={form.contact_person} onChange={(e) => set('contact_person', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Phone</label>
                <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email</label>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Billing Address</label>
              <textarea rows={2} value={form.billing_address} onChange={(e) => set('billing_address', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Customer Category</label>
                <select value={form.customer_category} onChange={(e) => set('customer_category', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="">— Select —</option>
                  {CATEGORY_OPTIONS.map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Payment Terms (days)</label>
                <input type="number" min="0" value={form.payment_terms_days}
                  onChange={(e) => set('payment_terms_days', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Account Status</label>
                <select value={form.account_status} onChange={(e) => set('account_status', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  {STATUS_OPTIONS.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
                </select>
              </div>
              <div className="flex items-center gap-3 pt-8">
                <input type="checkbox" id="cust-active" checked={form.is_active}
                  onChange={(e) => set('is_active', e.target.checked)} className="w-5 h-5 rounded" />
                <label htmlFor="cust-active" className="text-sm text-slate-700 dark:text-slate-300">
                  Active (available for new quotations)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => navigate('/supply-delivery/customers')}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Customer'}
              </button>
            </div>
          </motion.form>
        )}
      </main>
    </div>
  )
}
