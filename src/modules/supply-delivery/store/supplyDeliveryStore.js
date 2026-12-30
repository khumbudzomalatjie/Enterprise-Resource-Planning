import { create } from 'zustand'
import { supplyDeliveryApi } from '../api/supplyDeliveryApi'
import { productApi } from '../api/productApi'
import { customerApi } from '../api/customerApi'
import { supplierApi } from '../api/supplierApi'
import { quotationApi } from '../api/quotationApi'
import { orderApi } from '../api/orderApi'

const useSupplyDeliveryStore = create((set) => ({
  // ═════════════════════════════════════════════════════════════
  // DASHBOARD
  // ═════════════════════════════════════════════════════════════
  loading: false,
  error: null,
  dashboardStats: null,

  fetchDashboardStats: async () => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supplyDeliveryApi.getDashboardStats()
      if (error) throw error
      set({ dashboardStats: data, loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // ═════════════════════════════════════════════════════════════
  // PRODUCTS
  // ═════════════════════════════════════════════════════════════
  products: [],
  productsLoading: false,
  productsError: null,

  fetchProducts: async (filters = {}) => {
    set({ productsLoading: true, productsError: null })
    try {
      const { data, error } = await productApi.listProducts(filters)
      if (error) throw error
      set({ products: data, productsLoading: false })
    } catch (error) {
      set({ productsError: error.message, productsLoading: false })
    }
  },

  createProduct: async (payload) => {
    const { data, error } = await productApi.createProduct(payload)
    if (error) return { success: false, error: error.message }
    set((state) => ({ products: [...state.products, data] }))
    return { success: true, data }
  },

  updateProduct: async (id, updates) => {
    const { data, error } = await productApi.updateProduct(id, updates)
    if (error) return { success: false, error: error.message }
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? data : p)),
    }))
    return { success: true, data }
  },

  deleteProduct: async (id) => {
    const { error } = await productApi.deleteProduct(id)
    if (error) return { success: false, error: error.message }
    set((state) => ({ products: state.products.filter((p) => p.id !== id) }))
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PRODUCT CATEGORIES
  // ═════════════════════════════════════════════════════════════
  categories: [],
  categoriesLoading: false,

  fetchCategories: async () => {
    set({ categoriesLoading: true })
    const { data, error } = await productApi.listCategories()
    if (error) {
      set({ categoriesLoading: false })
      return { success: false, error: error.message }
    }
    set({ categories: data, categoriesLoading: false })
    return { success: true }
  },

  createCategory: async (payload) => {
    const { data, error } = await productApi.createCategory(payload)
    if (error) return { success: false, error: error.message }
    set((state) => ({ categories: [...state.categories, data] }))
    return { success: true, data }
  },

  updateCategory: async (id, updates) => {
    const { data, error } = await productApi.updateCategory(id, updates)
    if (error) return { success: false, error: error.message }
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? data : c)),
    }))
    return { success: true, data }
  },

  deleteCategory: async (id) => {
    const { error } = await productApi.deleteCategory(id)
    if (error) return { success: false, error: error.message }
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }))
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PRICE HISTORY
  // ═════════════════════════════════════════════════════════════
  priceHistory: [],
  priceHistoryLoading: false,

  fetchPriceHistory: async (productId = null) => {
    set({ priceHistoryLoading: true })
    const { data, error } = await productApi.listPriceHistory(productId)
    if (error) {
      set({ priceHistoryLoading: false })
      return { success: false, error: error.message }
    }
    set({ priceHistory: data, priceHistoryLoading: false })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // CUSTOMERS
  // ═════════════════════════════════════════════════════════════
  customers: [],
  customersLoading: false,

  fetchCustomers: async (filters = {}) => {
    set({ customersLoading: true })
    const { data, error } = await customerApi.listCustomers(filters)
    if (error) {
      set({ customersLoading: false })
      return { success: false, error: error.message }
    }
    set({ customers: data, customersLoading: false })
    return { success: true }
  },

  createCustomer: async (payload) => {
    const { data, error } = await customerApi.createCustomer(payload)
    if (error) return { success: false, error: error.message }
    set((state) => ({ customers: [...state.customers, data] }))
    return { success: true, data }
  },

  updateCustomer: async (id, updates) => {
    const { data, error } = await customerApi.updateCustomer(id, updates)
    if (error) return { success: false, error: error.message }
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? data : c)),
    }))
    return { success: true, data }
  },

  // ═════════════════════════════════════════════════════════════
  // EXTERNAL SUPPLIERS
  // ═════════════════════════════════════════════════════════════
  suppliers: [],
  suppliersLoading: false,

  fetchSuppliers: async (filters = {}) => {
    set({ suppliersLoading: true })
    const { data, error } = await supplierApi.listExternalSuppliers(filters)
    if (error) {
      set({ suppliersLoading: false })
      return { success: false, error: error.message }
    }
    set({ suppliers: data, suppliersLoading: false })
    return { success: true }
  },

  createSupplier: async (payload) => {
    const { data, error } = await supplierApi.createExternalSupplier(payload)
    if (error) return { success: false, error: error.message }
    set((state) => ({ suppliers: [...state.suppliers, data] }))
    return { success: true, data }
  },

  updateSupplier: async (id, updates) => {
    const { data, error } = await supplierApi.updateExternalSupplier(id, updates)
    if (error) return { success: false, error: error.message }
    set((state) => ({
      suppliers: state.suppliers.map((s) => (s.id === id ? data : s)),
    }))
    return { success: true, data }
  },

  deleteSupplier: async (id) => {
    const { error } = await supplierApi.deleteExternalSupplier(id)
    if (error) return { success: false, error: error.message }
    set((state) => ({ suppliers: state.suppliers.filter((s) => s.id !== id) }))
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PROCUREMENT VENDORS (read-only view)
  // ═════════════════════════════════════════════════════════════
  procurementVendors: [],
  procurementVendorsLoading: false,

  fetchProcurementVendors: async (filters = {}) => {
    set({ procurementVendorsLoading: true })
    const { data, error } = await supplierApi.listProcurementVendors(filters)
    if (error) {
      set({ procurementVendorsLoading: false })
      return { success: false, error: error.message }
    }
    set({ procurementVendors: data, procurementVendorsLoading: false })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // QUOTATIONS
  // ═════════════════════════════════════════════════════════════
  quotations: [],
  quotationsLoading: false,

  fetchQuotations: async (filters = {}) => {
    set({ quotationsLoading: true })
    const { data, error } = await quotationApi.listQuotations(filters)
    if (error) {
      set({ quotationsLoading: false })
      return { success: false, error: error.message }
    }
    set({ quotations: data, quotationsLoading: false })
    return { success: true }
  },

  deleteQuotation: async (id) => {
    const { error } = await quotationApi.deleteQuotation(id)
    if (error) return { success: false, error: error.message }
    set((state) => ({ quotations: state.quotations.filter((q) => q.id !== id) }))
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // ORDERS
  // ═════════════════════════════════════════════════════════════
  orders: [],
  ordersLoading: false,

  fetchOrders: async (filters = {}) => {
    set({ ordersLoading: true })
    const { data, error } = await orderApi.listOrders(filters)
    if (error) {
      set({ ordersLoading: false })
      return { success: false, error: error.message }
    }
    set({ orders: data, ordersLoading: false })
    return { success: true }
  },
}))

export default useSupplyDeliveryStore
