import { supabase } from '../../../lib/supabaseClient'

export const orderApi = {
  async listOrders(filters = {}) {
    let query = supabase
      .from('sd_orders')
      .select('*, sd_customers(company_name), sd_quotations(quotation_number)')
      .order('created_at', { ascending: false })

    if (filters.status) query = query.eq('status', filters.status)
    if (filters.search) {
      query = query.or(`order_number.ilike.%${filters.search}%`)
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getOrder(id) {
    const { data, error } = await supabase
      .from('sd_orders')
      .select('*, sd_customers(*), sd_quotations(quotation_number, issue_date), sd_order_items(*)')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async updateOrder(id, updates) {
    const { data, error } = await supabase
      .from('sd_orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async cancelOrder(id, reason) {
    const { data, error } = await supabase
      .from('sd_orders')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancellation_reason: reason,
      })
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },
}
