import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useSupplyDeliveryStore from '../store/supplyDeliveryStore'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Plus, Edit, Trash2, Save, X, Tag
} from 'lucide-react'

export default function ProductCategories() {
  const {
    categories, categoriesLoading, fetchCategories,
    createCategory, updateCategory, deleteCategory,
  } = useSupplyDeliveryStore()
  const { isDark, toggleTheme } = useThemeStore()

  const [editing, setEditing] = useState(null) // category id or 'new'
  const [form, setForm] = useState({ name: '', description: '', is_active: true })
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)

  useEffect(() => { fetchCategories() }, [])

  const openNew = () => {
    setEditing('new')
    setForm({ name: '', description: '', is_active: true })
  }

  const openEdit = (cat) => {
    setEditing(cat.id)
    setForm({ name: cat.name, description: cat.description || '', is_active: cat.is_active })
  }

  const cancel = () => {
    setEditing(null)
    setForm({ name: '', description: '', is_active: true })
  }

  const save = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      is_active: form.is_active,
    }
    const result = editing === 'new'
      ? await createCategory(payload)
      : await updateCategory(editing, payload)
    setSaving(false)
    if (!result.success) { toast.error(result.error || 'Save failed'); return }
    toast.success(editing === 'new' ? 'Category created' : 'Category updated')
    cancel()
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    const result = await deleteCategory(toDelete.id)
    if (!result.success) {
      toast.error(
        result.error?.includes('foreign key') || result.error?.includes('violates')
          ? 'Cannot delete — products use this category. Reassign them first.'
          : result.error || 'Delete failed'
      )
      setToDelete(null)
      return
    }
    toast.success('Category deleted')
    setToDelete(null)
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/products" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Products</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Categories</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Tag className="w-8 h-8 text-emerald-600" />
              Product Categories
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{categories.length} categories</p>
          </div>
          {editing === null && (
            <button onClick={openNew}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Plus className="w-5 h-5" /><span>Add Category</span>
            </button>
          )}
        </motion.div>

        {/* Inline editor */}
        {editing !== null && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="neu-raised rounded-2xl p-6 mb-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
              {editing === 'new' ? 'New Category' : 'Edit Category'}
            </h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" placeholder="e.g. PPE & Safety" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300" />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="cat-active" checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-5 h-5 rounded" />
              <label htmlFor="cat-active" className="text-sm text-slate-700 dark:text-slate-300">Active</label>
            </div>
            <div className="flex gap-3">
              <button onClick={cancel}
                className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold flex items-center justify-center gap-2">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button onClick={save} disabled={saving}
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </motion.div>
        )}

        {/* List */}
        {categoriesLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          </div>
        ) : categories.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <Tag className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No categories yet</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">Start by adding your first category</p>
            {editing === null && (
              <button onClick={openNew}
                className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
                <Plus className="w-5 h-5" /><span>Add First Category</span>
              </button>
            )}
          </motion.div>
        ) : (
          <div className="neu-raised rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-700/50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Description</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-white">{cat.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{cat.description || '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        cat.is_active
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                      }`}>
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => openEdit(cat)}
                          className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => setToDelete(cat)}
                          className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {toDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-center">
              <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Delete Category?</h3>
              <p className="font-semibold text-lg text-slate-800 dark:text-white">{toDelete.name}</p>
              <p className="text-xs text-slate-400 mt-2 mb-4">
                Categories used by products cannot be deleted. Reassign products first.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setToDelete(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">
                  Cancel
                </button>
                <button onClick={confirmDelete}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
