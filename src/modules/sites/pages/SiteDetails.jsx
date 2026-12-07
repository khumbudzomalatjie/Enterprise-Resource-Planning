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
  Calendar, CheckCircle2, TrendingUp, Eye, ArrowRightLeft
} from 'lucide-react'

export default function SiteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    selectedSite, fetchSite, loading,
    personnel, fetchPersonnel, assignEmployee, removeEmployee,
    attendance, fetchAttendance,
    jobs, jobStats, fetchJobs,
    inventory, fetchInventory, recordTransaction
  } = useSiteStore()
  const { isDark } = useThemeStore()
  
  const [activeTab, setActiveTab] = useState('overview')
  
  // Personnel Modal State
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [availableEmployees, setAvailableEmployees] = useState([])
  const [selectedEmpId, setSelectedEmpId] = useState('')
  const [selectedRole, setSelectedRole] = useState('Cleaner')

  // Inventory Modal State
  const [showInventoryModal, setShowInventoryModal] = useState(false)
  const [availableInventory, setAvailableInventory] = useState([])
  const [invForm, setInvForm] = useState({ item_id: '', transaction_type: 'Issued', quantity: 1, notes: '' })

  useEffect(() => { 
    if (id) {
      fetchSite(id) 
      if (fetchPersonnel) fetchPersonnel(id)
      if (fetchAttendance) fetchAttendance(id)
      if (fetchJobs) fetchJobs(id)
      if (fetchInventory) fetchInventory(id)
      loadAvailableEmployees()
      loadAvailableInventory()
    }
  }, [id])

  const loadAvailableEmployees = async () => {
    try {
      const { data } = await supabase.from('employees').select('*').eq('employment_status', 'active').order('first_name')
      setAvailableEmployees(data || [])
    } catch (e) { console.warn(e) }
  }

  const loadAvailableInventory = async () => {
    try {
      const { data } = await supabase.from('inventory_items').select('*').eq('is_active', true).order('name')
      setAvailableInventory(data || [])
    } catch (e) { console.warn(e) }
  }

  const handleAssign = async () => {
    if (!selectedEmpId) { toast.error('Select an employee'); return }
    const res = await assignEmployee(id, selectedEmpId, selectedRole)
    if (res.success) { setShowAssignModal(false); setSelectedEmpId(''); setSelectedRole('Cleaner') }
  }

  const handleRemove = async (assignmentId) => {
    if (window.confirm('Remove this employee from the site?')) await removeEmployee(assignmentId, id)
  }

  const handleRecordInventory = async () => {
    if (!invForm.item_id || !invForm.quantity) { toast.error('Select item and quantity'); return }
    const res = await recordTransaction(id, invForm)
    if (res.success) { setShowInventoryModal(false); setInvForm({ item_id: '', transaction_type: 'Issued', quantity: 1, notes: '' }) }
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

  const safePersonnel = personnel || []
  const safeAttendance = attendance || []
  const safeJobs = jobs || []
  const safeInventory = inventory || []
  const s = jobStats || {}

  // Calculate current inventory summary
  const inventorySummary = {}
  safeInventory.forEach(tx => {
    const key = tx.item_id
    if (!inventorySummary[key]) {
      inventorySummary[key] = { item: tx.inventory_items, issued: 0, returned: 0, damaged: 0, missing: 0, current: 0 }
    }
    const qty = Number(tx.quantity) || 0
    if (tx.transaction_type === 'Issued') inventorySummary[key].issued += qty
    if (tx.transaction_type === 'Returned') inventorySummary[key].returned += qty
    if (tx.transaction_type === 'Damaged') inventorySummary[key].damaged += qty
    if (tx.transaction_type === 'Missing') inventorySummary[key].missing += qty
    // Current = Issued - Returned - Damaged - Missing
    inventorySummary[key].current = inventorySummary[key].issued - inventorySummary[key].returned - inventorySummary[key].damaged - inventorySummary[key].missing
  })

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

        {/* OVERVIEW, PERSONNEL, ATTENDANCE, JOBS, ACTIVITY tabs go here (same as Phase 4) */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-600" /> Client & Location</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Company:</span> {selectedSite.client_name || selectedSite.clients?.company_name || 'N/A'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Address:</span> {selectedSite.address_line1}, {selectedSite.city}, {selectedSite.province}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">GPS:</span> {selectedSite.latitude ? `${selectedSite.latitude}, ${selectedSite.longitude}` : 'Not set'}</p>
            </div>
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Contact & Contract</h3>
              <p className="text-sm mb-2"><span className="text-slate-500">Contact Person:</span> {selectedSite.contact_person || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Phone:</span> {selectedSite.contact_number || '-'}</p>
              <p className="text-sm mb-2"><span className="text-slate-500">Assigned Cleaners:</span> {selectedSite.assigned_cleaners || 'None'}</p>
            </div>
          </div>
        )}

        {/* ✅ INVENTORY & EQUIPMENT TAB (Phase 5) */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
              <div className="flex justify-between items-center mb-6 border-b pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2"><Package className="w-5 h-5 text-emerald-600" /> Site Inventory Summary</h3>
                <button onClick={() => setShowInventoryModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700">
                  <ArrowRightLeft className="w-4 h-4" /> Record Transaction
                </button>
              </div>

              {Object.keys(inventorySummary).length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 mb-2">No inventory recorded for this site yet.</p>
                  <button onClick={() => setShowInventoryModal(true)} className="text-emerald-600 font-semibold hover:underline">
                    Issue first item to this site →
                  </button>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                      <th className="p-3">Item Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3 text-center">Total Issued</th>
                      <th className="p-3 text-center">Returned</th>
                      <th className="p-3 text-center">Damaged/Missing</th>
                      <th className="p-3 text-right">Current on Site</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(inventorySummary).map((summary, idx) => (
                      <tr key={idx} className="border-b dark:border-slate-700">
                        <td className="p-3 font-medium">{summary.item?.name || 'Unknown Item'}</td>
                        <td className="p-3 text-slate-500">{summary.item?.category || '-'}</td>
                        <td className="p-3 text-center">{summary.issued} {summary.item?.unit || 'units'}</td>
                        <td className="p-3 text-center text-emerald-600">{summary.returned}</td>
                        <td className="p-3 text-center text-red-600">{summary.damaged + summary.missing}</td>
                        <td className="p-3 text-right font-bold text-lg">{summary.current} {summary.item?.unit || 'units'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Transaction History */}
            {safeInventory.length > 0 && (
              <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
                <h3 className="font-bold text-lg mb-6 border-b pb-2 flex items-center gap-2"><History className="w-5 h-5 text-emerald-600" /> Transaction History</h3>
                <div className="space-y-3">
                  {safeInventory.map(tx => (
                    <div key={tx.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white">
                          {tx.transaction_type} - {tx.inventory_items?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          Qty: {tx.quantity} {tx.inventory_items?.unit} • {tx.notes || 'No notes'}
                        </p>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        {new Date(tx.created_at).toLocaleString('en-ZA')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Placeholders for Phase 6+ */}
        {['inspections', 'incidents', 'expenses', 'documents'].includes(activeTab) && (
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

      {/* ✅ RECORD INVENTORY TRANSACTION MODAL */}
      {showInventoryModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowInventoryModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><ArrowRightLeft className="w-5 h-5 text-emerald-600" /> Record Inventory</h3>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Select Item (From Inventory)</label>
                <select value={invForm.item_id} onChange={e => setInvForm({...invForm, item_id: e.target.value})} className="w-full p-3 border rounded-xl">
                  <option value="">-- Select Item --</option>
                  {availableInventory.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.category})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Transaction Type</label>
                <select value={invForm.transaction_type} onChange={e => setInvForm({...invForm, transaction_type: e.target.value})} className="w-full p-3 border rounded-xl">
                  <option value="Issued">Issued to Site</option>
                  <option value="Returned">Returned from Site</option>
                  <option value="Damaged">Damaged / Written Off</option>
                  <option value="Missing">Missing / Lost</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Quantity</label>
                <input type="number" min="1" value={invForm.quantity} onChange={e => setInvForm({...invForm, quantity: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Notes (Optional)</label>
                <textarea value={invForm.notes} onChange={e => setInvForm({...invForm, notes: e.target.value})} rows={2} className="w-full p-3 border rounded-xl" placeholder="e.g. Replaced by new batch..." />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowInventoryModal(false)} className="px-5 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100">Cancel</button>
              <button onClick={handleRecordInventory} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">Save Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
