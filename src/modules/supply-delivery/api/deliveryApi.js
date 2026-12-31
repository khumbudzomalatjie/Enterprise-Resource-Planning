import { supabase } from '../../../lib/supabaseClient'

export const deliveryApi = {
  listDeliveries: async (filters = {}) => {
    let q = supabase
      .from('sd_deliveries')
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

  getDelivery: async (id) => {
    const { data, error } = await supabase
      .from('sd_deliveries')
      .select(`
        *,
        sd_orders:order_id ( id, order_number, customer_id, status, delivery_address ),
        sd_delivery_items ( *, sd_order_items:order_item_id ( id, description, quantity_ordered ) ),
        sd_delivery_proofs ( * ),
        sd_transport_providers:transport_provider_id ( id, company_name, contact_person, phone )
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  createDelivery: async (payload) => {
    const { data, error } = await supabase.rpc('sd_create_delivery', {
      p_order_id:               payload.order_id,
      p_method:                 payload.method,
      p_supplier_order_id:      payload.supplier_order_id || null,
      p_expected_delivery_date: payload.expected_delivery_date || null,
      p_delivery_address:       payload.delivery_address || null,
      p_collection_address:     payload.collection_address || null,
      p_transport_provider_id:  payload.transport_provider_id || null,
      p_driver_name:            payload.driver_name || null,
      p_vehicle_registration:   payload.vehicle_registration || null,
      p_transport_cost:         payload.transport_cost ?? 0,
      p_notes:                  payload.notes || null,
      p_items:                  payload.items || [],
    })
    return { data, error }
  },

  advanceStatus: async (deliveryId, newStatus) => {
    const { error } = await supabase.rpc('sd_advance_delivery_status', {
      p_delivery_id: deliveryId,
      p_new_status:  newStatus,
    })
    return { error }
  },

  completeDelivery: async (deliveryId, pod) => {
    const { data, error } = await supabase.rpc('sd_complete_delivery', {
      p_delivery_id:       deliveryId,
      p_recipient_name:    pod.recipient_name,
      p_recipient_contact: pod.recipient_contact || null,
      p_signature_url:     pod.signature_url || null,
      p_photo_url:         pod.photo_url || null,
      p_pod_notes:         pod.notes || null,
    })
    return { data, error }
  },

  cancelDelivery: async (deliveryId) => {
    const { error } = await supabase.rpc('sd_cancel_delivery', {
      p_delivery_id: deliveryId,
    })
    return { error }
  },

  // Eligible supplier-order items for a chosen order (for the create form)
  listEligibleItemsForOrder: async (orderId) => {
    const { data: sos, error: e1 } = await supabase
      .from('sd_supplier_orders')
      .select('id')
      .eq('order_id', orderId)
      .neq('status', 'cancelled')
    if (e1) return { data: null, error: e1 }
    if (!sos || sos.length === 0) return { data: [], error: null }
    const ids = sos.map((s) => s.id)
    const { data, error } = await supabase
      .from('sd_supplier_order_items')
      .select(`
        *,
        sd_supplier_orders:supplier_order_id ( id, supplier_order_number, supplier_name, status ),
        sd_order_items:order_item_id ( id, description, quantity_ordered, item_number )
      `)
      .in('supplier_order_id', ids)
    return { data, error }
  },

  // Transport providers
  listTransportProviders: async () => {
    const { data, error } = await supabase
      .from('sd_transport_providers')
      .select('*')
      .eq('is_active', true)
      .order('company_name')
    return { data, error }
  },

  createTransportProvider: async (payload) => {
    const { data, error } = await supabase
      .from('sd_transport_providers')
      .insert(payload)
      .select()
      .single()
    return { data, error }
  },
}
