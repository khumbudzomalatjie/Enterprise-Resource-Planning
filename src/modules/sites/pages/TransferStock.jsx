import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import toast from 'react-hot-toast'
import { Truck, ArrowLeft, Save, Search, Package, ArrowRight } from 'lucide-react'

export default function TransferStock() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { selectedSite, fetchSite, initiateTransfer } = useSiteStore()
  const { isDark } = useThemeStore()

  const [sites, setSites] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Search State for Item Code
  const [itemSearch, setItemSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const dropdownRef = useRef(null)

  const [form, setForm] = useState({
    item_id: '',
    from_site_id: id, // ✅ Defaults to the site you clicked from
    to_site_id: '',
    quantity: 1,
    notes: ''
  })

  useEffect(() => {
    if (id) {
      fetchSite(id)
      loadDropdowns()
    }
    
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [id])

  const loadDropdowns = async () => {
    setLoading(true)
    try {
      // ✅ Fetch ALL sites (so user can change From Site if needed)
      const { data: siteData } = await supabase.from('sites').select('id, site_name, site_code').order('site_name')
      setSites(siteData || [])

      // Fetch inventory items (including item_code)
      const { data: invData } = await supabase
        .from('inventory_items')
        .select('id, name, category, unit, item_code')
        .order('name')
      
      setInventory(invData || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to load dropdown data')
    } finally {
      setLoading(false)
    }
  }

  // Filter inventory based on typed code or name
  const filteredInventory = inventory.filter(item => {
    if (!itemSearch) return false
    const search = itemSearch.toLowerCase()
    const code = (item.item_code || '').toLowerCase()
    const name = (item.name || '').toLowerCase()
    return code.includes(search) || name.includes(search)
  }).slice(0, 10)

  const handleSelectItem = (item) => {
    setSelectedItem(item)
    setForm({ ...form, item_id: item.id })
    setItemSearch(item.item_code || item.name)
    setShowDropdown(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.item_id) { toast.error('Please select a valid item by code or name'); return }
    if (!form.from_site_id) { toast.error('Please select a source site'); return }
    if (!form.to_site_id) { toast.error('Please select a destination site'); return }
    if (form.from_site_id === form.to_site_id) { toast.error('Source and destination sites cannot be the same'); return }
    if (!form.quantity || Number(form.quantity) <= 0) { toast.error('Quantity must be greater than 0'); return }

    setSaving(true)
    const result = await initiateTransfer({ 
      ...form, 
      quantity: Number(form.quantity)
    })
    
    setSaving(false)

    if (result.success) {
      toast.success('Transfer initiated successfully!')
      navigate(`/sites/${id}`)
    } else {
      const errorMsg = result.error?.message || 'Unknown error'
      alert('Failed to initiate transfer:\n\n' + errorMsg)
    }
  }

  if (loading || !selectedSite) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 pt-8 pb-16">
        
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to={`/sites/${id}`} className="text-slate-500 hover:text-emerald-600">{selectedSite.site_name}</Link>
          <span className="text-slate-400">/</span>
          <span className="font-medium">Transfer Stock</span>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Truck className="w-8 h-8 text-blue-600" /> Transfer Stock
            </h1>
            <p className="text-slate-500 mt-2">Send inventory between sites.</p>
          </div>
          <button onClick={() => navigate(`/sites/${id}`)} className="px-4 py-2 text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800 space-y-6">
          
          {/* ✅ FROM & TO SITES - BOTH EDITABLE */}
          <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-700/30 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex-1 w-full">
              <label className="text-xs font-bold text-slate-500 mb-1 block uppercase">From Site (Source) *</label>
              <select 
                value={form.from_site_id} 
                onChange={e => {
                  const newFrom = e.target.value
                  setForm({
                    ...form, 
                    from_site_id: newFrom, 
                    to_site_id: form.to_site_id === newFrom ? '' : form.to_site_id // Clear 'To' if it matches the new 'From'
                  })
                }} 
                className="w-full p-3 neu-inset rounded-xl"
                required
              >
                <option value="">-- Select Source --</option>
                {sites.map(site => (
                  <option key={site.id} value={site.id}>{site.site_name} ({site.site_code})</option>
                ))}
              </select>
            </div>
            
            <div className="px-2 pt-4 md:pt-0">
              <ArrowRight className="w-6 h-6 text-emerald-500" />
            </div>
            
            <div className="flex-1 w-full">
              <label className="text-xs font-bold text-slate-500 mb-1 block uppercase">To Site (Destination) *</label>
              <select 
                value={form.to_site_id} 
                onChange={e => setForm({...form, to_site_id: e.target.value})} 
                className="w-full p-3 neu-inset rounded-xl"
                required
              >
                <option value="">-- Select Destination --</option>
                {/* ✅ Prevent transferring to the same site */}
                {sites.filter(s => s.id !== form.from_site_id).map(site => (
                  <option key={site.id} value={site.id}>{site.site_name} ({site.site_code})</option>
                ))}
              </select>
            </div>
          </div>

          {/* ✅ ITEM SEARCH BY CODE */}
          <div className="relative" ref={dropdownRef}>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Paste / Type Item Code *</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text"
                value={itemSearch}
                onChange={(e) => {
                  setItemSearch(e.target.value)
                  setShowDropdown(true)
                  if (e.target.value === '') {
                    setSelectedItem(null)
                    setForm({ ...form, item_id: '' })
                  }
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="e.g. ITEM-001 or Cleaning Liquid"
                className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl font-mono"
                required
              />
            </div>

            {/* Dropdown Results */}
            {showDropdown && itemSearch.length > 0 && (
              <div className="absolute z-10 w-full mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
                {filteredInventory.length > 0 ? (
                  filteredInventory.map(item => (
                    <div 
                      key={item.id} 
                      onClick={() => handleSelectItem(item)}
                      className="p-3 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer border-b last:border-b-0 dark:border-slate-700 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-bold text-sm text-slate-800 dark:text-white">
                          {item.item_code ? `[${item.item_code}]` : ''} {item.name}
                        </p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                      </div>
                      <span className="text-xs text-emerald-600 font-bold">Select →</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-sm text-slate-500">No items match that code.</div>
                )}
              </div>
            )}

            {/* Selected Item Preview */}
            {selectedItem && (
              <div className="mt-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-3">
                <Package className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                    {selectedItem.name} {selectedItem.item_code ? `(${selectedItem.item_code})` : ''}
                  </p>
                  <p className="text-xs text-emerald-600">Ready for transfer.</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Quantity *</label>
            <input 
              type="number" 
              min="1" 
              value={form.quantity} 
              onChange={e => setForm({...form, quantity: e.target.value})} 
              className="w-full p-3 neu-inset rounded-xl"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Notes</label>
            <textarea 
              value={form.notes} 
              onChange={e => setForm({...form, notes: e.target.value})} 
              placeholder="Optional notes for the receiving site..." 
              rows={3}
              className="w-full p-3 neu-inset rounded-xl resize-none" 
            />
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit" 
              disabled={saving || !selectedItem}
              className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-5 h-5" /> {saving ? 'Processing...' : 'Initiate Transfer'}
            </button>
          </div>
        </form>

      </main>
    </div>
  )
}
