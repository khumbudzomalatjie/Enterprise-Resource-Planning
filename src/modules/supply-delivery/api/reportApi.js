import { supabase } from '../../../lib/supabaseClient'

export const reportApi = {
  getAging: async () => {
    const { data, error } = await supabase.rpc('sd_report_aging')
    return { data, error }
  },

  getProfitability: async (from, to) => {
    const { data, error } = await supabase.rpc('sd_report_profitability', {
      p_from: from || null,
      p_to:   to   || null,
    })
    return { data, error }
  },

  getSupplierSpend: async (from, to) => {
    const { data, error } = await supabase.rpc('sd_report_supplier_spend', {
      p_from: from || null,
      p_to:   to   || null,
    })
    return { data, error }
  },

  getDeliveryPerformance: async (from, to) => {
    const { data, error } = await supabase.rpc('sd_report_delivery_performance', {
      p_from: from || null,
      p_to:   to   || null,
    })
    return { data, error }
  },

  getAuditLog: async (filters = {}) => {
    const { data, error } = await supabase.rpc('sd_audit_log', {
      p_limit:       filters.limit       ?? 200,
      p_severity:    filters.severity    ?? null,
      p_entity_type: filters.entityType  ?? null,
      p_search:      filters.search      ?? null,
    })
    return { data, error }
  },
}
