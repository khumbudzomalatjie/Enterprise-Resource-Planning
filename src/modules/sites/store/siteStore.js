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
  inventory: [], // ✅ NEW: Inventory state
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
    try { const stats = await siteApi.getStats(); if (stats) set({ stats }) } catch (e) { console.error(e) }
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
    if (error) {
      if (error.code === '23505') toast.error('Employee is already assigned to this site.')
      else toast.error('Failed to assign employee: ' + error.message)
      return { success: false }
    }
    toast.success('Employee assigned successfully!')
    await get().fetchPersonnel(siteId)
    return { success: true }
  },

  removeEmployee: async (assignmentId, siteId) => {
    const { error } = await siteApi.removeEmployee(assignmentId)
    if (error) { toast.error('Failed to remove employee'); return { success: false } }
    toast.success('Employee removed from site')
    await get().fetchPersonnel(siteId)
    return { success: true }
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

  // ✅ NEW: Inventory Actions
  fetchInventory: async (siteId) => {
    try {
      const { data } = await siteApi.getSiteInventory(siteId)
      set({ inventory: data || [] })
    } catch (e) { set({ inventory: [] }) }
  },

  recordTransaction: async (siteId, data) => {
    const { error } = await siteApi.recordInventoryTransaction({ ...data, site_id: siteId })
    if (error) { toast.error('Failed to record transaction: ' + error.message); return { success: false } }
    toast.success('Inventory transaction recorded!')
    await get().fetchInventory(siteId)
    return { success: true }
  }
}))

export default useSiteStore
