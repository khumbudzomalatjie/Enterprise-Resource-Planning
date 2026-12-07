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
  FileText, History, ChevronRight, Plus, Trash2, UserPlus,
  Calendar, CheckCircle2, TrendingUp, Eye
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    selectedSite, fetchSite, loading,
    personnel, fetchPersonnel, assignEmployee, removeEmployee,
    attendance, fetchAttendance,
    jobs, jobStats, fetchJobs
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
      if (fetchPersonnel) fetchPersonnel(id)
      if (fetchAttendance) fetchAttendance(id)
      if (fetchJobs) fetchJobs(id)
      loadAvailableEmployees()
    }
  }, [id])

  const loadAvailableEmployees = async () => {
    try {
      const { data } = await supabase.from('employees').select('*').eq('employment_status', 'active').order('first_name')
      setAvailableEmployees(data || [])
    } catch (e) { console.warn('Failed to load employees list') }
  }

  const handleAssign = async () => {
    if (!selectedEmpId) { toast.error('Select an employee'); return }
    const res = await assignEmployee(id, selectedEmpId, selectedRole)
    if (res.success) { setShowAssignModal(false); setSelectedEmpId(''); setSelectedRole('Cleaner') }
  }

  const handleRemove = async (assignmentId) => {
    if (window.confirm('Remove this employee from the site?')) await removeEmployee(assignmentId, id)
  }

  const handleCreateJob = () => {
    navigate(`/operations/jobs/new?site_id=${id}`)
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

  const safePersonnel = personnel || []
  const safeAttendance = attendance || []
  const safeJobs = jobs || []
  const s = jobStats || {}

  const getStatusColor = (status) => {
    const colors = {
      'completed': 'bg-emerald-100 text-emerald-700',
      'in_progress': 'bg-amber-100 text-amber-700',
      'scheduled': 'bg-blue-100 text-blue-700',
      'pending': 'bg-slate-100 text-slate-700',
      'draft': 'bg-slate-100 text-slate-700',
      'cancelled': 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-slate-100 text-slate-700'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      'urgent': 'text-red-600 font-bold',
      'high': 'text-orange-600 font-semibold',
      'medium': 'text-blue-600',
      'low': 'text-slate-600',
    }
    return colors[priority] || 'text-slate-600'
  }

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

        {/* OVERVIEW */}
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
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Contact & Contract</h3>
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

        {/* PERSONNEL */}
        {activeTab === 'personnel' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Site Personnel</h3>
              <button onClick={() => setShowAssignModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                <UserPlus className="w-4 h-4" /> Assign Employee
              </button>
            </div>
            {safePersonnel.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">No employees assigned to this site yet.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                    <th className="p-3">Employee Name</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Assigned Date</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {safePersonnel.map(p => (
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
                        <button onClick={() => handleRemove(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <h3 className="font-bold text-lg mb-6 border-b pb-2 flex items-center gap-2"><Clock className="w-5 h-5 text-emerald-600" /> Site Attendance History</h3>
            {safeAttendance.length === 0 ? (
              <div className="text-center py-8"><Clock className="w-12 h-12 text-slate-300 mx-auto mb-2" /><p className="text-slate-500">No attendance records found.</p></div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                    <th className="p-3">Date</th><th className="p-3">Employee</th><th className="p-3">Clock In</th>
                    <th className="p-3">Clock Out</th><th className="p-3">Hours</th><th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {safeAttendance.map(a => (
                    <tr key={a.id} className="border-b dark:border-slate-700">
                      <td className="p-3">{new Date(a.attendance_date).toLocaleDateString('en-ZA')}</td>
                      <td className="p-3 font-medium">{a.employees?.first_name} {a.employees?.last_name}</td>
                      <td className="p-3">{a.clock_in_time ? new Date(a.clock_in_time).toLocaleTimeString('en-ZA') : '-'}</td>
                      <td className="p-3">{a.clock_out_time ? new Date(a.clock_out_time).toLocaleTimeString('en-ZA') : '-'}</td>
                      <td className="p-3 font-bold">{a.total_hours ? a.total_hours.toFixed(1) : '-'}</td>
                      <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${a.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.status || 'N/A'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* JOBS & TASKS */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Total Jobs</p>
                    <p className="text-2xl font-bold text-slate-800 dark:text-white">{s.total || 0}</p>
                  </div>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-500">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600">{s.completed || 0}</p>
                  </div>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-amber-600" />
                  <div>
                    <p className="text-xs text-slate-500">In Progress</p>
                    <p className="text-2xl font-bold text-amber-600">{s.in_progress || 0}</p>
                  </div>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Scheduled</p>
                    <p className="text-2xl font-bold text-blue-600">{s.scheduled || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <div className="flex justify-between items-center mb-6 border-b pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2"><Briefcase className="w-5 h-5 text-emerald-600" /> Jobs & Tasks</h3>
                <div className="flex gap-2">
                  <button onClick={handleCreateJob} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                    <Plus className="w-4 h-4" /> Create New Job
                  </button>
                  <button onClick={() => navigate('/operations/jobs')} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-300">
                    View in Operations
                  </button>
                </div>
              </div>

              {safeJobs.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 mb-2">No jobs found for this site yet.</p>
                  <button onClick={handleCreateJob} className="text-emerald-600 font-semibold hover:underline">Create the first job for this site →</button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                        <th className="p-3">Job #</th>
                        <th className="p-3">Title</th>
                        <th className="p-3">Scheduled</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Team</th>
                        <th className="p-3">Priority</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeJobs.map(job => (
                        <tr key={job.id} className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                          <td className="p-3 font-mono text-xs">{job.job_number}</td>
                          <td className="p-3 font-medium">{job.title}</td>
                          <td className="p-3 text-slate-500">{job.scheduled_date ? new Date(job.scheduled_date).toLocaleDateString('en-ZA') : '-'}</td>
                          <td className="p-3 text-slate-500">{job.job_categories?.name || '-'}</td>
                          <td className="p-3 text-slate-500">{job.teams?.team_name || '-'}</td>
                          <td className={`p-3 capitalize ${getPriorityColor(job.priority)}`}>{job.priority || '-'}</td>
                          <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs capitalize ${getStatusColor(job.status)}`}>{(job.status || 'unknown').replace('_', ' ')}</span></td>
                          <td className="p-3 text-center">
                            <button onClick={() => navigate(`/operations/jobs/${job.id}`)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="View Job Details"><Eye className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACTIVITY */}
        {activeTab === 'activity' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <h3 className="font-bold text-lg mb-6 border-b pb-2 flex items-center gap-2"><History className="w-5 h-5 text-emerald-600" /> Activity Timeline</h3>
            {(!selectedSite.activity_logs || selectedSite.activity_logs.length === 0) ? (
              <div className="text-center py-8"><History className="w-12 h-12 text-slate-300 mx-auto mb-2" /><p className="text-slate-500">No activity recorded yet.</p></div>
            ) : (
              <div className="space-y-4">
                {selectedSite.activity_logs.map(log => (
                  <div key={log.id} className="flex gap-4 border-l-2 border-emerald-500 pl-4 py-1">
                    <div className="text-xs text-slate-500 w-32 flex-shrink-0">{new Date(log.created_at).toLocaleString('en-ZA')}</div>
                    <div>
                      <p className="font-semibold text-sm text-slate-800 dark:text-white">{log.action_type}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{log.description}</p>
                      <p className="text-xs text-slate-400 mt-1">By: {log.performed_by_name || 'System'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Placeholders for Phase 5+ */}
        {['inventory', 'inspections', 'incidents', 'expenses', 'documents'].includes(activeTab) && (
          <div className="neu-raised rounded-3xl p-12 bg-white dark:bg-slate-800 text-center">
            <p className="text-slate-500 font-medium">The <strong className="capitalize">{activeTab}</strong> tab is ready to be connected to its respective ERP module.</p>
            <p className="text-slate-400 text-sm mt-2">Phase 5 will integrate this with the {activeTab} system.</p>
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
