import { supabase } from '../../../lib/supabaseClient'

export const partialDeliveryApi = {
  listApprovals: async (filters = {}) => {
    let q = supabase
      .from('sd_partial_delivery_approvals')
      .select(`
        *,
        sd_orders:order_id ( id, order_number, customer_id, status ),
        sd_order_items:order_item_id ( id, description, quantity_ordered )
      `)
      .order('created_at', { ascending: false })
    if (filters.status)  q = q.eq('status', filters.status)
    if (filters.orderId) q = q.eq('order_id', filters.orderId)
    const { data, error } = await q
    return { data, error }
  },

  requestApproval: async (payload) => {
    const { data, error } = await supabase.rpc('sd_request_partial_approval', {
      p_order_item_id: payload.order_item_id,
      p_requested_qty: payload.requested_quantity,
      p_available_qty: payload.available_quantity,
    })
    return { data, error }
  },

  respondApproval: async (id, decision, notes) => {
    const { error } = await supabase.rpc('sd_respond_partial_approval', {
      p_approval_id: id,
      p_decision: decision,
      p_notes: notes || null,
    })
    return { error }
  },

  withdrawApproval: async (id) => {
    const { error } = await supabase.rpc('sd_withdraw_partial_approval', {
      p_approval_id: id,
    })
    return { error }
  },

  listFulfilment: async (filters = {}) => {
    let q = supabase
      .from('sd_order_fulfilment_view')
      .select('*')
      .order('order_number', { ascending: false })
    if (filters.orderId) q = q.eq('order_id', filters.orderId)
    const { data, error } = await q
    return { data, error }
  },
}
