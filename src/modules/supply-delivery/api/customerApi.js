import { supabase } from '../../../lib/supabaseClient'

export const customerApi = {
  // ── CUSTOMERS ─────────────────────────────────────────────
  async listCustomers(filters = {}) {
    let query = supabase
      .from('sd_customers')
      .select('*')
      .order('company_name')

    if (filters.status) query = query.eq('account_status', filters.status)
    if (filters.category) query = query.eq('customer_category', filters.category)
    if (filters.search) {
      query = query.or(
        `company_name.ilike.%${filters.search}%,contact_person.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
      )
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getCustomer(id) {
    const { data, error } = await supabase
      .from('sd_customers')
      .select('*')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createCustomer(payload) {
    const { data, error } = await supabase
      .from('sd_customers')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async updateCustomer(id, updates) {
    const { data, error } = await supabase
      .from('sd_customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  // ── CONTACTS ──────────────────────────────────────────────
  async listContacts(customerId) {
    const { data, error } = await supabase
      .from('sd_customer_contacts')
      .select('*')
      .eq('customer_id', customerId)
      .order('is_primary', { ascending: false })
      .order('created_at')
    return { data: data || [], error }
  },

  async addContact(payload) {
    const { data, error } = await supabase
      .from('sd_customer_contacts')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async deleteContact(id) {
    const { error } = await supabase.from('sd_customer_contacts').delete().eq('id', id)
    return { error }
  },

  // ── ADDRESSES ─────────────────────────────────────────────
  async listAddresses(customerId) {
    const { data, error } = await supabase
      .from('sd_customer_addresses')
      .select('*')
      .eq('customer_id', customerId)
      .order('is_default', { ascending: false })
      .order('created_at')
    return { data: data || [], error }
  },

  async addAddress(payload) {
    const { data, error } = await supabase
      .from('sd_customer_addresses')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async deleteAddress(id) {
    const { error } = await supabase.from('sd_customer_addresses').delete().eq('id', id)
    return { error }
  },
}
