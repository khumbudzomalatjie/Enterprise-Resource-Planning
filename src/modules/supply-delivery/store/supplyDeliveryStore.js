import { create } from 'zustand'
import { supplyDeliveryApi } from '../api/supplyDeliveryApi'
import { dashboardApi } from '../api/dashboardApi'
import { reportApi } from '../api/reportApi'
import { productApi } from '../api/productApi'
import { customerApi } from '../api/customerApi'
import { supplierApi } from '../api/supplierApi'
import { quotationApi } from '../api/quotationApi'
import { orderApi } from '../api/orderApi'
import { supplierEnquiryApi } from '../api/supplierEnquiryApi'
import { supplierOrderApi } from '../api/supplierOrderApi'
import { partialDeliveryApi } from '../api/partialDeliveryApi'
import { deliveryApi } from '../api/deliveryApi'
import { invoiceApi } from '../api/invoiceApi'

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
      const { data, error } = await dashboardApi.getStats()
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

  // ═════════════════════════════════════════════════════════════
  // PHASE 6 — SUPPLIER ENQUIRIES
  // ═════════════════════════════════════════════════════════════
  enquiries: [],
  enquiriesLoading: false,
  currentEnquiry: null,
  enquiryLoading: false,

  fetchEnquiries: async (filters = {}) => {
    set({ enquiriesLoading: true })
    const { data, error } = await supplierEnquiryApi.listEnquiries(filters)
    if (error) {
      set({ enquiriesLoading: false })
      return { success: false, error: error.message }
    }
    set({ enquiries: data, enquiriesLoading: false })
    return { success: true }
  },

  fetchEnquiry: async (id) => {
    set({ enquiryLoading: true })
    const { data, error } = await supplierEnquiryApi.getEnquiry(id)
    if (error) {
      set({ enquiryLoading: false })
      return { success: false, error: error.message }
    }
    set({ currentEnquiry: data, enquiryLoading: false })
    return { success: true, data }
  },

  createEnquiry: async (payload) => {
    const { data, error } = await supplierEnquiryApi.createEnquiry(payload)
    if (error) return { success: false, error: error.message }
    set((state) => ({ enquiries: [data, ...state.enquiries] }))
    return { success: true, data }
  },

  addSupplierQuote: async (payload) => {
    const { data, error } = await supplierEnquiryApi.addSupplierQuote(payload)
    if (error) return { success: false, error: error.message }
    if (payload.enquiry_id) {
      const { data: refreshed } = await supplierEnquiryApi.getEnquiry(payload.enquiry_id)
      if (refreshed) set({ currentEnquiry: refreshed })
    }
    return { success: true, data }
  },

  selectQuote: async (enquiryId, quoteId) => {
    const { error } = await supplierEnquiryApi.selectQuote(enquiryId, quoteId)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await supplierEnquiryApi.getEnquiry(enquiryId)
    if (refreshed) set({ currentEnquiry: refreshed })
    return { success: true }
  },

  deleteQuote: async (quoteId, enquiryId) => {
    const { error } = await supplierEnquiryApi.deleteSupplierQuote(quoteId)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await supplierEnquiryApi.getEnquiry(enquiryId)
    if (refreshed) set({ currentEnquiry: refreshed })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 6 — SUPPLIER ORDERS
  // ═════════════════════════════════════════════════════════════
  supplierOrders: [],
  supplierOrdersLoading: false,
  currentSupplierOrder: null,
  supplierOrderLoading: false,

  fetchSupplierOrders: async (filters = {}) => {
    set({ supplierOrdersLoading: true })
    const { data, error } = await supplierOrderApi.listSupplierOrders(filters)
    if (error) {
      set({ supplierOrdersLoading: false })
      return { success: false, error: error.message }
    }
    set({ supplierOrders: data, supplierOrdersLoading: false })
    return { success: true }
  },

  fetchSupplierOrder: async (id) => {
    set({ supplierOrderLoading: true })
    const { data, error } = await supplierOrderApi.getSupplierOrder(id)
    if (error) {
      set({ supplierOrderLoading: false })
      return { success: false, error: error.message }
    }
    set({ currentSupplierOrder: data, supplierOrderLoading: false })
    return { success: true, data }
  },

  createSupplierOrderFromQuote: async (quoteId) => {
    const { data, error } = await supplierOrderApi.createFromQuote(quoteId)
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  },

  advanceSupplierOrderStatus: async (supplierOrderId, newStatus) => {
    const { error } = await supplierOrderApi.advanceStatus(supplierOrderId, newStatus)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await supplierOrderApi.getSupplierOrder(supplierOrderId)
    if (refreshed) set({ currentSupplierOrder: refreshed })
    return { success: true }
  },

  updateSupplierOrderItemQuantities: async (itemId, q) => {
    const { error } = await supplierOrderApi.updateLineQuantities(itemId, q)
    if (error) return { success: false, error: error.message }
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 7 — FULFILMENT & PARTIAL DELIVERY APPROVALS
  // ═════════════════════════════════════════════════════════════
  fulfilment: [],
  fulfilmentLoading: false,

  fetchFulfilment: async (filters = {}) => {
    set({ fulfilmentLoading: true })
    const { data, error } = await partialDeliveryApi.listFulfilment(filters)
    if (error) {
      set({ fulfilmentLoading: false })
      return { success: false, error: error.message }
    }
    set({ fulfilment: data, fulfilmentLoading: false })
    return { success: true }
  },

  partialApprovals: [],
  partialApprovalsLoading: false,

  fetchPartialApprovals: async (filters = {}) => {
    set({ partialApprovalsLoading: true })
    const { data, error } = await partialDeliveryApi.listApprovals(filters)
    if (error) {
      set({ partialApprovalsLoading: false })
      return { success: false, error: error.message }
    }
    set({ partialApprovals: data, partialApprovalsLoading: false })
    return { success: true }
  },

  requestPartialApproval: async (payload) => {
    const { data, error } = await partialDeliveryApi.requestApproval(payload)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await partialDeliveryApi.listFulfilment({})
    if (refreshed) set({ fulfilment: refreshed })
    return { success: true, data }
  },

  respondPartialApproval: async (id, decision, notes) => {
    const { error } = await partialDeliveryApi.respondApproval(id, decision, notes)
    if (error) return { success: false, error: error.message }
    const { data } = await partialDeliveryApi.listApprovals({})
    if (data) set({ partialApprovals: data })
    const { data: fulfilled } = await partialDeliveryApi.listFulfilment({})
    if (fulfilled) set({ fulfilment: fulfilled })
    return { success: true }
  },

  withdrawPartialApproval: async (id) => {
    const { error } = await partialDeliveryApi.withdrawApproval(id)
    if (error) return { success: false, error: error.message }
    const { data } = await partialDeliveryApi.listApprovals({})
    if (data) set({ partialApprovals: data })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 8 — DELIVERIES
  // ═════════════════════════════════════════════════════════════
  deliveries: [],
  deliveriesLoading: false,
  currentDelivery: null,
  deliveryLoading: false,
  transportProviders: [],
  eligibleDeliveryItems: [],

  fetchDeliveries: async (filters = {}) => {
    set({ deliveriesLoading: true })
    const { data, error } = await deliveryApi.listDeliveries(filters)
    if (error) {
      set({ deliveriesLoading: false })
      return { success: false, error: error.message }
    }
    set({ deliveries: data, deliveriesLoading: false })
    return { success: true }
  },

  fetchDelivery: async (id) => {
    set({ deliveryLoading: true })
    const { data, error } = await deliveryApi.getDelivery(id)
    if (error) {
      set({ deliveryLoading: false })
      return { success: false, error: error.message }
    }
    set({ currentDelivery: data, deliveryLoading: false })
    return { success: true, data }
  },

  fetchEligibleDeliveryItems: async (orderId) => {
    const { data, error } = await deliveryApi.listEligibleItemsForOrder(orderId)
    if (error) return { success: false, error: error.message }
    const eligible = (data || []).filter(
      (it) =>
        Number(
          it.quantity_outstanding ??
            Number(it.quantity_ordered || 0) -
              Number(it.quantity_delivered || 0) -
              Number(it.quantity_cancelled || 0)
        ) > 0
    )
    set({ eligibleDeliveryItems: eligible })
    return { success: true, data: eligible }
  },

  fetchTransportProviders: async () => {
    const { data, error } = await deliveryApi.listTransportProviders()
    if (error) return { success: false, error: error.message }
    set({ transportProviders: data || [] })
    return { success: true }
  },

  createDelivery: async (payload) => {
    const { data, error } = await deliveryApi.createDelivery(payload)
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  },

  advanceDeliveryStatus: async (deliveryId, newStatus) => {
    const { error } = await deliveryApi.advanceStatus(deliveryId, newStatus)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await deliveryApi.getDelivery(deliveryId)
    if (refreshed) set({ currentDelivery: refreshed })
    return { success: true }
  },

  completeDelivery: async (deliveryId, pod) => {
    const { data, error } = await deliveryApi.completeDelivery(deliveryId, pod)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await deliveryApi.getDelivery(deliveryId)
    if (refreshed) set({ currentDelivery: refreshed })
    return { success: true, data }
  },

  cancelDelivery: async (deliveryId) => {
    const { error } = await deliveryApi.cancelDelivery(deliveryId)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await deliveryApi.getDelivery(deliveryId)
    if (refreshed) set({ currentDelivery: refreshed })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 9 — INVOICES & PAYMENTS
  // ═════════════════════════════════════════════════════════════
  invoices: [],
  invoicesLoading: false,
  currentInvoice: null,
  invoiceLoading: false,
  invoiceEligibility: null,

  fetchInvoices: async (filters = {}) => {
    set({ invoicesLoading: true })
    const { data, error } = await invoiceApi.listInvoices(filters)
    if (error) {
      set({ invoicesLoading: false })
      return { success: false, error: error.message }
    }
    const today = new Date().toISOString().slice(0, 10)
    const enriched = (data || []).map((inv) => ({
      ...inv,
      is_overdue:
        ['issued', 'partially_paid'].includes(inv.status) &&
        inv.due_date && inv.due_date < today &&
        Number(inv.amount_paid || 0) < Number(inv.total_amount || 0),
      balance: Number(inv.total_amount || 0) - Number(inv.amount_paid || 0),
    }))
    set({ invoices: enriched, invoicesLoading: false })
    return { success: true }
  },

  fetchInvoice: async (id) => {
    set({ invoiceLoading: true })
    const { data, error } = await invoiceApi.getInvoice(id)
    if (error) {
      set({ invoiceLoading: false })
      return { success: false, error: error.message }
    }
    const today = new Date().toISOString().slice(0, 10)
    const enriched = {
      ...data,
      is_overdue:
        ['issued', 'partially_paid'].includes(data.status) &&
        data.due_date && data.due_date < today &&
        Number(data.amount_paid || 0) < Number(data.total_amount || 0),
      balance: Number(data.total_amount || 0) - Number(data.amount_paid || 0),
    }
    set({ currentInvoice: enriched, invoiceLoading: false })
    return { success: true, data: enriched }
  },

  checkInvoiceEligibility: async (orderId) => {
    const { data, error } = await invoiceApi.checkEligibility(orderId)
    if (error) return { success: false, error: error.message }
    const row = Array.isArray(data) ? data[0] : data
    const payload = {
      orderId,
      eligible: row?.eligible ?? false,
      reason: row?.reason ?? '',
    }
    set({ invoiceEligibility: payload })
    return { success: true, data: payload }
  },

  generateInvoice: async (orderId, dueDays = 30) => {
    const { data, error } = await invoiceApi.generateInvoice(orderId, dueDays)
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  },

  issueInvoice: async (invoiceId) => {
    const { error } = await invoiceApi.issueInvoice(invoiceId)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await invoiceApi.getInvoice(invoiceId)
    if (refreshed) set({ currentInvoice: refreshed })
    return { success: true }
  },

  recordPayment: async (invoiceId, payload) => {
    const { data, error } = await invoiceApi.recordPayment(invoiceId, payload)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await invoiceApi.getInvoice(invoiceId)
    if (refreshed) set({ currentInvoice: refreshed })
    return { success: true, data }
  },

  deletePayment: async (paymentId, invoiceId) => {
    const { error } = await invoiceApi.deletePayment(paymentId)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await invoiceApi.getInvoice(invoiceId)
    if (refreshed) set({ currentInvoice: refreshed })
    return { success: true }
  },

  cancelInvoice: async (invoiceId, reason) => {
    const { error } = await invoiceApi.cancelInvoice(invoiceId, reason)
    if (error) return { success: false, error: error.message }
    const { data: refreshed } = await invoiceApi.getInvoice(invoiceId)
    if (refreshed) set({ currentInvoice: refreshed })
    return { success: true }
  },

  closeOrder: async (orderId, reason) => {
    const { error } = await invoiceApi.closeOrder(orderId, reason)
    if (error) return { success: false, error: error.message }
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 10 — REPORTS
  // ═════════════════════════════════════════════════════════════
  agingReport: [],
  agingLoading: false,
  profitabilityReport: [],
  profitabilityLoading: false,
  supplierSpendReport: [],
  supplierSpendLoading: false,
  deliveryPerformanceReport: [],
  deliveryPerformanceLoading: false,

  fetchAgingReport: async () => {
    set({ agingLoading: true })
    const { data, error } = await reportApi.getAging()
    if (error) { set({ agingLoading: false }); return { success: false, error: error.message } }
    set({ agingReport: data || [], agingLoading: false })
    return { success: true }
  },

  fetchProfitabilityReport: async (from, to) => {
    set({ profitabilityLoading: true })
    const { data, error } = await reportApi.getProfitability(from, to)
    if (error) { set({ profitabilityLoading: false }); return { success: false, error: error.message } }
    set({ profitabilityReport: data || [], profitabilityLoading: false })
    return { success: true }
  },

  fetchSupplierSpendReport: async (from, to) => {
    set({ supplierSpendLoading: true })
    const { data, error } = await reportApi.getSupplierSpend(from, to)
    if (error) { set({ supplierSpendLoading: false }); return { success: false, error: error.message } }
    set({ supplierSpendReport: data || [], supplierSpendLoading: false })
    return { success: true }
  },

  fetchDeliveryPerformanceReport: async (from, to) => {
    set({ deliveryPerformanceLoading: true })
    const { data, error } = await reportApi.getDeliveryPerformance(from, to)
    if (error) { set({ deliveryPerformanceLoading: false }); return { success: false, error: error.message } }
    set({ deliveryPerformanceReport: data || [], deliveryPerformanceLoading: false })
    return { success: true }
  },

  // ═════════════════════════════════════════════════════════════
  // PHASE 10 — AUDIT LOG
  // ═════════════════════════════════════════════════════════════
  auditLog: [],
  auditLogLoading: false,

  fetchAuditLog: async (filters = {}) => {
    set({ auditLogLoading: true })
    const { data, error } = await reportApi.getAuditLog(filters)
    if (error) { set({ auditLogLoading: false }); return { success: false, error: error.message } }
    set({ auditLog: data || [], auditLogLoading: false })
    return { success: true }
  },
}))

export default useSupplyDeliveryStore
