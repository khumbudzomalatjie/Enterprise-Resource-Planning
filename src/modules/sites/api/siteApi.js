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

  // ── JOBS ──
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

  // ── INVENTORY ──
  async getSiteInventory(siteId) {
    const { data, error } = await supabase.from('site_inventory_transactions').select('*, inventory_items(name, category, unit)').eq('site_id', siteId).order('created_at', { ascending: false })
    return { data: data || [], error }
  },
  async recordInventoryTransaction(transactionData) {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase.from('site_inventory_transactions').insert([{ ...transactionData, recorded_by: user?.id }]).select().single()
    return { data, error }
  },

  // ── TRANSFERS ──
  async getTransfers(siteId) {
    const { data, error } = await supabase
      .from('site_inventory_transfers')
      .select('*, inventory_items(name, category, unit), from_site:from_site_id(site_name), to_site:to_site_id(site_name)')
      .or(`from_site_id.eq.${siteId},to_site_id.eq.${siteId}`)
      .order('created_at', { ascending: false })
    return { data: data || [], error }
  },

  // ✅ FIXED: Sanitize data and log errors clearly
  async initiateTransfer(transferData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      // Sanitize: Convert empty strings to null so Postgres accepts them
      const cleanData = {
        item_id: transferData.item_id || null,
        from_site_id: transferData.from_site_id || null,
        to_site_id: transferData.to_site_id || null,
        quantity: Number(transferData.quantity) || 1,
        notes: transferData.notes || null,
        initiated_by: user?.id || null,
        status: 'Pending'
      }

      console.log('📤 Initiating transfer with payload:', cleanData)

      const { data, error } = await supabase
        .from('site_inventory_transfers')
        .insert([cleanData])
        .select()
        .single()

      if (error) {
        console.error('❌ Transfer DB Error:', error)
        return { data: null, error }
      }

      return { data, error: null }
    } catch (err) {
      console.error('❌ Transfer Crash:', err)
      return { data: null, error: err }
    }
  },

  async receiveTransfer(transferId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: transfer } = await supabase.from('site_inventory_transfers').select('*').eq('id', transferId).single()
      if (!transfer) throw new Error('Transfer not found')

      const { error: updateErr } = await supabase.from('site_inventory_transfers')
        .update({ status: 'Received', received_by: user?.id, received_at: new Date().toISOString() })
        .eq('id', transferId)
      if (updateErr) throw updateErr

      await supabase.from('site_inventory_transactions').insert([{
        site_id: transfer.from_site_id, item_id: transfer.item_id,
        transaction_type: 'Transferred Out', quantity: transfer.quantity,
        notes: `Transferred to ${transfer.to_site_id}`, recorded_by: user?.id
      }])

      await supabase.from('site_inventory_transactions').insert([{
        site_id: transfer.to_site_id, item_id: transfer.item_id,
        transaction_type: 'Transferred In', quantity: transfer.quantity,
        notes: `Received from ${transfer.from_site_id}`, recorded_by: user?.id
      }])

      return { success: true }
    } catch (err) { return { error: err } }
  },

  async rejectTransfer(transferId) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from('site_inventory_transfers')
        .update({ status: 'Rejected', received_by: user?.id, received_at: new Date().toISOString() })
        .eq('id', transferId)
      if (error) throw error
      return { success: true }
    } catch (err) { return { error: err } }
  },

  // ── GLOBAL INVENTORY ──
  async getGlobalInventory(filters = {}) {
    const diagnostics = { itemsCount: 0, activeItemsCount: 0, transactionsCount: 0, sampleFields: [], error: null }
    try {
      const { data: allItems, error: itemsErr } = await supabase.from('inventory_items').select('*').order('name')
      if (itemsErr) {
        diagnostics.error = itemsErr.message
        return { data: [], sites: [], categories: [], transactions: [], diagnostics, error: itemsErr }
      }

      const items = allItems || []
      diagnostics.itemsCount = items.length
      diagnostics.activeItemsCount = items.filter(i => i.is_active !== false).length
      if (items.length > 0) diagnostics.sampleFields = Object.keys(items[0])

      const { data: sites } = await supabase.from('sites').select('id, site_name, site_code, status').order('site_name')
      const { data: transactions } = await supabase.from('site_inventory_transactions').select('*, sites(site_name, site_code)').order('created_at', { ascending: false })
      diagnostics.transactionsCount = transactions?.length || 0

      const inventoryMap = {}
      items.forEach(item => {
        const mainStock = Number(item.quantity_available ?? item.current_stock ?? item.stock_quantity ?? item.quantity ?? 0)
        const reorderLevel = Number(item.reorder_level ?? item.minimum_stock ?? 10)
        inventoryMap[item.id] = {
          item, itemId: item.id, name: item.name || item.item_name || 'Unknown',
          category: item.category || 'Uncategorized', unit: item.unit || 'units',
          mainStock, reorderLevel, sites: {}, totalIssued: 0, totalReturned: 0,
          totalDamaged: 0, totalMissing: 0, totalOnSites: 0, overallTotal: mainStock,
          isActive: item.is_active !== false
        }
      })

      ;(transactions || []).forEach(tx => {
        const entry = inventoryMap[tx.item_id]
        if (!entry) return
        if (!entry.sites[tx.site_id]) {
          entry.sites[tx.site_id] = {
            site_id: tx.site_id, site_name: tx.sites?.site_name || 'Unknown Site',
            site_code: tx.sites?.site_code || '', issued: 0, returned: 0, damaged: 0, missing: 0, current: 0
          }
        }
        const siteEntry = entry.sites[tx.site_id]
        const qty = Number(tx.quantity) || 0
        
        if (tx.transaction_type === 'Issued' || tx.transaction_type === 'Transferred In') {
          siteEntry.issued += qty
          siteEntry.current += qty
          entry.totalIssued += qty
        } else if (['Returned', 'Damaged', 'Missing', 'Transferred Out'].includes(tx.transaction_type)) {
          if (tx.transaction_type === 'Returned') siteEntry.returned += qty
          if (tx.transaction_type === 'Damaged') siteEntry.damaged += qty
          if (tx.transaction_type === 'Missing') siteEntry.missing += qty
          siteEntry.current -= qty
          if (tx.transaction_type === 'Returned') entry.totalReturned += qty
          if (tx.transaction_type === 'Damaged') entry.totalDamaged += qty
          if (tx.transaction_type === 'Missing') entry.totalMissing += qty
        }
      })

      const result = Object.values(inventoryMap).map(entry => {
        entry.totalOnSites = Object.values(entry.sites).reduce((s, site) => s + Math.max(0, site.current), 0)
        entry.overallTotal = entry.mainStock + entry.totalOnSites
        if (entry.overallTotal === 0) entry.stockStatus = 'out'
        else if (entry.overallTotal < entry.reorderLevel) entry.stockStatus = 'low'
        else entry.stockStatus = 'healthy'
        return entry
      })

      let filtered = result
      if (filters.siteId && filters.siteId !== 'all') {
        filtered = filtered.filter(e => {
          if (filters.siteId === 'current') return Object.keys(e.sites).length > 0
          const siteEntry = e.sites[filters.siteId]
          return siteEntry && siteEntry.current > 0
        })
      }
      if (filters.category && filters.category !== 'all') filtered = filtered.filter(e => e.category === filters.category)
      if (filters.status && filters.status !== 'all') filtered = filtered.filter(e => e.stockStatus === filters.status)
      if (filters.search && filters.search.trim()) {
        const q = filters.search.toLowerCase()
        filtered = filtered.filter(e => e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q))
      }

      const categories = [...new Set((items || []).map(i => i.category || i.item_category).filter(Boolean))].sort()

      return { data: filtered, sites: sites || [], categories, transactions: transactions || [], diagnostics, error: null }
    } catch (err) {
      diagnostics.error = err.message
      return { data: [], sites: [], categories: [], transactions: [], diagnostics, error: err }
    }
  },

  // ── INSPECTIONS ──
  async getSiteInspections(siteId) {
    const { data, error } = await supabase.from('site_inspections').select('*').eq('site_id', siteId).order('inspection_date', { ascending: false })
    return { data: data || [], error }
  },
  async createInspection(inspectionData) {
    const { data, error } = await supabase.from('site_inspections').insert([inspectionData]).select().single()
    return { data, error }
  },

  // ── INCIDENTS ──
  async getSiteIncidents(siteId) {
    const { data, error } = await supabase.from('site_incidents').select('*').eq('site_id', siteId).order('incident_date', { ascending: false })
    return { data: data || [], error }
  },
  async createIncident(incidentData) {
    const { data, error } = await supabase.from('site_incidents').insert([incidentData]).select().single()
    return { data, error }
  },

  // ── EXPENSES ──
  async getSiteExpenses(siteId) {
    const { data, error } = await supabase.from('site_expenses').select('*').eq('site_id', siteId).order('expense_date', { ascending: false })
    return { data: data || [], error }
  },
  async createExpense(expenseData) {
    const { data, error } = await supabase.from('site_expenses').insert([expenseData]).select().single()
    return { data, error }
  },

  // ── DOCUMENTS ──
  async getSiteDocuments(siteId) {
    const { data, error } = await supabase.from('site_documents').select('*').eq('site_id', siteId).order('created_at', { ascending: false })
    return { data: data || [], error }
  },
  async uploadSiteDocument(siteId, file, docType) {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${siteId}/${Date.now()}-${docType.replace(/\s+/g, '_')}.${fileExt}`
      const { error: uploadError } = await supabase.storage.from('site-documents').upload(fileName, file)
      if (uploadError) throw uploadError
      
      const { data: { publicUrl } } = supabase.storage.from('site-documents').getPublicUrl(fileName)
      const { data: { user } } = await supabase.auth.getUser()
      
      const { data, error } = await supabase.from('site_documents').insert([{
        site_id: siteId, document_name: file.name, document_type: docType,
        file_url: publicUrl, uploaded_by: user?.id
      }]).select().single()
      
      return { data, error }
    } catch (err) { return { error: err } }
  },
  async deleteSiteDocument(docId, fileUrl) {
    try {
      const { error: dbError } = await supabase.from('site_documents').delete().eq('id', docId)
      if (dbError) throw dbError
      const urlParts = fileUrl.split('/site-documents/')
      if (urlParts.length > 1) await supabase.storage.from('site-documents').remove([urlParts[1]])
      return { error: null }
    } catch (err) { return { error: err } }
  }
}
