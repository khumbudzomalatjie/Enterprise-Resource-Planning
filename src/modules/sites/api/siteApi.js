import { supabase } from '../../../lib/supabaseClient'

export const siteApi = {
  async getSites(filters = {}) {
    let query = supabase.from('sites').select('*, clients(company_name), employees(first_name, last_name)').order('created_at', { ascending: false })
    if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status)
    if (filters.search) query = query.or(`site_name.ilike.%${filters.search}%,site_code.ilike.%${filters.search}%,city.ilike.%${filters.search}%`)
    const { data, error } = await query
    return { data: data || [], error }
  },

  async getSite(id) {
    const { data: site, error } = await supabase.from('sites').select('*, clients(*), employees(*)').eq('id', id).single()
    if (error) return { error }
    
    const { data: logs } = await supabase.from('site_activity_logs').select('*').eq('site_id', id).order('created_at', { ascending: false })
    
    return { data: { ...site, activity_logs: logs || [] }, error: null }
  },

  async createSite(siteData) {
    const code = 'SITE-' + Math.random().toString(36).substring(2, 7).toUpperCase()
    const cleanData = { ...siteData, site_code: code }
    
    // Clean empty strings
    Object.keys(cleanData).forEach(k => { if (cleanData[k] === '') cleanData[k] = null })

    const { data, error } = await supabase.from('sites').insert([cleanData]).select().single()
    if (!error && data) {
      await this.logActivity(data.id, 'Site Created', `Site ${data.site_name} was registered.`)
    }
    return { data, error }
  },

  async updateSite(id, updates) {
    const cleanData = { ...updates, updated_at: new Date().toISOString() }
    Object.keys(cleanData).forEach(k => { if (cleanData[k] === '') cleanData[k] = null })
    
    const { data, error } = await supabase.from('sites').update(cleanData).eq('id', id).select().single()
    if (!error && data) {
      await this.logActivity(id, 'Site Updated', `Site details were updated.`)
    }
    return { data, error }
  },

  async logActivity(siteId, actionType, description) {
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user?.id).single()
    
    await supabase.from('site_activity_logs').insert([{
      site_id: siteId,
      action_type: actionType,
      description,
      performed_by: user?.id,
      performed_by_name: profile?.full_name || 'System'
    }])
  },

  async getStats() {
    const { data: sites } = await supabase.from('sites').select('status')
    const { count: assignedStaff } = await supabase.from('sites').select('*', { count: 'exact', head: true }).not('supervisor_id', 'is', null) // Placeholder for now

    if (!sites) return { total: 0, active: 0, inactive: 0, pending: 0, review: 0, staff: 0 }

    return {
      total: sites.length,
      active: sites.filter(s => s.status === 'Active').length,
      inactive: sites.filter(s => s.status === 'Inactive').length,
      pending: sites.filter(s => s.status === 'Pending Activation').length,
      review: sites.filter(s => s.status === 'Under Review').length,
      staff: assignedStaff || 0
    }
  }
}
