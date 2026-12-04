import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import useCRMStore from '../../crm/store/crmStore'
import toast from 'react-hot-toast'
import { Save, ChevronRight, MapPin } from 'lucide-react'

export default function CreateSite() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { createSite, updateSite, fetchSite } = useSiteStore()
  const { clients } = useCRMStore()
  const { isDark } = useThemeStore()
  const navigate = useNavigate()

  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    site_name: '', 
    client_id: '', 
    client_name: '', // ✅ NEW: Manual Company Name
    category: 'Commercial',
    address_line1: '', city: '', province: '', latitude: '', longitude: '',
    contact_person: '', contact_number: '', contact_email: '',
    contract_reference: '', contract_start_date: '', contract_end_date: '',
    service_type: '', operating_hours: '', 
    assigned_cleaners: '', // ✅ NEW: Cleaner Names
    status: 'Pending Activation', notes: ''
  })

  useEffect(() => {
    if (isEdit) {
      setLoading(true)
      fetchSite(id).then(data => {
        if (data) {
          const cleanData = {}
          Object.keys(form).forEach(k => { cleanData[k] = data[k] || '' })
          setForm(cleanData)
        }
      }).finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // ✅ If they select from CRM, auto-fill the manual input
  const handleClientSelect = (e) => {
    const selectedId = e.target.value
    const selectedClient = clients.find(c => c.id === selectedId)
    setForm({ 
      ...form, 
      client_id: selectedId,
      client_name: selectedClient ? selectedClient.company_name : form.client_name
    })
  }

  const handleSave = async () => {
    if (!form.site_name) { toast.error('Site Name is required'); return }
    if (!form.client_name) { toast.error('Company Name is required'); return }
    
    setSaving(true)
    const result = isEdit ? await updateSite(id, form) : await createSite(form)
    setSaving(false)

    if (result.success) navigate(`/sites/${isEdit ? id : result.data.id}`)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/sites" className="text-slate-500 hover:text-emerald-600">Sites</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="font-medium">{isEdit ? 'Edit Site' : 'Register Site'}</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <MapPin className="w-8 h-8 text-emerald-600" /> {isEdit ? 'Edit Site' : 'Register New Site'}
          </h1>
          <button onClick={handleSave} disabled={saving} className="neu-raised neu-btn px-6 py-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2">
            <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Site'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="neu-raised rounded-3xl p-6 space-y-4 bg-white dark:bg-slate-800">
            <h2 className="font-semibold text-lg border-b pb-2">Basic Information</h2>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Site Name *</label>
              <input name="site_name" value={form.site_name} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. Head Office - Building A" />
            </div>
            
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Company / Client Name *</label>
              <input name="client_name" value={form.client_name} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl mb-2" placeholder="Type company name manually..." />
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Or select from CRM:</span>
                <select value={form.client_id} onChange={handleClientSelect} className="flex-1 p-2 text-sm neu-inset rounded-lg">
                  <option value="">-- Select Existing Client --</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl">
                  {['Commercial', 'Residential', 'Industrial', 'Retail', 'Events', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Status</label>
                <select name="status" value={form.status} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl">
                  {['Pending Activation', 'Under Review', 'Active', 'Inactive'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Service Type</label>
              <input name="service_type" value={form.service_type} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. Daily Office Cleaning" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* ✅ REMOVED cleaners_required, ADDED assigned_cleaners */}
              <div className="col-span-2">
                <label className="text-xs text-slate-500 mb-1 block">Assigned Cleaners (Names)</label>
                <input name="assigned_cleaners" value={form.assigned_cleaners} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. John Doe, Jane Smith, Peter Pan" />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-slate-500 mb-1 block">Operating Hours</label>
                <input name="operating_hours" value={form.operating_hours} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="e.g. 08:00 - 17:00" />
              </div>
            </div>
          </div>

          <div className="neu-raised rounded-3xl p-6 space-y-4 bg-white dark:bg-slate-800">
            <h2 className="font-semibold text-lg border-b pb-2">Location & Contact</h2>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Physical Address</label>
              <input name="address_line1" value={form.address_line1} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl mb-2" placeholder="Street address" />
              <div className="grid grid-cols-2 gap-2">
                <input name="city" value={form.city} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="City" />
                <input name="province" value={form.province} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="Province" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs text-slate-500 mb-1 block">GPS Latitude</label><input name="latitude" value={form.latitude} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="-26.2041" /></div>
              <div><label className="text-xs text-slate-500 mb-1 block">GPS Longitude</label><input name="longitude" value={form.longitude} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" placeholder="28.0473" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div><label className="text-xs text-slate-500 mb-1 block">Contact Person</label><input name="contact_person" value={form.contact_person} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" /></div>
              <div><label className="text-xs text-slate-500 mb-1 block">Contact Number</label><input name="contact_number" value={form.contact_number} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" /></div>
            </div>
            <div><label className="text-xs text-slate-500 mb-1 block">Contact Email</label><input name="contact_email" value={form.contact_email} onChange={handleChange} className="w-full p-3 neu-inset rounded-xl" /></div>
          </div>
        </div>
      </main>
    </div>
  )
}
