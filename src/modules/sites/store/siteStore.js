import { create } from 'zustand'
import { siteApi } from '../api/siteApi'
import toast from 'react-hot-toast'

const useSiteStore = create((set, get) => ({
  sites: [],
  selectedSite: null,
  personnel: [],
  attendance: [],
  // ✅ FIX: Initialize with all fields so dashboard never crashes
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

  // ✅ FIX: Defensive try/catch so stats is always valid
  fetchStats: async () => {
    try {
      const stats = await siteApi.getStats()
      if (stats) {
        set({ stats })
      }
    } catch (e) {
      console.error('fetchStats failed:', e)
      // Keep the default zero stats already set
    }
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
    try {
      const { data, error } = await siteApi.getSitePersonnel(siteId)
      set({ personnel: data || [] })
    } catch (e) {
      console.error('fetchPersonnel error:', e)
      set({ personnel: [] })
    }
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
    try {
      const { data, error } = await siteApi.getSiteAttendance(siteId)
      set({ attendance: data || [] })
    } catch (e) {
      console.error('fetchAttendance error:', e)
      set({ attendance: [] })
    }
  }
}))

export default useSiteStore
