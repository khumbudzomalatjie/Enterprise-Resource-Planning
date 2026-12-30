import { supabase } from '../../../lib/supabaseClient'

export const orderApi = {
  async listOrders(filters = {}) {
    let query = supabase
      .from('sd_orders')
      .select('*, sd_customers(id, company_name, email, phone), sd_quotations(id, quotation_number)')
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
      .select(`
        *,
        sd_customers(*),
        sd_quotations(id, quotation_number, issue_date, total_amount),
        sd_order_items(*, sd_products(id, name, sku, unit_of_measure))
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createOrderFromQuotation(quotationId, extras = {}) {
    const { data: q, error: qErr } = await supabase
      .from('sd_quotations')
      .select('*, sd_quotation_items(*)')
      .eq('id', quotationId)
      .single()

    if (qErr || !q) return { error: qErr || 'Quotation not found' }
    if (q.status !== 'accepted') {
      return { error: 'Only accepted quotations can be converted to orders' }
    }

    // Check no order already exists
    const { data: existing } = await supabase
      .from('sd_orders')
      .select('id')
      .eq('quotation_id', quotationId)
      .maybeSingle()
    if (existing) return { error: 'An order already exists for this quotation' }

    const orderHeader = {
      quotation_id: q.id,
      customer_id: q.customer_id,
      order_date: new Date().toISOString().split('T')[0],
      requested_delivery_date: extras.requested_delivery_date || null,
      delivery_address: extras.delivery_address || null,
      delivery_method: extras.delivery_method || null,
      special_instructions: extras.special_instructions || null,
      status: 'confirmed',
      subtotal: q.subtotal,
      discount_amount: q.discount_amount,
      delivery_charge: q.delivery_charge,
      other_charges: q.other_charges,
      vat_rate: q.vat_rate,
      vat_amount: q.vat_amount,
      total_amount: q.total_amount,
    }

    const { data: created, error: createErr } = await supabase
      .from('sd_orders')
      .insert([orderHeader])
      .select()
      .single()
    if (createErr) return { error: createErr }

    const items = (q.sd_quotation_items || []).map((it, i) => ({
      order_id: created.id,
      product_id: it.product_id,
      item_number: i + 1,
      description: it.description,
      quantity_ordered: it.quantity,
      unit_price: it.unit_price,
      discount_percent: it.discount_percent || 0,
      line_total: it.line_total,
    }))

    if (items.length > 0) {
      await supabase.from('sd_order_items').insert(items)
    }

    return { data: created, error: null }
  },

  async setOrderStatus(id, status, extra = {}) {
    const { data, error } = await supabase
      .from('sd_orders')
      .update({ status, ...extra })
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },
}
