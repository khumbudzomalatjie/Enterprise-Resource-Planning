import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import { productApi } from '../api/productApi'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Package, Save, X
} from 'lucide-react'

export default function ProductForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { categories, fetchCategories, createProduct, updateProduct } = useSupplyDeliveryStore()

  const [form, setForm] = useState({
    sku: '',
    name: '',
    category_id: '',
    description: '',
    technical_specs: '',
    unit_of_measure: 'unit',
    selling_price: '',
    internal_cost_reference: '',
    image_url: '',
    is_active: true,
  })
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchCategories() }, [])

  useEffect(() => {
    if (mode === 'edit' && id) {
      loadProduct()
    }
  }, [mode, id])

  const loadProduct = async () => {
    const { data, error } = await productApi.getProduct(id)
    if (error) {
      toast.error('Failed to load product')
      navigate('/supply-delivery/products')
      return
    }
    setForm({
      sku: data.sku || '',
      name: data.name || '',
      category_id: data.category_id || '',
      description: data.description || '',
      technical_specs: data.technical_specs || '',
      unit_of_measure: data.unit_of_measure || 'unit',
      selling_price: data.selling_price ?? '',
      internal_cost_reference: data.internal_cost_reference ?? '',
      image_url: data.image_url || '',
      is_active: data.is_active,
    })
    setLoading(false)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const validate = () => {
    if (!form.name.trim()) return 'Product name is required'
    if (form.selling_price === '' || Number(form.selling_price) < 0)
      return 'Selling price must be a positive number'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { toast.error(err); return }

    setSaving(true)
    const payload = {
      sku: form.sku.trim() || null,
      name: form.name.trim(),
      category_id: form.category_id || null,
      description: form.description.trim() || null,
      technical_specs: form.technical_specs.trim() || null,
      unit_of_measure: form.unit_of_measure.trim() || 'unit',
      selling_price: Number(form.selling_price),
      internal_cost_reference: form.internal_cost_reference === ''
        ? null : Number(form.internal_cost_reference),
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
    }

    const result = mode === 'create'
      ? await createProduct(payload)
      : await updateProduct(id, payload)

    setSaving(false)

    if (!result.success) {
      toast.error(result.error || 'Save failed')
      return
    }
    toast.success(mode === 'create' ? 'Product created' : 'Product updated')
    navigate('/supply-delivery/products')
  }

  const title = mode === 'create' ? 'Add Product' : 'Edit Product'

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
          <Link to="/supply-delivery/products" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Products</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{title}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Package className="w-8 h-8 text-emerald-600" />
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">SKU / Product Code</label>
                <input type="text" value={form.sku} onChange={(e) => set('sku', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="e.g. PPE-001" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Category</label>
                <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
                  <option value="">— No category —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="e.g. Nitrile Gloves Box of 100" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Description</label>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="Product description..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Technical Specifications</label>
              <textarea value={form.technical_specs} onChange={(e) => set('technical_specs', e.target.value)} rows={3}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="Size, material, compliance, etc." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Unit of Measure</label>
                <input type="text" value={form.unit_of_measure} onChange={(e) => set('unit_of_measure', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="unit / box / kg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Selling Price (ZAR) <span className="text-red-500">*</span>
                </label>
                <input type="number" step="0.01" min="0" value={form.selling_price}
                  onChange={(e) => set('selling_price', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="0.00" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Internal Cost Ref <span className="text-xs text-slate-400">(optional)</span>
                </label>
                <input type="number" step="0.01" min="0" value={form.internal_cost_reference}
                  onChange={(e) => set('internal_cost_reference', e.target.value)}
                  className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="0.00" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Image URL (optional)</label>
              <input type="url" value={form.image_url} onChange={(e) => set('image_url', e.target.value)}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="https://..." />
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="active" checked={form.is_active}
                onChange={(e) => set('is_active', e.target.checked)}
                className="w-5 h-5 rounded" />
              <label htmlFor="active" className="text-sm text-slate-700 dark:text-slate-300">
                Active (available for new quotations)
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => navigate('/supply-delivery/products')}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </motion.form>
        )}
      </main>
    </div>
  )
}
