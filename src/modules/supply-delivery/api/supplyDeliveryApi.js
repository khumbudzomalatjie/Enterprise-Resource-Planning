import { supabase } from '../../../lib/supabaseClient'

export const supplyDeliveryApi = {
  async getDashboardStats() {
    const [
      { count: totalQuotations },
      { count: pendingQuotations },
      { count: activeOrders },
      { count: pendingDeliveries },
      { count: draftInvoices },
    ] = await Promise.all([
      supabase.from('sd_quotations').select('*', { count: 'exact', head: true }),
      supabase.from('sd_quotations').select('*', { count: 'exact', head: true })
        .in('status', ['sent', 'pending_approval']),
      supabase.from('sd_orders').select('*', { count: 'exact', head: true })
        .in('status', ['confirmed', 'sourcing', 'in_fulfilment', 'partially_delivered']),
      supabase.from('sd_deliveries').select('*', { count: 'exact', head: true })
        .in('status', ['scheduled', 'collection_pending', 'collected', 'in_transit']),
      supabase.from('sd_invoices').select('*', { count: 'exact', head: true })
        .eq('status', 'draft'),
    ])

    return {
      data: {
        totalQuotations: totalQuotations || 0,
        pendingQuotations: pendingQuotations || 0,
        activeOrders: activeOrders || 0,
        pendingDeliveries: pendingDeliveries || 0,
        draftInvoices: draftInvoices || 0,
      },
      error: null,
    }
  },

  async canInvoice(orderId) {
    const { data, error } = await supabase.rpc('sd_can_invoice', { p_order_id: orderId })
    return { canInvoice: !!data, error }
  },

  async listProcurementVendors() {
    const { data, error } = await supabase
      .from('sd_vendor_directory_view')
      .select('*')
      .order('company_name')
    return { data: data || [], error }
  },
}
