import { supabase } from '../../../lib/supabaseClient'

export const dashboardApi = {
  getStats: async () => {
    const { data, error } = await supabase.rpc('sd_dashboard_stats')
    return { data, error }
  },
}
