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
  Calendar, CheckCircle2, TrendingUp, Eye, ArrowRightLeft, Upload, Download
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    selectedSite, fetchSite, loading,
    personnel, fetchPersonnel, assignEmployee, removeEmployee,
    attendance, fetchAttendance,
    jobs, jobStats, fetchJobs,
    inventory, fetchInventory, recordTransaction,
    inspections, fetchInspections, createInspection,
    incidents, fetchIncidents, createIncident,
    expenses, fetchExpenses, createExpense,
    documents, fetchDocuments, uploadDocument, deleteDocument
  } = useSiteStore()
  const { isDark } = useThemeStore()
  
  const [activeTab, setActiveTab] = useState('overview')
  
  // Modal States
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showInventoryModal, setShowInventoryModal] = useState(false)
  const [showInspectionModal, setShowInspectionModal] = useState(false)
  const [showIncidentModal, setShowIncidentModal] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  const [uploadingDoc, setUploadingDoc] = useState(false)

  // Dropdown Data
  const [availableEmployees, setAvailableEmployees] = useState([])
  const [availableInventory, setAvailableInventory] = useState([])

  // Form States
  const [empForm, setEmpForm] = useState({ employee_id: '', role: 'Cleaner' })
  const [invForm, setInvForm] = useState({ item_id: '', transaction_type: 'Issued', quantity: 1, notes: '' })
  const [insForm, setInsForm] = useState({ inspection_date: new Date().toISOString().split('T')[0], inspector_name: '', score: 100, comments: '' })
  const [incForm, setIncForm] = useState({ incident_date: new Date().toISOString().split('T')[0], incident_type: 'Property Damage', severity: 'Medium', description: '', reported_by: '' })
  const [expForm, setExpForm] = useState({ expense_date: new Date().toISOString().split('T')[0], category: 'Materials', amount: 0, supplier: '', description: '' })

  useEffect(() => { 
    if (id) {
      fetchSite(id) 
      fetchPersonnel(id)
      fetchAttendance(id)
      fetchJobs(id)
      fetchInventory(id)
      fetchInspections(id)
      fetchIncidents(id)
      fetchExpenses(id)
      fetchDocuments(id)
      loadDropdowns()
    }
  }, [id])

  const loadDropdowns = async () => {
    try {
      const { data: emps } = await supabase.from('employees').select('*').eq('employment_status', 'active').order('first_name')
      setAvailableEmployees(emps || [])
      const { data: inv } = await supabase.from('inventory_items').select('*').eq('is_active', true).order('name')
      setAvailableInventory(inv || [])
    } catch (e) {}
  }

  // Handlers
  const handleAssign = async () => { if(!empForm.employee_id) return; const r = await assignEmployee(id, empForm.employee_id, empForm.role); if(r.success) setShowAssignModal(false) }
  const handleInventory = async () => { if(!invForm.item_id) return; const r = await recordTransaction(id, invForm); if(r.success) setShowInventoryModal(false) }
  const handleInspection = async () => { const r = await createInspection(id, insForm); if(r.success) setShowInspectionModal(false) }
  const handleIncident = async () => { const r = await createIncident(id, incForm); if(r.success) setShowIncidentModal(false) }
  const handleExpense = async () => { const r = await createExpense(id, expForm); if(r.success) setShowExpenseModal(false) }
  
  const handleDocUpload = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingDoc(true)
    await uploadDocument(id, file, type)
    setUploadingDoc(false)
  }

  if (loading || !selectedSite) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>

  const tabs = [
    { id: 'overview', label: 'Overview', icon: MapPin },
    { id: 'personnel', label: 'Site Personnel', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'jobs', label: 'Jobs & Tasks', icon: Briefcase },
    { id: 'inventory', label: 'Inventory & Equipment', icon: Package },
    { id: 'inspections', label: 'Inspections', icon: ShieldCheck },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
    { id: 'expenses', label: 'Expenses', icon: DollarSign },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'activity', label: 'Activity', icon: History },
  ]

  const s = jobStats || {}
  const safePersonnel = personnel || []
  const safeAttendance = attendance || []
  const safeJobs = jobs || []
  const safeInventory = inventory || []
  const safeInspections = inspections || []
  const safeIncidents = incidents || []
  const safeExpenses = expenses || []
  const safeDocs = documents || []

  // Inventory Math
  const inventorySummary = {}
  safeInventory.forEach(tx => {
    const key = tx.item_id
    if (!inventorySummary[key]) inventorySummary[key] = { item: tx.inventory_items, current: 0, issued: 0 }
    const qty = Number(tx.quantity) || 0
    if (tx.transaction_type === 'Issued') inventorySummary[key].current += qty
    if (tx.transaction_type === 'Issued') inventorySummary[key].issued += qty
    if (tx.transaction_type === 'Returned' || tx.transaction_type === 'Damaged' || tx.transaction_type === 'Missing') inventorySummary[key].current -= qty
  })

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        
        {/* HEADER */}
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
            <span className={`px-4 py-2 rounded-xl text-sm font-bold ${selectedSite.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedSite.status}</span>
            <button onClick={() => navigate(`/sites/edit/${id}`)} className="neu-raised neu-btn px-4 py-2 rounded-xl bg-slate-200 text-slate-700 hover:bg-slate-300 flex items-center gap-2 font-semibold"><Edit className="w-4 h-4" /> Edit</button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 whitespace-nowrap ${activeTab === tab.id ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-600" /> Client & Location</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Company:</span> {selectedSite.client_name || selectedSite.clients?.company_name || 'N/A'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Address:</span> {selectedSite.address_line1}, {selectedSite.city}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">GPS:</span> {selectedSite.latitude ? `${selectedSite.latitude}, ${selectedSite.longitude}` : 'Not set'}</p>
            </div>
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Contact & Notes</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Contact:</span> {selectedSite.contact_person || '-'} ({selectedSite.contact_number || '-'})</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Assigned Cleaners:</span> {selectedSite.assigned_cleaners || 'None'}</p>
            </div>
          </div>
        )}

        {/* TAB 2: PERSONNEL */}
        {activeTab === 'personnel' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Site Personnel</h3>
              <button onClick={() => setShowAssignModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><UserPlus className="w-4 h-4" /> Assign Employee</button>
            </div>
            {safePersonnel.length === 0 ? <p className="text-slate-500 text-center py-8">No employees assigned.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3 text-center">Action</th></tr></thead>
                <tbody>{safePersonnel.map(p => (
                  <tr key={p.id} className="border-b dark:border-slate-700">
                    <td className="p-3 font-medium">{p.employees?.first_name} {p.employees?.last_name}</td>
                    <td className="p-3"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">{p.role}</span></td>
                    <td className="p-3 text-center"><button onClick={() => removeEmployee(p.id, id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 3: ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <h3 className="font-bold text-lg mb-6 border-b pb-2 flex items-center gap-2"><Clock className="w-5 h-5 text-emerald-600" /> Attendance History</h3>
            {safeAttendance.length === 0 ? <p className="text-slate-500 text-center py-8">No records.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Date</th><th className="p-3">Employee</th><th className="p-3">In</th><th className="p-3">Out</th><th className="p-3">Hours</th></tr></thead>
                <tbody>{safeAttendance.map(a => (
                  <tr key={a.id} className="border-b dark:border-slate-700">
                    <td className="p-3">{new Date(a.attendance_date).toLocaleDateString('en-ZA')}</td>
                    <td className="p-3">{a.employees?.first_name} {a.employees?.last_name}</td>
                    <td className="p-3">{a.clock_in_time ? new Date(a.clock_in_time).toLocaleTimeString('en-ZA') : '-'}</td>
                    <td className="p-3">{a.clock_out_time ? new Date(a.clock_out_time).toLocaleTimeString('en-ZA') : '-'}</td>
                    <td className="p-3 font-bold">{a.total_hours?.toFixed(1) || '-'}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 4: JOBS */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 text-center"><p className="text-xs text-slate-500">Total</p><p className="text-2xl font-bold">{s.total || 0}</p></div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 text-center"><p className="text-xs text-slate-500">Completed</p><p className="text-2xl font-bold text-emerald-600">{s.completed || 0}</p></div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 text-center"><p className="text-xs text-slate-500">Active</p><p className="text-2xl font-bold text-amber-600">{s.in_progress || 0}</p></div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 text-center"><p className="text-xs text-slate-500">Scheduled</p><p className="text-2xl font-bold text-blue-600">{s.scheduled || 0}</p></div>
            </div>
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <div className="flex justify-between items-center mb-6 border-b pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2"><Briefcase className="w-5 h-5 text-emerald-600" /> Jobs</h3>
                <button onClick={() => navigate(`/operations/jobs/new?site_id=${id}`)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><Plus className="w-4 h-4" /> New Job</button>
              </div>
              {safeJobs.length === 0 ? <p className="text-slate-500 text-center py-8">No jobs recorded.</p> : (
                <table className="w-full text-sm">
                  <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Job #</th><th className="p-3">Title</th><th className="p-3">Date</th><th className="p-3">Status</th></tr></thead>
                  <tbody>{safeJobs.map(j => (
                    <tr key={j.id} className="border-b dark:border-slate-700">
                      <td className="p-3 font-mono">{j.job_number}</td>
                      <td className="p-3">{j.title}</td>
                      <td className="p-3">{j.scheduled_date}</td>
                      <td className="p-3"><span className="px-2 py-1 bg-slate-100 rounded-full text-xs capitalize">{j.status}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: INVENTORY */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <div className="flex justify-between items-center mb-6 border-b pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2"><Package className="w-5 h-5 text-emerald-600" /> Inventory Summary</h3>
                <button onClick={() => setShowInventoryModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><ArrowRightLeft className="w-4 h-4" /> Record Transaction</button>
              </div>
              {Object.keys(inventorySummary).length === 0 ? <p className="text-slate-500 text-center py-8">No inventory recorded.</p> : (
                <table className="w-full text-sm">
                  <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Item</th><th className="p-3 text-center">Issued</th><th className="p-3 text-right">Current on Site</th></tr></thead>
                  <tbody>{Object.values(inventorySummary).map((sum, i) => (
                    <tr key={i} className="border-b dark:border-slate-700">
                      <td className="p-3 font-medium">{sum.item?.name}</td>
                      <td className="p-3 text-center">{sum.issued} {sum.item?.unit}</td>
                      <td className="p-3 text-right font-bold text-lg">{sum.current} {sum.item?.unit}</td>
                    </tr>
                  ))}</tbody>
                </table>
              )}
            </div>
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4">Transaction History</h3>
              <div className="space-y-2">{safeInventory.map(tx => (
                <div key={tx.id} className="flex justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <div><p className="font-semibold text-sm">{tx.transaction_type} - {tx.inventory_items?.name}</p><p className="text-xs text-slate-500">Qty: {tx.quantity} • {tx.notes}</p></div>
                  <p className="text-xs text-slate-400">{new Date(tx.created_at).toLocaleDateString('en-ZA')}</p>
                </div>
              ))}</div>
            </div>
          </div>
        )}

        {/* TAB 6: INSPECTIONS */}
        {activeTab === 'inspections' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-600" /> Inspections</h3>
              <button onClick={() => setShowInspectionModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><Plus className="w-4 h-4" /> New Inspection</button>
            </div>
            {safeInspections.length === 0 ? <p className="text-slate-500 text-center py-8">No inspections logged.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Date</th><th className="p-3">Inspector</th><th className="p-3">Score</th><th className="p-3">Comments</th></tr></thead>
                <tbody>{safeInspections.map(i => (
                  <tr key={i.id} className="border-b dark:border-slate-700">
                    <td className="p-3">{new Date(i.inspection_date).toLocaleDateString('en-ZA')}</td>
                    <td className="p-3">{i.inspector_name}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${i.score >= 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{i.score}%</span></td>
                    <td className="p-3 text-slate-500">{i.comments || '-'}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 7: INCIDENTS */}
        {activeTab === 'incidents' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-emerald-600" /> Incidents</h3>
              <button onClick={() => setShowIncidentModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><Plus className="w-4 h-4" /> Report Incident</button>
            </div>
            {safeIncidents.length === 0 ? <p className="text-slate-500 text-center py-8">No incidents reported.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Date</th><th className="p-3">Type</th><th className="p-3">Severity</th><th className="p-3">Description</th></tr></thead>
                <tbody>{safeIncidents.map(inc => (
                  <tr key={inc.id} className="border-b dark:border-slate-700">
                    <td className="p-3">{new Date(inc.incident_date).toLocaleDateString('en-ZA')}</td>
                    <td className="p-3">{inc.incident_type}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${inc.severity === 'Critical' || inc.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{inc.severity}</span></td>
                    <td className="p-3 text-slate-500 truncate max-w-xs">{inc.description}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 8: EXPENSES */}
        {activeTab === 'expenses' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><DollarSign className="w-5 h-5 text-emerald-600" /> Expenses</h3>
              <button onClick={() => setShowExpenseModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700"><Plus className="w-4 h-4" /> Record Expense</button>
            </div>
            {safeExpenses.length === 0 ? <p className="text-slate-500 text-center py-8">No expenses recorded.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 dark:bg-slate-700/50 text-left"><th className="p-3">Date</th><th className="p-3">Category</th><th className="p-3">Supplier</th><th className="p-3 text-right">Amount</th></tr></thead>
                <tbody>{safeExpenses.map(ex => (
                  <tr key={ex.id} className="border-b dark:border-slate-700">
                    <td className="p-3">{new Date(ex.expense_date).toLocaleDateString('en-ZA')}</td>
                    <td className="p-3">{ex.category}</td>
                    <td className="p-3">{ex.supplier || '-'}</td>
                    <td className="p-3 text-right font-bold text-red-600">R {Number(ex.amount).toFixed(2)}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 9: DOCUMENTS */}
        {activeTab === 'documents' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="font-bold text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-emerald-600" /> Site Documents</h3>
              <div className="relative">
                <input type="file" id="doc-upload" className="hidden" onChange={(e) => handleDocUpload(e, 'General')} disabled={uploadingDoc} />
                <label htmlFor="doc-upload" className="cursor-pointer px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                  <Upload className="w-4 h-4" /> {uploadingDoc ? 'Uploading...' : 'Upload Document'}
                </label>
              </div>
            </div>
            {safeDocs.length === 0 ? <p className="text-slate-500 text-center py-8">No documents uploaded.</p> : (
              <div className="space-y-2">
                {safeDocs.map(doc => (
                  <div key={doc.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-medium text-sm">{doc.document_name}</p>
                        <p className="text-xs text-slate-500">{doc.document_type} • {new Date(doc.created_at).toLocaleDateString('en-ZA')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg" title="Download"><Download className="w-4 h-4" /></a>
                      <button onClick={() => deleteDocument(doc.id, doc.file_url, id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 10: ACTIVITY */}
        {activeTab === 'activity' && (
          <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
            <h3 className="font-bold text-lg mb-6 border-b pb-2 flex items-center gap-2"><History className="w-5 h-5 text-emerald-600" /> Site Activity Timeline</h3>
            {(!selectedSite.activity_logs || selectedSite.activity_logs.length === 0) ? <p className="text-slate-500 text-center py-8">No activity recorded.</p> : (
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

      </main>

      {/* --- ALL MODALS --- */}

      {showAssignModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAssignModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">Assign Employee</h3>
            <div className="space-y-4 mb-6">
              <select value={empForm.employee_id} onChange={e => setEmpForm({...empForm, employee_id: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="">-- Select Employee --</option>
                {availableEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>)}
              </select>
              <select value={empForm.role} onChange={e => setEmpForm({...empForm, role: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="Cleaner">Cleaner</option>
                <option value="Supervisor">Supervisor</option>
              </select>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowAssignModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleAssign} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold">Assign</button>
            </div>
          </div>
        </div>
      )}

      {showInventoryModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowInventoryModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">Record Inventory</h3>
            <div className="space-y-4 mb-6">
              <select value={invForm.item_id} onChange={e => setInvForm({...invForm, item_id: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="">-- Select Item --</option>
                {availableInventory.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <select value={invForm.transaction_type} onChange={e => setInvForm({...invForm, transaction_type: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="Issued">Issued to Site</option>
                <option value="Returned">Returned from Site</option>
                <option value="Damaged">Damaged</option>
                <option value="Missing">Missing</option>
              </select>
              <input type="number" min="1" value={invForm.quantity} onChange={e => setInvForm({...invForm, quantity: e.target.value})} placeholder="Qty" className="w-full p-3 border rounded-xl" />
              <textarea value={invForm.notes} onChange={e => setInvForm({...invForm, notes: e.target.value})} placeholder="Notes..." className="w-full p-3 border rounded-xl" rows={2} />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowInventoryModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleInventory} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {showInspectionModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowInspectionModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">New Inspection</h3>
            <div className="space-y-4 mb-6">
              <input type="date" value={insForm.inspection_date} onChange={e => setInsForm({...insForm, inspection_date: e.target.value})} className="w-full p-3 border rounded-xl" />
              <input value={insForm.inspector_name} onChange={e => setInsForm({...insForm, inspector_name: e.target.value})} placeholder="Inspector Name" className="w-full p-3 border rounded-xl" />
              <input type="number" value={insForm.score} onChange={e => setInsForm({...insForm, score: e.target.value})} placeholder="Score (0-100)" className="w-full p-3 border rounded-xl" />
              <textarea value={insForm.comments} onChange={e => setInsForm({...insForm, comments: e.target.value})} placeholder="Comments..." className="w-full p-3 border rounded-xl" rows={2} />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowInspectionModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleInspection} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {showIncidentModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowIncidentModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">Report Incident</h3>
            <div className="space-y-4 mb-6">
              <input type="date" value={incForm.incident_date} onChange={e => setIncForm({...incForm, incident_date: e.target.value})} className="w-full p-3 border rounded-xl" />
              <select value={incForm.incident_type} onChange={e => setIncForm({...incForm, incident_type: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="Property Damage">Property Damage</option>
                <option value="Safety Hazard">Safety Hazard</option>
                <option value="Theft">Theft</option>
                <option value="Client Complaint">Client Complaint</option>
              </select>
              <select value={incForm.severity} onChange={e => setIncForm({...incForm, severity: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              <textarea value={incForm.description} onChange={e => setIncForm({...incForm, description: e.target.value})} placeholder="Description..." className="w-full p-3 border rounded-xl" rows={2} />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowIncidentModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleIncident} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowExpenseModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">Record Expense</h3>
            <div className="space-y-4 mb-6">
              <input type="date" value={expForm.expense_date} onChange={e => setExpForm({...expForm, expense_date: e.target.value})} className="w-full p-3 border rounded-xl" />
              <select value={expForm.category} onChange={e => setExpForm({...expForm, category: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="Materials">Materials</option>
                <option value="Transport">Transport</option>
                <option value="Repairs">Repairs</option>
                <option value="Equipment">Equipment</option>
              </select>
              <input type="number" value={expForm.amount} onChange={e => setExpForm({...expForm, amount: e.target.value})} placeholder="Amount (R)" className="w-full p-3 border rounded-xl" />
              <input value={expForm.supplier} onChange={e => setExpForm({...expForm, supplier: e.target.value})} placeholder="Supplier" className="w-full p-3 border rounded-xl" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowExpenseModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleExpense} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
