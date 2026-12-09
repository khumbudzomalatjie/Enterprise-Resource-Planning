import { create } from 'zustand'
import { siteApi } from '../api/siteApi'
import toast from 'react-hot-toast'

const useSiteStore = create((set, get) => ({
  sites: [],
  selectedSite: null,
  personnel: [],
  attendance: [],
  jobs: [],
  jobStats: { total: 0, completed: 0, in_progress: 0, scheduled: 0, pending: 0 },
  inventory: [],
  globalInventory: [],
  inventorySites: [],
  inventoryCategories: [],
  inventoryTransactions: [],
  inventoryDiagnostics: {},
  transfers: [],
  inspections: [],
  incidents: [],
  expenses: [],
  documents: [],
  stats: { total: 0, active: 0, inactive: 0, pending: 0, review: 0, staff: 0 },
  loading: false,

  fetchSites: async (filters = {}) => {
    set({ loading: true })
    const { data, error } = await siteApi.getSites(filters)
    if (error) toast.error('Failed to load sites')
    set({ sites: data || [], loading: false })
  },

  fetchSite: async (id) => {
    set({ loading: true })
    const { data, error } = await siteApi.getSite(id)
    if (error) toast.error('Failed to load site details')
    set({ selectedSite: data, loading: false })
    return data
  },

  fetchStats: async () => {
    try { const stats = await siteApi.getStats(); if (stats) set({ stats }) } catch (e) {}
  },

  createSite: async (data) => {
    const { data: newSite, error } = await siteApi.createSite(data)
    if (error) { toast.error('Failed to create site: ' + error.message); return { success: false } }
    toast.success('Site registered successfully')
    return { success: true, data: newSite }
  },

  updateSite: async (id, data) => {
    const { data: updated, error } = await siteApi.updateSite(id, data)
    if (error) { toast.error('Failed to update site'); return { success: false } }
    toast.success('Site updated successfully')
    set({ selectedSite: updated })
    return { success: true, data: updated }
  },

  fetchPersonnel: async (siteId) => {
    try { const { data } = await siteApi.getSitePersonnel(siteId); set({ personnel: data || [] }) } catch (e) { set({ personnel: [] }) }
  },
  assignEmployee: async (siteId, employeeId, role) => {
    const { error } = await siteApi.assignEmployee(siteId, employeeId, role)
    if (error) { toast.error('Failed to assign'); return { success: false } }
    toast.success('Assigned successfully!'); await get().fetchPersonnel(siteId); return { success: true }
  },
  removeEmployee: async (assignmentId, siteId) => {
    const { error } = await siteApi.removeEmployee(assignmentId)
    if (error) { toast.error('Failed to remove'); return { success: false } }
    toast.success('Removed'); await get().fetchPersonnel(siteId); return { success: true }
  },

  fetchAttendance: async (siteId) => {
    try { const { data } = await siteApi.getSiteAttendance(siteId); set({ attendance: data || [] }) } catch (e) { set({ attendance: [] }) }
  },

  fetchJobs: async (siteId) => {
    try {
      const { data } = await siteApi.getSiteJobs(siteId)
      const stats = await siteApi.getSiteJobStats(siteId)
      set({ jobs: data || [], jobStats: stats })
    } catch (e) { set({ jobs: [], jobStats: { total: 0, completed: 0, in_progress: 0, scheduled: 0, pending: 0 } }) }
  },

  fetchInventory: async (siteId) => {
    try { const { data } = await siteApi.getSiteInventory(siteId); set({ inventory: data || [] }) } catch (e) { set({ inventory: [] }) }
  },
  recordTransaction: async (siteId, data) => {
    const { error } = await siteApi.recordInventoryTransaction({ ...data, site_id: siteId })
    if (error) { toast.error('Failed to record'); return { success: false } }
    toast.success('Recorded!')
    await get().fetchInventory(siteId)
    await get().fetchGlobalInventory()
    return { success: true }
  },

  fetchGlobalInventory: async (filters = {}) => {
    try {
      const result = await siteApi.getGlobalInventory(filters)
      set({ 
        globalInventory: result.data || [], 
        inventorySites: result.sites || [],
        inventoryCategories: result.categories || [],
        inventoryTransactions: result.transactions || [],
        inventoryDiagnostics: result.diagnostics || {}
      })
    } catch (e) {
      set({ globalInventory: [], inventorySites: [], inventoryCategories: [], inventoryTransactions: [], inventoryDiagnostics: {} })
    }
  },

  fetchTransfers: async (siteId) => {
    try {
      const { data } = await siteApi.getTransfers(siteId)
      set({ transfers: data || [] })
    } catch (e) { set({ transfers: [] }) }
  },

  // ✅ FIXED: Now displays the exact error message
  initiateTransfer: async (transferData) => {
    const { data, error } = await siteApi.initiateTransfer(transferData)
    
    if (error) {
      const errorMsg = error.message || error.details || 'Unknown database error'
      toast.error('Transfer failed: ' + errorMsg, { duration: 6000 })
      return { success: false, error }
    }
    
    toast.success('Transfer initiated successfully!')
    await get().fetchTransfers(transferData.from_site_id)
    return { success: true, data }
  },

  receiveTransfer: async (transferId, siteId) => {
    const { error } = await siteApi.receiveTransfer(transferId)
    if (error) { toast.error('Failed to receive transfer'); return { success: false } }
    toast.success('Transfer received!')
    await get().fetchTransfers(siteId)
    await get().fetchInventory(siteId)
    await get().fetchGlobalInventory()
    return { success: true }
  },

  rejectTransfer: async (transferId, siteId) => {
    const { error } = await siteApi.rejectTransfer(transferId)
    if (error) { toast.error('Failed to reject transfer'); return { success: false } }
    toast.success('Transfer rejected')
    await get().fetchTransfers(siteId)
    return { success: true }
  },

  fetchInspections: async (siteId) => {
    try { const { data } = await siteApi.getSiteInspections(siteId); set({ inspections: data || [] }) } catch (e) { set({ inspections: [] }) }
  },
  createInspection: async (siteId, data) => {
    const { error } = await siteApi.createInspection({ ...data, site_id: siteId })
    if (error) { toast.error('Failed to save inspection'); return { success: false } }
    toast.success('Inspection saved!'); await get().fetchInspections(siteId); return { success: true }
  },

  fetchIncidents: async (siteId) => {
    try { const { data } = await siteApi.getSiteIncidents(siteId); set({ incidents: data || [] }) } catch (e) { set({ incidents: [] }) }
  },
  createIncident: async (siteId, data) => {
    const { error } = await siteApi.createIncident({ ...data, site_id: siteId })
    if (error) { toast.error('Failed to save incident'); return { success: false } }
    toast.success('Incident logged!'); await get().fetchIncidents(siteId); return { success: true }
  },

  fetchExpenses: async (siteId) => {
    try { const { data } = await siteApi.getSiteExpenses(siteId); set({ expenses: data || [] }) } catch (e) { set({ expenses: [] }) }
  },
  createExpense: async (siteId, data) => {
    const { error } = await siteApi.createExpense({ ...data, site_id: siteId })
    if (error) { toast.error('Failed to save expense'); return { success: false } }
    toast.success('Expense recorded!'); await get().fetchExpenses(siteId); return { success: true }
  },

  fetchDocuments: async (siteId) => {
    try { const { data } = await siteApi.getSiteDocuments(siteId); set({ documents: data || [] }) } catch (e) { set({ documents: [] }) }
  },
  uploadDocument: async (siteId, file, docType) => {
    const { error } = await siteApi.uploadSiteDocument(siteId, file, docType)
    if (error) { toast.error('Upload failed'); return { success: false } }
    toast.success('Document uploaded!'); await get().fetchDocuments(siteId); return { success: true }
  },
  deleteDocument: async (docId, fileUrl, siteId) => {
    const { error } = await siteApi.deleteSiteDocument(docId, fileUrl)
    if (error) { toast.error('Failed to delete'); return { success: false } }
    toast.success('Document deleted'); await get().fetchDocuments(siteId); return { success: true }
  }
}))

export default useSiteStore
