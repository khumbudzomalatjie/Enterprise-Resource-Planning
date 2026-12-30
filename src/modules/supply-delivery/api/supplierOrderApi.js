import { supabase } from '../../../lib/supabaseClient';

export const supplierOrderApi = {
  async listSupplierOrders({ status, orderId } = {}) {
    let q = supabase
      .from('sd_supplier_orders')
      .select(`
        *,
        sd_orders:order_id ( id, order_number, customer_id, status, total_amount ),
        sd_supplier_order_items ( id )
      `)
      .order('created_at', { ascending: false });
    if (status)  q = q.eq('status', status);
    if (orderId) q = q.eq('order_id', orderId);
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  },

  async getSupplierOrder(id) {
    const { data, error } = await supabase
      .from('sd_supplier_orders')
      .select(`
        *,
        sd_orders:order_id ( *, sd_order_items(*) ),
        sd_supplier_order_items ( *, sd_order_items:order_item_id(*) )
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async createFromQuote(quoteId) {
    const { data, error } = await supabase.rpc('sd_create_supplier_order_from_quote', {
      p_quote_id: quoteId,
    });
    if (error) throw error;
    return data;
  },

  async advanceStatus(supplierOrderId, newStatus) {
    const { error } = await supabase.rpc('sd_advance_supplier_order_status', {
      p_supplier_order_id: supplierOrderId,
      p_new_status:        newStatus,
    });
    if (error) throw error;
  },
};
