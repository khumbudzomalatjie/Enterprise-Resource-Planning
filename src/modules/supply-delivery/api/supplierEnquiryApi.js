import { supabase } from '../../../lib/supabaseClient'

export const supplierEnquiryApi = {
  listEnquiries: async (filters = {}) => {
    let q = supabase
      .from('sd_supplier_enquiries')
      .select(`
        *,
        sd_orders:order_id ( id, order_number, customer_id, status, total_amount ),
        sd_supplier_quotes ( id, supplier_name, supplier_type, total_cost, is_selected, lead_time_days )
      `)
      .order('created_at', { ascending: false })
    if (filters.status)  q = q.eq('status', filters.status)
    if (filters.orderId) q = q.eq('order_id', filters.orderId)
    const { data, error } = await q
    return { data, error }
  },

  getEnquiry: async (id) => {
    const { data, error } = await supabase
      .from('sd_supplier_enquiries')
      .select(`
        *,
        sd_orders:order_id ( *, sd_order_items(*) ),
        sd_supplier_quotes ( *, sd_supplier_quote_items(*) )
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  createEnquiry: async (payload) => {
    const { data, error } = await supabase
      .from('sd_supplier_enquiries')
      .insert({ order_id: payload.order_id, notes: payload.notes || null, status: 'draft' })
      .select()
      .single()
    return { data, error }
  },

  updateEnquiryStatus: async (id, status) => {
    const { data, error } = await supabase
      .from('sd_supplier_enquiries')
      .update({ status })
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  addSupplierQuote: async (payload) => {
    const { data, error } = await supabase.rpc('sd_add_supplier_quote', {
      p_enquiry_id:         payload.enquiry_id,
      p_supplier_type:      payload.supplier_type,
      p_supplier_id:        payload.supplier_id || null,
      p_supplier_name:      payload.supplier_name,
      p_supplier_reference: payload.supplier_reference || null,
      p_quote_reference:    payload.quote_reference || null,
      p_valid_until:        payload.valid_until || null,
      p_total_cost:         payload.total_cost ?? 0,
      p_delivery_cost:      payload.delivery_cost ?? 0,
      p_availability:       payload.availability || null,
      p_lead_time_days:     payload.lead_time_days ?? null,
      p_notes:              payload.notes || null,
      p_items:              payload.items || [],
    })
    return { data, error }
  },

  selectQuote: async (enquiryId, quoteId) => {
    const { data, error } = await supabase.rpc('sd_select_supplier_quote', {
      p_enquiry_id: enquiryId,
      p_quote_id:   quoteId,
    })
    return { data, error }
  },

  deleteSupplierQuote: async (quoteId) => {
    const { error } = await supabase
      .from('sd_supplier_quotes')
      .delete()
      .eq('id', quoteId)
    return { error }
  },
}
