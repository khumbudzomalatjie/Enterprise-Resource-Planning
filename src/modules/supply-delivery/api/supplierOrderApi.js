import { supabase } from '../../../lib/supabaseClient'

export const supplierOrderApi = {
  listSupplierOrders: async (filters = {}) => {
    let q = supabase
      .from('sd_supplier_orders')
      .select(`
        *,
        sd_orders:order_id ( id, order_number, customer_id, status, total_amount )
      `)
      .order('created_at', { ascending: false })
    if (filters.status)  q = q.eq('status', filters.status)
    if (filters.orderId) q = q.eq('order_id', filters.orderId)
    const { data, error } = await q
    return { data, error }
  },

  getSupplierOrder: async (id) => {
    const { data, error } = await supabase
      .from('sd_supplier_orders')
      .select(`
        *,
        sd_orders:order_id ( *, sd_order_items(*) ),
        sd_supplier_order_items ( *, sd_order_items:order_item_id(*) )
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  createFromQuote: async (quoteId) => {
    const { data, error } = await supabase.rpc('sd_create_supplier_order_from_quote', {
      p_quote_id: quoteId,
    })
    return { data, error }
  },

  advanceStatus: async (supplierOrderId, newStatus) => {
    const { error } = await supabase.rpc('sd_advance_supplier_order_status', {
      p_supplier_order_id: supplierOrderId,
      p_new_status:        newStatus,
    })
    return { error }
  },

  updateLineQuantities: async (itemId, q) => {
    const { error } = await supabase.rpc('sd_update_supplier_order_item_quantities', {
      p_item_id:   itemId,
      p_confirmed: q.quantity_confirmed ?? null,
      p_collected: q.quantity_collected ?? null,
      p_delivered: q.quantity_delivered ?? 0,
      p_cancelled: q.quantity_cancelled ?? 0,
    })
    return { error }
  },
}
