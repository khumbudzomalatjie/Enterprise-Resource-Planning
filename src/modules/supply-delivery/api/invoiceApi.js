import { supabase } from '../../../lib/supabaseClient'

export const invoiceApi = {
  listInvoices: async (filters = {}) => {
    let q = supabase
      .from('sd_invoices')
      .select(`
        *,
        sd_customers:customer_id ( id, company_name, email, phone ),
        sd_orders:order_id ( id, order_number )
      `)
      .order('created_at', { ascending: false })
    if (filters.status)     q = q.eq('status', filters.status)
    if (filters.customerId) q = q.eq('customer_id', filters.customerId)
    const { data, error } = await q
    return { data, error }
  },

  getInvoice: async (id) => {
    const { data, error } = await supabase
      .from('sd_invoices')
      .select(`
        *,
        sd_customers:customer_id ( * ),
        sd_orders:order_id ( id, order_number, delivery_address, status ),
        sd_invoice_items ( * ),
        sd_payments ( * )
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  checkEligibility: async (orderId) => {
    const { data, error } = await supabase.rpc('sd_can_invoice', {
      p_order_id: orderId,
    })
    return { data, error }
  },

  generateInvoice: async (orderId, dueDays = 30) => {
    const { data, error } = await supabase.rpc('sd_generate_invoice', {
      p_order_id: orderId,
      p_due_days: dueDays,
    })
    return { data, error }
  },

  issueInvoice: async (invoiceId) => {
    const { error } = await supabase.rpc('sd_issue_invoice', {
      p_invoice_id: invoiceId,
    })
    return { error }
  },

  recordPayment: async (invoiceId, payload) => {
    const { data, error } = await supabase.rpc('sd_record_payment', {
      p_invoice_id:   invoiceId,
      p_amount:       payload.amount,
      p_method:       payload.method || null,
      p_reference:    payload.reference || null,
      p_payment_date: payload.payment_date || null,
      p_notes:        payload.notes || null,
    })
    return { data, error }
  },

  deletePayment: async (paymentId) => {
    const { error } = await supabase.rpc('sd_delete_payment', {
      p_payment_id: paymentId,
    })
    return { error }
  },

  cancelInvoice: async (invoiceId, reason) => {
    const { error } = await supabase.rpc('sd_cancel_invoice', {
      p_invoice_id: invoiceId,
      p_reason:     reason || null,
    })
    return { error }
  },

  closeOrder: async (orderId, reason) => {
    const { error } = await supabase.rpc('sd_close_order', {
      p_order_id: orderId,
      p_reason:   reason || null,
    })
    return { error }
  },
}
