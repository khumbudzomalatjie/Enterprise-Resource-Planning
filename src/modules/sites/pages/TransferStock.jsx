import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import toast from 'react-hot-toast'
import { Truck, ArrowLeft, Save } from 'lucide-react'

export default function TransferStock() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { selectedSite, fetchSite, initiateTransfer } = useSiteStore()
  const { isDark } = useThemeStore()

  const [sites, setSites] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    item_id: '',
    to_site_id: '',
    quantity: 1,
    notes: ''
  })

  useEffect(() => {
    if (id) {
      fetchSite(id)
      loadDropdowns()
    }
  }, [id])

  const loadDropdowns = async () => {
    setLoading(true)
    try {
      const { data: siteData } = await supabase.from('sites').select('id, site_name, site_code').neq('id', id).order('site_name')
      setSites(siteData || [])

      const { data: invData } = await supabase.from('inventory_items').select('id, name, category, unit').order('name')
      setInventory(invData || [])
    } catch (err) {
      console.error(err)
      toast.error('Failed to load dropdown data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // ✅ Strict Validation
    if (!form.item_id) { toast.error('Please select an item'); return }
    if (!form.to_site_id) { toast.error('Please select a destination site'); return }
    if (!form.quantity || Number(form.quantity) <= 0) { toast.error('Quantity must be greater than 0'); return }

    setSaving(true)
    const result = await initiateTransfer({ 
      ...form, 
      from_site_id: id,
      quantity: Number(form.quantity)
    })
    
    setSaving(false)

    if (result.success) {
      toast.success('Transfer initiated successfully!')
      navigate(`/sites/${id}`)
    } else {
      // ✅ Show the EXACT error
      const errorMsg = result.error?.message || result.error?.details || 'Unknown database error'
      alert('Failed to initiate transfer:\n\n' + errorMsg)
      console.error('Transfer failed:', result.error)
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
            <p className="text-slate-500 mt-2">Send inventory from <strong>{selectedSite.site_name}</strong> to another site.</p>
          </div>
          <button onClick={() => navigate(`/sites/${id}`)} className="px-4 py-2 text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800 space-y-6">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Select Item *</label>
            <select 
              value={form.item_id} 
              onChange={e => setForm({...form, item_id: e.target.value})} 
              className="w-full p-3 neu-inset rounded-xl"
              required
            >
              <option value="">-- Select Item to Transfer --</option>
              {inventory.map(item => (
                <option key={item.id} value={item.id}>{item.name} ({item.category})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Destination Site *</label>
            <select 
              value={form.to_site_id} 
              onChange={e => setForm({...form, to_site_id: e.target.value})} 
              className="w-full p-3 neu-inset rounded-xl"
              required
            >
              <option value="">-- Select Destination Site --</option>
              {sites.map(site => (
                <option key={site.id} value={site.id}>{site.site_name} ({site.site_code})</option>
              ))}
            </select>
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
              disabled={saving}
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
