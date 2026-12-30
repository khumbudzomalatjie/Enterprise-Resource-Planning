import { supabase } from '../../../lib/supabaseClient'

export const quotationApi = {
  async listQuotations(filters = {}) {
    let query = supabase
      .from('sd_quotations')
      .select('*, sd_customers(company_name), sd_orders(id, order_number)')
      .order('created_at', { ascending: false })

    if (filters.status) query = query.eq('status', filters.status)
    if (filters.search) {
      query = query.or(`quotation_number.ilike.%${filters.search}%`)
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getQuotation(id) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .select('*, sd_customers(*), sd_quotation_items(*), sd_orders(id, order_number, status)')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createQuotation(header, items) {
    // Header insert (quotation_number assigned by DB trigger)
    const { data: q, error: qErr } = await supabase
      .from('sd_quotations')
      .insert([header])
      .select()
      .single()
    if (qErr) return { data: null, error: qErr }

    if (items?.length) {
      const itemsWithQ = items.map((it, i) => ({
        ...it,
        quotation_id: q.id,
        item_number: i + 1,
      }))
      const { error: iErr } = await supabase
        .from('sd_quotation_items')
        .insert(itemsWithQ)
      if (iErr) return { data: q, error: iErr }
    }
    return { data: q, error: null }
  },

  async updateQuotation(id, header) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .update(header)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async replaceQuotationItems(quotationId, items) {
    // Only allowed when quotation status is draft/pending_approval/expired/cancelled
    // (enforced by DB trigger sd_quotation_items_lock)
    const { error: delErr } = await supabase
      .from('sd_quotation_items')
      .delete()
      .eq('quotation_id', quotationId)
    if (delErr) return { error: delErr }

    if (items?.length) {
      const itemsWithQ = items.map((it, i) => ({
        ...it,
        quotation_id: quotationId,
        item_number: i + 1,
      }))
      const { error: insErr } = await supabase
        .from('sd_quotation_items')
        .insert(itemsWithQ)
      if (insErr) return { error: insErr }
    }
    return { error: null }
  },

  async updateQuotationStatus(id, status, extra = {}) {
    const updates = { status, ...extra }
    if (status === 'accepted') updates.accepted_at = new Date().toISOString()
    if (status === 'rejected') updates.rejected_at = new Date().toISOString()
    const { data, error } = await supabase
      .from('sd_quotations')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async convertToOrder(quotationId) {
    const { data, error } = await supabase.rpc('sd_convert_quotation_to_order', {
      p_quotation_id: quotationId,
    })
    return { orderId: data, error }
  },
}
