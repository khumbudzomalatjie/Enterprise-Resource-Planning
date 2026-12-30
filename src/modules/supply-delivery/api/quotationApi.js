import { supabase } from '../../../lib/supabaseClient'

export const quotationApi = {
  async listQuotations(filters = {}) {
    let query = supabase
      .from('sd_quotations')
      .select('*, sd_customers(id, company_name, email, phone), sd_orders(id, order_number)')
      .order('created_at', { ascending: false })

    if (filters.status) query = query.eq('status', filters.status)
    if (filters.search) {
      query = query.or(
        `quotation_number.ilike.%${filters.search}%`
      )
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getQuotation(id) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .select(`
        *,
        sd_customers(*),
        sd_quotation_items(*, sd_products(id, name, sku, unit_of_measure, selling_price)),
        sd_orders(id, order_number, status)
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createQuotation(payload) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async updateQuotation(id, updates) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async deleteQuotation(id) {
    const { error } = await supabase.from('sd_quotations').delete().eq('id', id)
    return { error }
  },

  // Replace all items on a draft quotation
  async saveQuotationItems(quotationId, items) {
    const { error: delErr } = await supabase
      .from('sd_quotation_items')
      .delete()
      .eq('quotation_id', quotationId)
    if (delErr) return { error: delErr }

    if (items.length === 0) return { data: [], error: null }

    const rows = items.map((it, i) => ({
      quotation_id: quotationId,
      product_id: it.product_id || null,
      item_number: i + 1,
      description: it.description,
      quantity: it.quantity,
      unit_price: it.unit_price,
      discount_percent: it.discount_percent || 0,
      line_total: it.line_total,
      price_overridden: !!it.price_overridden,
      override_reason: it.price_overridden ? (it.override_reason || null) : null,
    }))

    const { data, error } = await supabase
      .from('sd_quotation_items')
      .insert(rows)
      .select()
    return { data: data || [], error }
  },

  async setQuotationStatus(id, status, extra = {}) {
    const { data, error } = await supabase
      .from('sd_quotations')
      .update({ status, ...extra })
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  // Clone to a new draft — preserves original as historical
  async cloneQuotation(id) {
    const { data: src, error } = await quotationApi.getQuotation(id)
    if (error) return { error }
    if (!src) return { error: 'Quotation not found' }

    const newHeader = {
      customer_id: src.customer_id,
      issue_date: new Date().toISOString().split('T')[0],
      validity_date: null,
      status: 'draft',
      subtotal: src.subtotal,
      discount_amount: src.discount_amount,
      delivery_charge: src.delivery_charge,
      other_charges: src.other_charges,
      vat_rate: src.vat_rate,
      vat_amount: src.vat_amount,
      total_amount: src.total_amount,
      notes: src.notes,
      terms: src.terms,
    }

    const { data: created, error: createErr } = await supabase
      .from('sd_quotations')
      .insert([newHeader])
      .select()
      .single()
    if (createErr) return { error: createErr }

    const items = (src.sd_quotation_items || []).map((it, i) => ({
      quotation_id: created.id,
      product_id: it.product_id,
      item_number: i + 1,
      description: it.description,
      quantity: it.quantity,
      unit_price: it.unit_price,
      discount_percent: it.discount_percent || 0,
      line_total: it.line_total,
      price_overridden: !!it.price_overridden,
      override_reason: it.override_reason || null,
    }))

    if (items.length > 0) {
      await supabase.from('sd_quotation_items').insert(items)
    }

    return { data: created, error: null }
  },
}
