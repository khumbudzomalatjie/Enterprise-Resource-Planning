import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { Search, ChevronRight, MapPin, Plus } from 'lucide-react'

export default function SiteList() {
  const { sites, fetchSites, loading } = useSiteStore()
  const { isDark } = useThemeStore()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  useEffect(() => { fetchSites({ search }) }, [search])

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/sites" className="text-slate-500 hover:text-emerald-600">Sites Dashboard</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="font-medium">Site List</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-600" /> Registered Sites
          </h1>
          <button onClick={() => navigate('/sites/new')} className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Add Site
          </button>
        </div>

        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by site name, code, or city..." 
            className="w-full pl-10 pr-4 py-3 neu-inset rounded-xl" 
          />
        </div>

        {loading ? (
          <div className="text-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto"></div></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sites.map(site => (
              <div key={site.id} onClick={() => navigate(`/sites/${site.id}`)} className="neu-raised rounded-2xl p-5 bg-white dark:bg-slate-800 cursor-pointer hover:scale-[1.02] transition-transform">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white truncate">{site.site_name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    site.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 
                    site.status === 'Inactive' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-700'
                  }`}>{site.status}</span>
                </div>
                <p className="text-sm text-slate-500 mb-1">Code: {site.site_code}</p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{site.clients?.company_name || 'No client linked'}</p>
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="w-4 h-4" /> {site.city || 'No city specified'}
                </div>
              </div>
            ))}
            {sites.length === 0 && <p className="text-slate-500 text-center col-span-3 py-8">No sites found. Register one to get started.</p>}
          </div>
        )}
      </main>
    </div>
  )
}
