import { create } from 'zustand'
import { supplyDeliveryApi } from '../api/supplyDeliveryApi'

const useSupplyDeliveryStore = create((set) => ({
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
}))

export default useSupplyDeliveryStore
