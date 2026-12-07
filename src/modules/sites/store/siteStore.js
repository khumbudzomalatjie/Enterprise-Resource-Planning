import { create } from 'zustand'
import { siteApi } from '../api/siteApi'
import toast from 'react-hot-toast'

const useSiteStore = create((set, get) => ({
  // ... (Keep your existing state and functions here) ...
  personnel: [],
  attendance: [],

  fetchPersonnel: async (siteId) => {
    const { data, error } = await siteApi.getSitePersonnel(siteId)
    if (error) toast.error('Failed to load personnel')
    set({ personnel: data })
  },

  assignEmployee: async (siteId, employeeId, role) => {
    const { error } = await siteApi.assignEmployee(siteId, employeeId, role)
    if (error) {
      if (error.code === '23505') toast.error('Employee is already assigned to this site.')
      else toast.error('Failed to assign employee')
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
    const { data, error } = await siteApi.getSiteAttendance(siteId)
    if (error) toast.error('Failed to load attendance')
    set({ attendance: data })
  }
}))

export default useSiteStore
