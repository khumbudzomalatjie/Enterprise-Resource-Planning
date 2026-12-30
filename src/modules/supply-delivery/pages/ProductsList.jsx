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
  Search, Plus, Eye, Edit, Trash2, ChevronRight, Sparkles,
  Sun, Moon, Package, History, CheckCircle2, Ban
} from 'lucide-react'

const formatZAR = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency', currency: 'ZAR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount || 0)

export default function ProductsList() {
  const {
    products, productsLoading, fetchProducts,
    categories, fetchCategories,
    updateProduct, deleteProduct,
  } = useSupplyDeliveryStore()
  const { profile } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [activeFilter, setActiveFilter] = useState('all')
  const [productToDelete, setProductToDelete] = useState(null)
  const [processing, setProcessing] = useState(null)

  const canManage = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER]
    .includes(profile?.role)

  useEffect(() => { fetchCategories() }, [])
  useEffect(() => { loadProducts() }, [categoryFilter, activeFilter])

  const loadProducts = () => {
    const filters = {}
    if (categoryFilter !== 'all') filters.categoryId = categoryFilter
    if (activeFilter !== 'all') filters.active = activeFilter
    fetchProducts(filters)
  }

  const filtered = products.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      p.name?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q)
    )
  })

  const handleToggleActive = async (product, e) => {
    e.stopPropagation()
    setProcessing(product.id)
    const result = await updateProduct(product.id, { is_active: !product.is_active })
    setProcessing(null)
    if (result.success) {
      toast.success(`${product.name} ${product.is_active ? 'deactivated' : 'activated'}`)
      loadProducts()
    } else {
      toast.error(result.error || 'Failed to update product')
    }
  }

  const handleDelete = (product, e) => {
    e.stopPropagation()
    setProductToDelete(product)
  }

  const confirmDelete = async () => {
    if (!productToDelete) return
    setProcessing(productToDelete.id)
    const result = await deleteProduct(productToDelete.id)
    setProcessing(null)
    if (result.success) {
      toast.success(`${productToDelete.name} deleted`)
      setProductToDelete(null)
    } else {
      toast.error(
        result.error?.includes('foreign key') || result.error?.includes('violates')
          ? 'Cannot delete — product is used in quotations or orders. Deactivate it instead.'
          : result.error || 'Failed to delete product'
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
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
            Supply &amp; Delivery
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">Product Catalogue</span>
        </div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Package className="w-8 h-8 text-emerald-600" />
              Product Catalogue
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{products.length} products total</p>
          </div>
          {canManage && (
            <button
              onClick={() => navigate('/supply-delivery/products/new')}
              className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Plus className="w-5 h-5" />
              <span>Add Product</span>
            </button>
          )}
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="neu-raised rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or SKU..."
                className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300 placeholder-slate-400" />
            </div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)}
              className="px-4 py-3 neu-inset rounded-xl text-slate-700 dark:text-slate-300">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </motion.div>

        {/* Loading */}
        {productsLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400">Loading products...</p>
          </div>
        )}

        {/* Table */}
        {!productsLoading && filtered.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="neu-raised rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">SKU</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">UOM</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Selling Price</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Status</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {filtered.map((p) => (
                    <tr key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-700/30 cursor-pointer transition-colors"
                      onClick={() => navigate(`/supply-delivery/products/${p.id}/history`)}>
                      <td className="px-4 py-3 text-sm font-mono text-slate-600 dark:text-slate-400">{p.sku || '—'}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-white">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                        {p.sd_product_categories?.name || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{p.unit_of_measure}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800 dark:text-white">
                        {formatZAR(p.selling_price)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          p.is_active
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                        }`}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/products/${p.id}/history`) }}
                            className="p-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600 transition-colors" title="Price History">
                            <History className="w-4 h-4" />
                          </button>
                          {canManage && (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/supply-delivery/products/${p.id}/edit`) }}
                                className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => handleToggleActive(p, e)}
                                disabled={processing === p.id}
                                className={`p-2 rounded-lg transition-colors ${
                                  p.is_active
                                    ? 'hover:bg-amber-100 dark:hover:bg-amber-900/30 text-slate-400 hover:text-amber-600'
                                    : 'hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600'
                                }`}
                                title={p.is_active ? 'Deactivate' : 'Activate'}>
                                {processing === p.id
                                  ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                                  : p.is_active ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={(e) => handleDelete(p, e)}
                                disabled={processing === p.id}
                                className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {!productsLoading && filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 neu-raised rounded-3xl">
            <Package className="w-20 h-20 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No products found</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">
              {search || categoryFilter !== 'all' || activeFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Start by adding your first product'}
            </p>
            {!search && categoryFilter === 'all' && activeFilter === 'all' && canManage && (
              <button
                onClick={() => navigate('/supply-delivery/products/new')}
                className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <span>Add First Product</span>
              </button>
            )}
          </motion.div>
        )}

        {/* Manage categories link */}
        <div className="mt-6 text-center">
          <Link to="/supply-delivery/product-categories"
            className="text-sm text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
            Manage Categories →
          </Link>
        </div>
      </main>

      {/* Delete modal */}
      {productToDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-center">
              <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Delete Product?</h3>
              <p className="text-slate-500 mb-1">You are about to delete:</p>
              <p className="font-semibold text-lg text-slate-800 dark:text-white">{productToDelete.name}</p>
              <p className="text-xs text-slate-400 mt-2 mb-4">
                Products used in quotations or orders cannot be deleted — deactivate them instead.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setProductToDelete(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-300 dark:bg-slate-600 font-semibold">
                  Cancel
                </button>
                <button onClick={confirmDelete} disabled={processing === productToDelete.id}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
                  {processing === productToDelete.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
