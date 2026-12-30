import { supabase } from '../../../lib/supabaseClient'

export const productApi = {
  // ── PRODUCTS ──────────────────────────────────────────────
  async listProducts(filters = {}) {
    let query = supabase
      .from('sd_products')
      .select('*, sd_product_categories(id, name)')
      .order('name')

    if (filters.categoryId) query = query.eq('category_id', filters.categoryId)
    if (filters.active === 'active') query = query.eq('is_active', true)
    if (filters.active === 'inactive') query = query.eq('is_active', false)
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`)
    }

    const { data, error } = await query
    return { data: data || [], error }
  },

  async getProduct(id) {
    const { data, error } = await supabase
      .from('sd_products')
      .select('*, sd_product_categories(id, name)')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createProduct(payload) {
    const { data, error } = await supabase
      .from('sd_products')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async updateProduct(id, updates) {
    const { data, error } = await supabase
      .from('sd_products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async deleteProduct(id) {
    const { error } = await supabase.from('sd_products').delete().eq('id', id)
    return { error }
  },

  // ── CATEGORIES ────────────────────────────────────────────
  async listCategories() {
    const { data, error } = await supabase
      .from('sd_product_categories')
      .select('*')
      .order('name')
    return { data: data || [], error }
  },

  async createCategory(payload) {
    const { data, error } = await supabase
      .from('sd_product_categories')
      .insert([payload])
      .select()
      .single()
    return { data, error }
  },

  async updateCategory(id, updates) {
    const { data, error } = await supabase
      .from('sd_product_categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    return { data, error }
  },

  async deleteCategory(id) {
    const { error } = await supabase.from('sd_product_categories').delete().eq('id', id)
    return { error }
  },

  // ── PRICE HISTORY ─────────────────────────────────────────
  async listPriceHistory(productId = null) {
    let query = supabase
      .from('sd_product_price_history')
      .select('*, sd_products(id, name, sku)')
      .order('changed_at', { ascending: false })
      .limit(200)

    if (productId) query = query.eq('product_id', productId)

    const { data, error } = await query
    return { data: data || [], error }
  },
}
