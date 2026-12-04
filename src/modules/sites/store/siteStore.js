import { create } from 'zustand'
import { siteApi } from '../api/siteApi'
import toast from 'react-hot-toast'

const useSiteStore = create((set, get) => ({
  sites: [],
  selectedSite: null,
  stats: {},
  loading: false,

  fetchSites: async (filters = {}) => {
    set({ loading: true })
    const { data, error } = await siteApi.getSites(filters)
    if (error) toast.error('Failed to load sites')
    set({ sites: data, loading: false })
  },

  fetchSite: async (id) => {
    set({ loading: true })
    const { data, error } = await siteApi.getSite(id)
    if (error) toast.error('Failed to load site details')
    set({ selectedSite: data, loading: false })
    return data
  },

  fetchStats: async () => {
    const stats = await siteApi.getStats()
    set({ stats })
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
  }
}))

export default useSiteStore
