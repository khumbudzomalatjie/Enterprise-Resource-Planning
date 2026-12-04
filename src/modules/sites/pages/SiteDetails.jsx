import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { 
  MapPin, Edit, Building2, Users, Clock, Briefcase, 
  Package, ShieldCheck, AlertTriangle, DollarSign, 
  FileText, History, ChevronRight 
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const { selectedSite, fetchSite, loading } = useSiteStore()
  const { isDark } = useThemeStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => { 
    if (id) fetchSite(id) 
  }, [id])

  if (loading || !selectedSite) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: MapPin },
    { id: 'personnel', label: 'Site Personnel', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'jobs', label: 'Jobs & Tasks', icon: Briefcase },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'inspections', label: 'Inspections', icon: ShieldCheck },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
    { id: 'expenses', label: 'Expenses', icon: DollarSign },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'activity', label: 'Activity', icon: History },
  ]

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/sites" className="text-slate-500 hover:text-emerald-600">Sites</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="font-medium">{selectedSite.site_name}</span>
        </div>

        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{selectedSite.site_name}</h1>
            <p className="text-slate-500 font-mono text-sm">{selectedSite.site_code} • {selectedSite.category}</p>
          </div>
          <div className="flex gap-3">
            <span className={`px-4 py-2 rounded-xl text-sm font-bold ${
              selectedSite.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>{selectedSite.status}</span>
            <button onClick={() => navigate(`/sites/edit/${id}`)} className="neu-raised neu-btn px-4 py-2 rounded-xl bg-slate-200 text-slate-700 hover:bg-slate-300 flex items-center gap-2 font-semibold">
              <Edit className="w-4 h-4" /> Edit Site
            </button>
          </div>
        </div>

        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}>
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-600" /> Client & Location</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Company:</span> {selectedSite.client_name || selectedSite.clients?.company_name || 'N/A'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Address:</span> {selectedSite.address_line1}, {selectedSite.city}, {selectedSite.province}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">GPS:</span> {selectedSite.latitude ? `${selectedSite.latitude}, ${selectedSite.longitude}` : 'Not set'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Operating Hours:</span> {selectedSite.operating_hours || '-'}</p>
            </div>
            
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Site Contacts & Staff</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Contact Person:</span> {selectedSite.contact_person || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Phone:</span> {selectedSite.contact_number || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Contract Ref:</span> {selectedSite.contract_reference || '-'}</p>
              
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-500 mb-1">Assigned Cleaners:</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg">
                  {selectedSite.assigned_cleaners || 'No cleaners listed yet.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <h3 className="font-bold text-lg mb-4">Activity Timeline</h3>
            <div className="space-y-4">
              {selectedSite.activity_logs?.map(log => (
                <div key={log.id} className="flex gap-4 border-l-2 border-emerald-500 pl-4 py-1">
                  <div className="text-xs text-slate-500 w-32 flex-shrink-0">{new Date(log.created_at).toLocaleString('en-ZA')}</div>
                  <div>
                    <p className="font-semibold text-sm text-slate-800 dark:text-white">{log.action_type}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{log.description}</p>
                    <p className="text-xs text-slate-400 mt-1">By: {log.performed_by_name || 'System'}</p>
                  </div>
                </div>
              ))}
              {(!selectedSite.activity_logs || selectedSite.activity_logs.length === 0) && <p className="text-slate-500 text-sm">No activity recorded yet.</p>}
            </div>
          </div>
        )}

        {/* Placeholders for Phase 3 */}
        {['personnel', 'attendance', 'jobs', 'inventory', 'inspections', 'incidents', 'expenses', 'documents'].includes(activeTab) && (
          <div className="neu-raised rounded-3xl p-12 bg-white dark:bg-slate-800 text-center">
            <p className="text-slate-500 font-medium">The <strong className="capitalize">{activeTab}</strong> tab is ready to be connected to its respective ERP module.</p>
            <p className="text-slate-400 text-sm mt-2">Phase 3 will integrate this with the {activeTab === 'personnel' ? 'HR' : activeTab} system.</p>
          </div>
        )}

      </main>
    </div>
  )
}
