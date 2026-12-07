import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import toast from 'react-hot-toast'
import { 
  MapPin, Edit, Building2, Users, Clock, Briefcase, 
  Package, ShieldCheck, AlertTriangle, DollarSign, 
  FileText, History, ChevronRight, Plus, Trash2, UserPlus
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    selectedSite, fetchSite, loading,
    personnel, fetchPersonnel, assignEmployee, removeEmployee,
    attendance, fetchAttendance
  } = useSiteStore()
  const { isDark } = useThemeStore()
  
  const [activeTab, setActiveTab] = useState('overview')
  
  // Personnel Modal State
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [availableEmployees, setAvailableEmployees] = useState([])
  const [selectedEmpId, setSelectedEmpId] = useState('')
  const [selectedRole, setSelectedRole] = useState('Cleaner')

  useEffect(() => { 
    if (id) {
      fetchSite(id) 
      fetchPersonnel(id)
      fetchAttendance(id)
      loadAvailableEmployees()
    }
  }, [id])

  const loadAvailableEmployees = async () => {
    const { data } = await supabase.from('employees').select('*').eq('employment_status', 'active').order('first_name')
    setAvailableEmployees(data || [])
  }

  const handleAssign = async () => {
    if (!selectedEmpId) { toast.error('Select an employee'); return }
    const res = await assignEmployee(id, selectedEmpId, selectedRole)
    if (res.success) {
      setShowAssignModal(false)
      setSelectedEmpId('')
      setSelectedRole('Cleaner')
    }
  }

  const handleRemove = async (assignmentId) => {
    if (window.confirm('Remove this employee from the site?')) {
      await removeEmployee(assignmentId, id)
    }
  }

  if (loading || !selectedSite) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>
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

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-600" /> Client & Location</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Company:</span> {selectedSite.client_name || selectedSite.clients?.company_name || 'N/A'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Address:</span> {selectedSite.address_line1}, {selectedSite.city}, {selectedSite.province}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">GPS:</span> {selectedSite.latitude ? `${selectedSite.latitude}, ${selectedSite.longitude}` : 'Not set'}</p>
            </div>
            
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Contact & Hours</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Contact Person:</span> {selectedSite.contact_person || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Phone:</span> {selectedSite.contact_number || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Operating Hours:</span> {selectedSite.operating_hours || '-'}</p>
            </div>
          </div>
        )}

        {/* ✅ NEW: PERSONNEL TAB */}
        {activeTab === 'personnel' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Site Personnel</h3>
              <button onClick={() => setShowAssignModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                <UserPlus className="w-4 h-4" /> Assign Employee
              </button>
            </div>

            {personnel.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">No employees assigned to this site yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                    <th className="p-3 rounded-tl-lg">Employee Name</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Assigned Date</th>
                    <th className="p-3 text-center rounded-tr-lg">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {personnel.map(p => (
                    <tr key={p.id} className="border-b dark:border-slate-700">
                      <td className="p-3 font-medium">{p.employees?.first_name} {p.employees?.last_name}</td>
                      <td className="p-3 text-slate-500">{p.employees?.employee_code}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          p.role === 'Supervisor' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                        }`}>{p.role}</span>
                      </td>
                      <td className="p-3 text-slate-500">{new Date(p.assigned_date).toLocaleDateString('en-ZA')}</td>
                      <td className="p-3 text-center">
                        <button onClick={() => handleRemove(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="Remove"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ✅ NEW: ATTENDANCE TAB */}
        {activeTab === 'attendance' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><Clock className="w-5 h-5 text-emerald-600" /> Site Attendance History</h3>
            </div>

            {attendance.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">No attendance records found for assigned staff.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                    <th className="p-3 rounded-tl-lg">Date</th>
                    <th className="p-3">Employee</th>
                    <th className="p-3">Clock In</th>
                    <th className="p-3">Clock Out</th>
                    <th className="p-3">Hours</th>
                    <th className="p-3 rounded-tr-lg">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map(a => (
                    <tr key={a.id} className="border-b dark:border-slate-700">
                      <td className="p-3">{new Date(a.attendance_date).toLocaleDateString('en-ZA')}</td>
                      <td className="p-3 font-medium">{a.employees?.first_name} {a.employees?.last_name}</td>
                      <td className="p-3">{a.clock_in_time ? new Date(a.clock_in_time).toLocaleTimeString('en-ZA') : '-'}</td>
                      <td className="p-3">{a.clock_out_time ? new Date(a.clock_out_time).toLocaleTimeString('en-ZA') : '-'}</td>
                      <td className="p-3 font-bold">{a.total_hours ? a.total_hours.toFixed(1) : '-'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          a.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>{a.status || 'N/A'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Placeholders for Phase 4, 5, 6, 7 */}
        {['jobs', 'inventory', 'inspections', 'incidents', 'expenses', 'documents', 'activity'].includes(activeTab) && (
          <div className="neu-raised rounded-3xl p-12 bg-white dark:bg-slate-800 text-center">
            <p className="text-slate-500 font-medium">The <strong className="capitalize">{activeTab}</strong> tab is ready to be connected to its respective ERP module.</p>
          </div>
        )}

      </main>

      {/* ASSIGN EMPLOYEE MODAL */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAssignModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><UserPlus className="w-5 h-5 text-emerald-600" /> Assign Employee</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Select Employee (From HR)</label>
                <select value={selectedEmpId} onChange={e => setSelectedEmpId(e.target.value)} className="w-full p-3 border rounded-xl">
                  <option value="">-- Select Active Employee --</option>
                  {availableEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.employee_code})</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Assign Role at Site</label>
                <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)} className="w-full p-3 border rounded-xl">
                  <option value="Cleaner">Cleaner</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowAssignModal(false)} className="px-5 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100">Cancel</button>
              <button onClick={handleAssign} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">Assign Staff</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
