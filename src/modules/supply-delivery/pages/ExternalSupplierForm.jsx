import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { supplierApi } from '../api/supplierApi'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Truck, Save, X
} from 'lucide-react'

export default function ExternalSupplierForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { createSupplier, updateSupplier } = useSupplyDeliveryStore()

  const [form, setForm] = useState({
    company_name: '',
    registration_number: '',
    vat_number: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    province: '',
    product_categories: '', // comma-separated input
    lead_time_days: '',
    delivery_capability: '',
    performance_rating: '',
    notes: '',
    is_active: true,
  })
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (mode === 'edit' && id) loadSupplier()
  }, [mode, id])

  const loadSupplier = async () => {
    const { data, error } = await supplierApi.getExternalSupplier(id)
    if (error) {
      toast.error('Failed to load supplier')
      navigate('/supply-delivery/suppliers')
      return
    }
    setForm({
      company_name: data.company_name || '',
      registration_number: data.registration_number || '',
      vat_number: data.vat_number || '',
      contact_person: data.contact_person || '',
      phone: data.phone || '',
      email: data.email || '',
      address: data.address || '',
      city: data.city || '',
      province: data.province || '',
      product_categories: Array.isArray(data.product_categories)
        ? data.product_categories.join(', ')
        : '',
      lead_time_days: data.lead_time_days ?? '',
      delivery_capability: data.delivery_capability || '',
      performance_rating: data.performance_rating ?? '',
      notes: data.notes || '',
      is_active: data.is_active,
    })
    setLoading(false)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.company_name.trim()) { toast.error('Company name is required'); return }

    const categories = form.product_categories
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const rating = form.performance_rating === '' ? null : Number(form.performance_rating)
    if (rating != null && (rating < 0 || rating > 5)) {
      toast.error('Performance rating must be between 0 and 5')
      return
    }

    setSaving(true)
    const payload = {
      company_name: form.company_name.trim(),
      registration_number: form.registration_number.trim() || null,
      vat_number: form.vat_number.trim() || null,
      contact_person: form.contact_person.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      province: form.province.trim() || null,
      product_categories: categories.length ? categories : null,
      lead_time_days: form.lead_time_days === '' ? null : Number(form.lead_time_days),
      delivery_capability: form.delivery_capability.trim() || null,
      performance_rating: rating,
      notes: form.notes.trim() || null,
      is_active: form.is_active,
    }

    const result = mode === 'create'
      ? await createSupplier(payload)
      : await updateSupplier(id, payload)
    setSaving(false)

    if (!result.success) { toast.error(result.error || 'Save failed'); return }
    toast.success(mode === 'create' ? 'External supplier created' : 'External supplier updated')
    navigate(`/supply-delivery/suppliers/${result.data.id}`)
  }

  const title = mode === 'create' ? 'Add External Supplier' : 'Edit External Supplier'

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
          <Link to="/supply-delivery/suppliers" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supplier Directory</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{title}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Truck className="w-8 h-8 text-emerald-600" />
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
                Company Name <span className="text-red-500">*</span>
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
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Address</label>
              <textarea rows={2} value={form.address} onChange={(e) => set('address', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">City</label>
                <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Province</label>
                <input type="text" value={form.province} onChange={(e) => set('province', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Product Categories <span className="text-xs text-slate-400">(comma-separated, e.g. PPE, Uniforms, Stationery)</span>
              </label>
              <input type="text" value={form.product_categories} onChange={(e) => set('product_categories', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                placeholder="PPE, Uniforms, Stationery" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Lead Time (days)</label>
                <input type="number" min="0" value={form.lead_time_days}
                  onChange={(e) => set('lead_time_days', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Performance Rating <span className="text-xs text-slate-400">(0–5)</span>
                </label>
                <input type="number" min="0" max="5" step="0.01" value={form.performance_rating}
                  onChange={(e) => set('performance_rating', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Delivery Capability</label>
              <textarea rows={2} value={form.delivery_capability} onChange={(e) => set('delivery_capability', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300"
                placeholder="e.g. National delivery, same-day in Gauteng, own fleet..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="sup-active" checked={form.is_active}
                onChange={(e) => set('is_active', e.target.checked)} className="w-5 h-5 rounded" />
              <label htmlFor="sup-active" className="text-sm text-slate-700 dark:text-slate-300">
                Active (available for sourcing)
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => navigate('/supply-delivery/suppliers')}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Supplier'}
              </button>
            </div>
          </motion.form>
        )}
      </main>
    </div>
  )
}
