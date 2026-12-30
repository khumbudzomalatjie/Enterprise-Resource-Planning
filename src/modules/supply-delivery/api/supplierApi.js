import { supabase } from '../../../lib/supabaseClient'

export const supplierApi = {
  // ═════════════════════════════════════════════════════════════
  // PROCUREMENT VENDORS (READ-ONLY via view)
  // Never writes — managed in the Procurement module.
  // ═════════════════════════════════════════════════════════════
  async listProcurementVendors(filters = {}) {
    let query = supabase
      .from('sd_vendor_directory_view')
      .select('*')
      .order('company_name')

    if (filters.status) query = query.eq('status', filters.status)
    if (filters.category) query = query.eq('vendor_category', filters.category)
    if (filters.search) {
      query = query.or(
        `company_name.ilike.%${filters.search}%,vendor_code.ilike.%${filters.search}%,contact_person.ilike.%${filters.search}%`
      )
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getProcurementVendor(id) {
    const { data, error } = await supabase
      .from('sd_vendor_directory_view')
      .select('*')
      .eq('id', id)
      .single()
    return { data, error }
  },

  // ═════════════════════════════════════════════════════════════
  // EXTERNAL SUPPLIERS
  // ═════════════════════════════════════════════════════════════
  async listExternalSuppliers(filters = {}) {
    let query = supabase
      .from('sd_external_suppliers')
      .select('*')
      .order('company_name')

    if (filters.active === 'active') query = query.eq('is_active', true)
    if (filters.active === 'inactive') query = query.eq('is_active', false)
    if (filters.search) {
      query = query.or(
        `company_name.ilike.%${filters.search}%,contact_person.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
      )
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getExternalSupplier(id) {
    const { data, error } = await supabase
      .from('sd_external_suppliers')
      .select('*')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createExternalSupplier(payload) {
    const { data, error } = await supabase
      .from('sd_external_suppliers')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async updateExternalSupplier(id, updates) {
    const { data, error } = await supabase
      .from('sd_external_suppliers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async deleteExternalSupplier(id) {
    const { error } = await supabase
      .from('sd_external_suppliers')
      .delete()
      .eq('id', id)
    return { error }
  },

  // ── CONTACTS ──────────────────────────────────────────────
  async listSupplierContacts(supplierId) {
    const { data, error } = await supabase
      .from('sd_supplier_contacts')
      .select('*')
      .eq('supplier_id', supplierId)
      .order('is_primary', { ascending: false })
      .order('created_at')
    return { data: data || [], error }
  },

  async addSupplierContact(payload) {
    const { data, error } = await supabase
      .from('sd_supplier_contacts')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async deleteSupplierContact(id) {
    const { error } = await supabase
      .from('sd_supplier_contacts')
      .delete()
      .eq('id', id)
    return { error }
  },

  // ── DOCUMENTS ─────────────────────────────────────────────
  async listSupplierDocuments(supplierId) {
    const { data, error } = await supabase
      .from('sd_supplier_documents')
      .select('*')
      .eq('supplier_id', supplierId)
      .order('uploaded_at', { ascending: false })
    return { data: data || [], error }
  },

  async addSupplierDocument(payload) {
    const { data, error } = await supabase
      .from('sd_supplier_documents')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async deleteSupplierDocument(id) {
    const { error } = await supabase
      .from('sd_supplier_documents')
      .delete()
      .eq('id', id)
    return { error }
  },
}
