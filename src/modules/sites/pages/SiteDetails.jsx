import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { supabase } from '../../../lib/supabaseClient'
import toast from 'react-hot-toast'
import { 
  MapPin, Edit, Building2, Users, Clock, Briefcase, 
  Package, ShieldCheck, AlertTriangle, DollarSign, 
  FileText, History, ChevronRight, ChevronDown, ChevronUp, 
  Plus, Trash2, UserPlus, Calendar, CheckCircle2, TrendingUp, 
  Eye, ArrowRightLeft, Upload, Download, Search, Filter, Warehouse, Truck
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const store = useSiteStore()
  const {
    selectedSite = null, fetchSite, loading = false,
    personnel = [], fetchPersonnel, assignEmployee, removeEmployee,
    attendance = [], fetchAttendance,
    jobs = [], jobStats = {}, fetchJobs,
    inventory = [], fetchInventory, recordTransaction,
    globalInventory = [], inventorySites = [], inventoryCategories = [], inventoryDiagnostics = {}, fetchGlobalInventory,
    transfers = [], fetchTransfers, initiateTransfer, receiveTransfer, // ✅ NEW: Transfer state
    inspections = [], fetchInspections, createInspection,
    incidents = [], fetchIncidents, createIncident,
    expenses = [], fetchExpenses, createExpense,
    documents = [], fetchDocuments, uploadDocument, deleteDocument
  } = store

  const { isDark } = useThemeStore()
  
  const [activeTab, setActiveTab] = useState('overview')
  const [inventoryError, setInventoryError] = useState(null)
  
  // Modal States
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showInventoryModal, setShowInventoryModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false) // ✅ NEW: Transfer modal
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
  const [transferForm, setTransferForm] = useState({ item_id: '', to_site_id: '', quantity: 1, notes: '' }) // ✅ NEW
  const [insForm, setInsForm] = useState({ inspection_date: new Date().toISOString().split('T')[0], inspector_name: '', score: 100, comments: '' })
  const [incForm, setIncForm] = useState({ incident_date: new Date().toISOString().split('T')[0], incident_type: 'Property Damage', severity: 'Medium', description: '', reported_by: '' })
  const [expForm, setExpForm] = useState({ expense_date: new Date().toISOString().split('T')[0], category: 'Materials', amount: 0, supplier: '', description: '' })

  // Global Inventory Filters
  const [invFilters, setInvFilters] = useState({ siteId: 'all', category: 'all', status: 'all', search: '' })
  const [expandedItems, setExpandedItems] = useState({})

  useEffect(() => { 
    if (id) {
      try {
        if (fetchSite) fetchSite(id)
        if (fetchPersonnel) fetchPersonnel(id)
        if (fetchAttendance) fetchAttendance(id)
        if (fetchJobs) fetchJobs(id)
        if (fetchInventory) fetchInventory(id)
        if (fetchGlobalInventory) {
          Promise.resolve(fetchGlobalInventory(invFilters)).catch(err => {
            console.error('fetchGlobalInventory failed:', err)
            setInventoryError(err?.message || 'Failed to load inventory')
          })
        }
        if (fetchTransfers) fetchTransfers(id) // ✅ Load Transfers
        if (fetchInspections) fetchInspections(id)
        if (fetchIncidents) fetchIncidents(id)
        if (fetchExpenses) fetchExpenses(id)
        if (fetchDocuments) fetchDocuments(id)
        loadDropdowns()
      } catch (err) {
        console.error('Error loading site data:', err)
      }
    }
  }, [id])

  useEffect(() => {
    if (fetchGlobalInventory) {
      Promise.resolve(fetchGlobalInventory(invFilters)).catch(err => {
        setInventoryError(err?.message || 'Failed to load inventory')
      })
    }
  }, [invFilters.siteId, invFilters.category, invFilters.status, invFilters.search])

  const loadDropdowns = async () => {
    try {
      const { data: emps } = await supabase.from('employees').select('*').eq('employment_status', 'active').order('first_name')
      setAvailableEmployees(emps || [])
      const { data: inv } = await supabase.from('inventory_items').select('*').order('name')
      setAvailableInventory(inv || [])
    } catch (e) {
      console.warn('Failed to load dropdowns:', e)
    }
  }

  const toggleItemExpand = (itemId) => {
    setExpandedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }))
  }

  // Handlers
  const handleAssign = async () => { 
    if(!empForm.employee_id || !assignEmployee) return
    const r = await assignEmployee(id, empForm.employee_id, empForm.role)
    if(r?.success) setShowAssignModal(false) 
  }
  const handleInventory = async () => { 
    if(!invForm.item_id || !recordTransaction) return
    const r = await recordTransaction(id, invForm)
    if(r?.success) { 
      setShowInventoryModal(false)
      if (fetchGlobalInventory) fetchGlobalInventory(invFilters)
    } 
  }
  const handleTransfer = async () => { 
    if(!transferForm.item_id || !transferForm.to_site_id || !transferForm.quantity) { toast.error('Please fill all fields'); return }
    const r = await initiateTransfer({ ...transferForm, from_site_id: id })
    if(r?.success) { setShowTransferModal(false); setTransferForm({ item_id: '', to_site_id: '', quantity: 1, notes: '' }) }
  }
  const handleReceive = async (transferId) => { 
    if(!receiveTransfer) return
    await receiveTransfer(transferId, id) 
  }
  
  const handleInspection = async () => { 
    if (!createInspection) return
    const r = await createInspection(id, insForm)
    if(r?.success) setShowInspectionModal(false) 
  }
  const handleIncident = async () => { 
    if (!createIncident) return
    const r = await createIncident(id, incForm)
    if(r?.success) setShowIncidentModal(false) 
  }
  const handleExpense = async () => { 
    if (!createExpense) return
    const r = await createExpense(id, expForm)
    if(r?.success) setShowExpenseModal(false) 
  }
  
  const handleDocUpload = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file || !uploadDocument) return
    setUploadingDoc(true)
    await uploadDocument(id, file, type)
    setUploadingDoc(false)
  }

  if (loading || !selectedSite) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>
  }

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
  const safePersonnel = Array.isArray(personnel) ? personnel : []
  const safeAttendance = Array.isArray(attendance) ? attendance : []
  const safeJobs = Array.isArray(jobs) ? jobs : []
  const safeInventory = Array.isArray(inventory) ? inventory : []
  const safeGlobalInventory = Array.isArray(globalInventory) ? globalInventory.filter(i => i && typeof i === 'object') : []
  const safeInventorySites = Array.isArray(inventorySites) ? inventorySites.filter(site => site.id !== id) : [] // Don't transfer to self
  const safeInventoryCategories = Array.isArray(inventoryCategories) ? inventoryCategories : []
  const safeTransfers = Array.isArray(transfers) ? transfers : []
  const safeInspections = Array.isArray(inspections) ? inspections : []
  const safeIncidents = Array.isArray(incidents) ? incidents : []
  const safeExpenses = Array.isArray(expenses) ? expenses : []
  const safeDocs = Array.isArray(documents) ? documents : []

  // Incoming/Outgoing Transfers
  const incomingTransfers = safeTransfers.filter(t => t.to_site_id === id && t.status === 'Pending')
  const outgoingTransfers = safeTransfers.filter(t => t.from_site_id === id && t.status === 'Pending')

  // Safe summary math
  let totalItems = 0
  let totalStock = 0
  let lowStockCount = 0
  let outOfStockCount = 0
  
  try {
    totalItems = safeGlobalInventory.length
    totalStock = safeGlobalInventory.reduce((sum, i) => sum + (Number(i?.overallTotal) || 0), 0)
    lowStockCount = safeGlobalInventory.filter(i => i?.stockStatus === 'low').length
    outOfStockCount = safeGlobalInventory.filter(i => i?.stockStatus === 'out').length
  } catch (err) {
    console.error('Inventory math error:', err)
  }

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
              <p className="text-sm mb-2"><span className="text-slate-500">Address:</span> {selectedSite.address_line1 || '-'}, {selectedSite.city || '-'}</p>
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
                    <td className="p-3">{a.attendance_date ? new Date(a.attendance_date).toLocaleDateString('en-ZA') : '-'}</td>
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

        {/* ✅ TAB 5: INVENTORY — GLOBAL VIEW WITH TRANSFERS */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            
            {/* Incoming Transfers Banner */}
            {incomingTransfers.length > 0 && (
              <div className="neu-raised rounded-3xl p-6 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500">
                <h3 className="font-bold text-lg text-amber-800 dark:text-amber-200 mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5" /> Incoming Transfers Awaiting Receipt ({incomingTransfers.length})
                </h3>
                <div className="space-y-2">
                  {incomingTransfers.map(t => (
                    <div key={t.id} className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                      <div>
                        <p className="font-semibold text-sm text-slate-800 dark:text-white">
                          {t.quantity} {t.inventory_items?.unit} of {t.inventory_items?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          From: {t.from_site?.site_name || 'Unknown Site'} • {t.notes}
                        </p>
                      </div>
                      <button onClick={() => handleReceive(t.id)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold text-sm hover:bg-emerald-700 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Receive
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Outgoing Transfers */}
            {outgoingTransfers.length > 0 && (
              <div className="neu-raised rounded-3xl p-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500">
                <h3 className="font-bold text-lg text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                  <Truck className="w-5 h-5" /> Outgoing Transfers Awaiting Confirmation ({outgoingTransfers.length})
                </h3>
                <p className="text-xs text-blue-700 dark:text-blue-300 mb-3">These items are in transit. The receiving site must click "Receive" to finalize.</p>
                <div className="space-y-2">
                  {outgoingTransfers.map(t => (
                    <div key={t.id} className="flex justify-between items-center p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                      <div>
                        <p className="font-semibold text-sm text-slate-800 dark:text-white">
                          {t.quantity} {t.inventory_items?.unit} of {t.inventory_items?.name}
                        </p>
                        <p className="text-xs text-slate-500">To: {t.to_site?.site_name}</p>
                      </div>
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">Pending</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Panel */}
            {inventoryError && (
              <div className="neu-raised rounded-2xl p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500">
                <h4 className="font-bold text-red-800 dark:text-red-200 text-sm mb-1">⚠️ Inventory Error</h4>
                <p className="text-xs text-red-700 dark:text-red-300">{inventoryError}</p>
              </div>
            )}

            {/* Diagnostic Panel */}
            {!inventoryError && safeGlobalInventory.length === 0 && (
              <div className="neu-raised rounded-2xl p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500">
                <h4 className="font-bold text-blue-800 dark:text-blue-200 text-sm mb-2">🔍 Diagnostic Info</h4>
                <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                  <p>• Items in <code>inventory_items</code> table: <strong>{inventoryDiagnostics?.itemsCount ?? 0}</strong></p>
                  <p>• Active items: <strong>{inventoryDiagnostics?.activeItemsCount ?? 0}</strong></p>
                  <p>• Site transactions: <strong>{inventoryDiagnostics?.transactionsCount ?? 0}</strong></p>
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 flex items-center gap-3">
                <Package className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Total Items</p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalItems}</p>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 flex items-center gap-3">
                <Warehouse className="w-8 h-8 text-emerald-600" />
                <div>
                  <p className="text-xs text-slate-500">Total Stock</p>
                  <p className="text-2xl font-bold text-emerald-600">{totalStock}</p>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
                <div>
                  <p className="text-xs text-slate-500">Low Stock</p>
                  <p className="text-2xl font-bold text-amber-600">{lowStockCount}</p>
                </div>
              </div>
              <div className="neu-raised rounded-2xl p-4 bg-white dark:bg-slate-800 flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-xs text-slate-500">Out of Stock</p>
                  <p className="text-2xl font-bold text-red-600">{outOfStockCount}</p>
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="neu-raised rounded-3xl p-4 bg-white dark:bg-slate-800">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="w-4 h-4 text-slate-500" />
                <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Filters</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">View by Site</label>
                  <select value={invFilters.siteId} onChange={e => setInvFilters({...invFilters, siteId: e.target.value})}
                    className="w-full p-2 border rounded-lg text-sm bg-white dark:bg-slate-700">
                    <option value="all">All Sites (Global View)</option>
                    <option value="current">This Site Only</option>
                    {safeInventorySites.map(site => (
                      <option key={site.id} value={site.id}>{site.site_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Category</label>
                  <select value={invFilters.category} onChange={e => setInvFilters({...invFilters, category: e.target.value})}
                    className="w-full p-2 border rounded-lg text-sm bg-white dark:bg-slate-700">
                    <option value="all">All Categories</option>
                    {safeInventoryCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Status</label>
                  <select value={invFilters.status} onChange={e => setInvFilters({...invFilters, status: e.target.value})}
                    className="w-full p-2 border rounded-lg text-sm bg-white dark:bg-slate-700">
                    <option value="all">All Statuses</option>
                    <option value="healthy">Healthy Stock</option>
                    <option value="low">Low Stock</option>
                    <option value="out">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" value={invFilters.search} onChange={e => setInvFilters({...invFilters, search: e.target.value})}
                      placeholder="Search items..." className="w-full pl-8 pr-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-700" />
                  </div>
                </div>
              </div>
            </div>

            {/* Main Inventory Table */}
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <div className="flex justify-between items-center mb-6 border-b pb-2 flex-wrap gap-2">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Package className="w-5 h-5 text-emerald-600" /> 
                  Inventory ({safeGlobalInventory.length} items)
                </h3>
                <div className="flex gap-2">
                  <button onClick={() => setShowTransferModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700">
                    <Truck className="w-4 h-4" /> Transfer Stock
                  </button>
                  <button onClick={() => setShowInventoryModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                    <ArrowRightLeft className="w-4 h-4" /> Record Transaction
                  </button>
                </div>
              </div>

              {safeGlobalInventory.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 mb-2 font-semibold text-lg">No inventory items found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                        <th className="p-3 w-8"></th>
                        <th className="p-3">Item</th>
                        <th className="p-3">Category</th>
                        <th className="p-3 text-right">Main Warehouse</th>
                        <th className="p-3 text-right">On Sites</th>
                        <th className="p-3 text-right">Total Stock</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-center">Sites</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeGlobalInventory.map(item => {
                        if (!item || !item.itemId) return null
                        const isExpanded = expandedItems[item.itemId]
                        const statusColors = {
                          'healthy': 'bg-emerald-100 text-emerald-700',
                          'low': 'bg-amber-100 text-amber-700',
                          'out': 'bg-red-100 text-red-700'
                        }
                        const statusLabels = { 'healthy': 'Healthy', 'low': 'Low', 'out': 'Out' }
                        const siteEntries = item.sites && typeof item.sites === 'object' ? Object.values(item.sites) : []

                        return (
                          <React.Fragment key={item.itemId}>
                            <tr className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                              <td className="p-3">
                                {siteEntries.length > 0 && (
                                  <button onClick={() => toggleItemExpand(item.itemId)} className="text-slate-400 hover:text-slate-600">
                                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                )}
                              </td>
                              <td className="p-3 font-medium text-slate-800 dark:text-white">{item.name || 'Unknown'}</td>
                              <td className="p-3 text-slate-500">{item.category || '-'}</td>
                              <td className="p-3 text-right font-mono">{item.mainStock ?? 0} {item.unit || ''}</td>
                              <td className="p-3 text-right font-mono text-blue-600">{item.totalOnSites ?? 0} {item.unit || ''}</td>
                              <td className="p-3 text-right font-bold font-mono text-emerald-600">{item.overallTotal ?? 0} {item.unit || ''}</td>
                              <td className="p-3 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${statusColors[item.stockStatus] || 'bg-slate-100 text-slate-700'}`}>
                                  {statusLabels[item.stockStatus] || 'N/A'}
                                </span>
                              </td>
                              <td className="p-3 text-center text-xs text-slate-500">{siteEntries.length}</td>
                            </tr>
                            
                            {isExpanded && siteEntries.length > 0 && (
                              <tr className="bg-slate-50 dark:bg-slate-900/50">
                                <td colSpan={8} className="p-4">
                                  <div className="pl-8">
                                    <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase">Stock by Site</h4>
                                    <table className="w-full text-xs">
                                      <thead>
                                        <tr className="text-slate-500 border-b">
                                          <th className="text-left py-1">Site</th>
                                          <th className="text-right py-1">Issued</th>
                                          <th className="text-right py-1">Returned</th>
                                          <th className="text-right py-1">Damaged</th>
                                          <th className="text-right py-1">Missing</th>
                                          <th className="text-right py-1 font-bold">Current</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {siteEntries.map(siteEntry => (
                                          <tr key={siteEntry.site_id} className="border-b dark:border-slate-800">
                                            <td className="py-1.5 font-medium">
                                              {siteEntry.site_name || 'Unknown'}
                                              <span className="text-slate-400 ml-2">({siteEntry.site_code || '-'})</span>
                                            </td>
                                            <td className="text-right text-slate-600">{siteEntry.issued ?? 0}</td>
                                            <td className="text-right text-emerald-600">{siteEntry.returned ?? 0}</td>
                                            <td className="text-right text-red-500">{siteEntry.damaged ?? 0}</td>
                                            <td className="text-right text-orange-500">{siteEntry.missing ?? 0}</td>
                                            <td className="text-right font-bold">{Math.max(0, siteEntry.current ?? 0)}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Transaction History */}
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 border-b pb-2 flex items-center gap-2">
                <History className="w-5 h-5 text-emerald-600" /> Recent Transactions
              </h3>
              {safeInventory.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No transactions recorded for this site.</p>
              ) : (
                <div className="space-y-2">
                  {safeInventory.slice(0, 20).map(tx => {
                    const txColors = {
                      'Issued': 'bg-blue-100 text-blue-700',
                      'Returned': 'bg-emerald-100 text-emerald-700',
                      'Damaged': 'bg-red-100 text-red-700',
                      'Missing': 'bg-orange-100 text-orange-700',
                      'Transferred In': 'bg-purple-100 text-purple-700',
                      'Transferred Out': 'bg-indigo-100 text-indigo-700'
                    }
                    return (
                      <div key={tx.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${txColors[tx.transaction_type] || 'bg-slate-100'}`}>
                            {tx.transaction_type}
                          </span>
                          <div>
                            <p className="font-semibold text-sm">{tx.inventory_items?.name || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">Qty: {tx.quantity} {tx.notes && `• ${tx.notes}`}</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400">{tx.created_at ? new Date(tx.created_at).toLocaleDateString('en-ZA') : '-'}</p>
                      </div>
                    )
                  })}
                </div>
              )}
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
                    <td className="p-3">{i.inspection_date ? new Date(i.inspection_date).toLocaleDateString('en-ZA') : '-'}</td>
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
                    <td className="p-3">{inc.incident_date ? new Date(inc.incident_date).toLocaleDateString('en-ZA') : '-'}</td>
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
                    <td className="p-3">{ex.expense_date ? new Date(ex.expense_date).toLocaleDateString('en-ZA') : '-'}</td>
                    <td className="p-3">{ex.category}</td>
                    <td className="p-3">{ex.supplier || '-'}</td>
                    <td className="p-3 text-right font-bold text-red-600">R {Number(ex.amount || 0).toFixed(2)}</td>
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
                        <p className="text-xs text-slate-500">{doc.document_type} • {doc.created_at ? new Date(doc.created_at).toLocaleDateString('en-ZA') : '-'}</p>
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
                    <div className="text-xs text-slate-500 w-32 flex-shrink-0">{log.created_at ? new Date(log.created_at).toLocaleString('en-ZA') : '-'}</div>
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
            <p className="text-xs text-slate-500 mb-4">Recording against <strong>{selectedSite.site_name}</strong>.</p>
            <div className="space-y-4 mb-6">
              <select value={invForm.item_id} onChange={e => setInvForm({...invForm, item_id: e.target.value})} className="w-full p-3 border rounded-xl">
                <option value="">-- Select Item --</option>
                {availableInventory.map(item => <option key={item.id} value={item.id}>{item.name} ({item.category})</option>)}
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

      {/* ✅ TRANSFER MODAL */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowTransferModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-emerald-600" /> Transfer Stock to Another Site</h3>
            <p className="text-xs text-slate-500 mb-4">From <strong>{selectedSite.site_name}</strong>.</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Item to Transfer</label>
                <select value={transferForm.item_id} onChange={e => setTransferForm({...transferForm, item_id: e.target.value})} className="w-full p-3 border rounded-xl">
                  <option value="">-- Select Item --</option>
                  {availableInventory.map(item => <option key={item.id} value={item.id}>{item.name} ({item.category})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Destination Site</label>
                <select value={transferForm.to_site_id} onChange={e => setTransferForm({...transferForm, to_site_id: e.target.value})} className="w-full p-3 border rounded-xl">
                  <option value="">-- Select Destination --</option>
                  {safeInventorySites.map(site => <option key={site.id} value={site.id}>{site.site_name} ({site.site_code})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Quantity</label>
                <input type="number" min="1" value={transferForm.quantity} onChange={e => setTransferForm({...transferForm, quantity: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Notes</label>
                <textarea value={transferForm.notes} onChange={e => setTransferForm({...transferForm, notes: e.target.value})} placeholder="Optional..." className="w-full p-3 border rounded-xl" rows={2} />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowTransferModal(false)} className="px-5 py-2 rounded-xl text-slate-600">Cancel</button>
              <button onClick={handleTransfer} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold">Initiate Transfer</button>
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
