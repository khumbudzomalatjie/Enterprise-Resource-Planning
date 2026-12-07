import { supabase } from '../../../lib/supabaseClient'

export const siteApi = {
  // ... (Keep your existing getSites, getSite, createSite, updateSite functions here) ...

  // ✅ NEW: Fetch employees assigned to a site
  async getSitePersonnel(siteId) {
    const { data, error } = await supabase
      .from('site_employee_assignments')
      .select('*, employees(id, first_name, last_name, employee_code, phone, position)')
      .eq('site_id', siteId)
      .eq('status', 'Active')
      .order('created_at', { ascending: false })
    return { data: data || [], error }
  },

  // ✅ NEW: Assign an employee to a site
  async assignEmployee(siteId, employeeId, role) {
    const { data, error } = await supabase
      .from('site_employee_assignments')
      .insert([{ site_id: siteId, employee_id: employeeId, role }])
      .select()
      .single()
    return { data, error }
  },

  // ✅ NEW: Remove employee from site (soft delete)
  async removeEmployee(assignmentId) {
    const { error } = await supabase
      .from('site_employee_assignments')
      .update({ status: 'Removed' })
      .eq('id', assignmentId)
    return { error }
  },

  // ✅ NEW: Fetch attendance records for this site's assigned employees
  async getSiteAttendance(siteId) {
    // 1. Get all employee IDs assigned to this site
    const { data: assignments } = await supabase
      .from('site_employee_assignments')
      .select('employee_id')
      .eq('site_id', siteId)
      .eq('status', 'Active')

    if (!assignments || assignments.length === 0) return { data: [], error: null }

    const employeeIds = assignments.map(a => a.employee_id)

    // 2. Fetch attendance for these employees
    const { data, error } = await supabase
      .from('attendance_records')
      .select('*, employees(first_name, last_name)')
      .in('employee_id', employeeIds)
      .order('attendance_date', { ascending: false })
      .limit(50)

    return { data: data || [], error }
  }
}
