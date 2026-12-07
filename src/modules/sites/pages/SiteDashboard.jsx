import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { MapPin, Plus, ArrowLeft, Building2, CheckCircle2, XCircle, Clock, ShieldAlert, Users } from 'lucide-react'

export default function SiteDashboard() {
  // ✅ FIX: Default to {} so stats.total never crashes
  const { stats = {}, fetchStats } = useSiteStore()
  const { isDark } = useThemeStore()
  const navigate = useNavigate()

  useEffect(() => { 
    if (fetchStats) fetchStats() 
  }, [])

  // ✅ FIX: Safe accessor
  const s = stats || {}

  const statCards = [
    { label: 'Total Sites', value: s.total || 0, icon: Building2, color: 'text-blue-600' },
    { label: 'Active', value: s.active || 0, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Inactive', value: s.inactive || 0, icon: XCircle, color: 'text-slate-600' },
    { label: 'Pending', value: s.pending || 0, icon: Clock, color: 'text-amber-600' },
    { label: 'Under Review', value: s.review || 0, icon: ShieldAlert, color: 'text-purple-600' },
    { label: 'Assigned Staff', value: s.staff || 0, icon: Users, color: 'text-teal-600' },
  ]

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <Link to="/dashboard" className="inline-flex items-center text-slate-600 hover:text-emerald-600 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Main Dashboard
        </Link>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <MapPin className="w-8 h-8 text-emerald-600" /> Sites Management
            </h1>
            <p className="text-slate-500 mt-1 ml-11">Manage client locations, assign staff, and track site operations.</p>
          </div>
          <button onClick={() => navigate('/sites/new')} className="neu-raised neu-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2">
            <Plus className="w-5 h-5" /> Register New Site
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <div key={i} className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800">
              <stat.icon className={`w-6 h-6 mb-2 ${stat.color}`} />
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800 text-center py-12">
          <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">View Registered Sites</h3>
          <p className="text-slate-500 text-sm mb-4">See all locations, track status, and access individual site profiles.</p>
          <button onClick={() => navigate('/sites/list')} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">
            Go to Site List
          </button>
        </div>
      </main>
    </div>
  )
}
