import { supabase } from '../../../lib/supabaseClient'

export const siteApi = {
  // ── SITES ──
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
    Object.keys(cleanData).forEach(k => { if (cleanData[k] === '') cleanData[k] = null })
    const { data, error } = await supabase.from('sites').insert([cleanData]).select().single()
    if (!error && data) { await this.logActivity(data.id, 'Site Created', `Site ${data.site_name} was registered.`) }
    return { data, error }
  },

  async updateSite(id, updates) {
    const cleanData = { ...updates, updated_at: new Date().toISOString() }
    Object.keys(cleanData).forEach(k => { if (cleanData[k] === '') cleanData[k] = null })
    const { data, error } = await supabase.from('sites').update(cleanData).eq('id', id).select().single()
    if (!error && data) { await this.logActivity(id, 'Site Updated', `Site details were updated.`) }
    return { data, error }
  },

  async logActivity(siteId, actionType, description) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user?.id).single()
      await supabase.from('site_activity_logs').insert([{
        site_id: siteId, action_type: actionType, description,
        performed_by: user?.id, performed_by_name: profile?.full_name || 'System'
      }])
    } catch (e) { console.warn('Activity log failed:', e) }
  },

  async getStats() {
    const EMPTY = { total: 0, active: 0, inactive: 0, pending: 0, review: 0, staff: 0 }
    try {
      const { data: sites, error } = await supabase.from('sites').select('status')
      if (error || !sites) return EMPTY
      const { count: assignedStaff } = await supabase.from('site_employee_assignments').select('*', { count: 'exact', head: true }).eq('status', 'Active')
      return {
        total: sites.length, active: sites.filter(s => s.status === 'Active').length,
        inactive: sites.filter(s => s.status === 'Inactive').length,
        pending: sites.filter(s => s.status === 'Pending Activation').length,
        review: sites.filter(s => s.status === 'Under Review').length, staff: assignedStaff || 0
      }
    } catch (e) { return EMPTY }
  },

  // ── PERSONNEL ──
  async getSitePersonnel(siteId) {
    const { data, error } = await supabase.from('site_employee_assignments').select('*, employees(id, first_name, last_name, employee_code, phone, position)').eq('site_id', siteId).eq('status', 'Active').order('created_at', { ascending: false })
    return { data: data || [], error }
  },

  async assignEmployee(siteId, employeeId, role) {
    const { data, error } = await supabase.from('site_employee_assignments').insert([{ site_id: siteId, employee_id: employeeId, role }]).select().single()
    return { data, error }
  },

  async removeEmployee(assignmentId) {
    const { error } = await supabase.from('site_employee_assignments').update({ status: 'Removed' }).eq('id', assignmentId)
    return { error }
  },

  // ── ATTENDANCE ──
  async getSiteAttendance(siteId) {
    const { data: assignments } = await supabase.from('site_employee_assignments').select('employee_id').eq('site_id', siteId).eq('status', 'Active')
    if (!assignments || assignments.length === 0) return { data: [], error: null }
    const employeeIds = assignments.map(a => a.employee_id)
    const { data, error } = await supabase.from('attendance_records').select('*, employees(first_name, last_name)').in('employee_id', employeeIds).order('attendance_date', { ascending: false }).limit(50)
    return { data: data || [], error }
  },

  // ── JOBS & OPERATIONS ──
  async getSiteJobs(siteId) {
    const { data, error } = await supabase.from('jobs').select('*, teams(team_name), job_categories(name)').eq('site_id', siteId).order('scheduled_date', { ascending: false })
    return { data: data || [], error }
  },

  async getSiteJobStats(siteId) {
    const { data, error } = await supabase.from('jobs').select('status').eq('site_id', siteId)
    if (error || !data) return { total: 0, completed: 0, in_progress: 0, scheduled: 0, pending: 0 }
    return {
      total: data.length, completed: data.filter(j => j.status === 'completed').length,
      in_progress: data.filter(j => j.status === 'in_progress').length,
      scheduled: data.filter(j => j.status === 'scheduled').length,
      pending: data.filter(j => j.status === 'pending' || j.status === 'draft').length
    }
  },

  // ── INVENTORY & EQUIPMENT (Phase 5) ──
  async getSiteInventory(siteId) {
    const { data, error } = await supabase
      .from('site_inventory_transactions')
      .select('*, inventory_items(name, category, unit)')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false })
    return { data: data || [], error }
  },

  async recordInventoryTransaction(transactionData) {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('site_inventory_transactions')
      .insert([{ ...transactionData, recorded_by: user?.id }])
      .select()
      .single()
    return { data, error }
  }
}
