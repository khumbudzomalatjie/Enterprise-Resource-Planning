import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import { supplierApi } from '../api/supplierApi'
import { USER_ROLES } from '../../../types/authTypes'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Truck, Edit, Plus, Trash2, User, FileText, ExternalLink
} from 'lucide-react'

export default function ExternalSupplierDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  const [supplier, setSupplier] = useState(null)
  const [contacts, setContacts] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')

  const [newContact, setNewContact] = useState({ name: '', role: '', phone: '', email: '', is_primary: false })
  const [newDoc, setNewDoc] = useState({ document_type: '', document_url: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => { loadAll() }, [id])

  const loadAll = async () => {
    setLoading(true)
    const [sup, conts, docs] = await Promise.all([
      supplierApi.getExternalSupplier(id),
      supplierApi.listSupplierContacts(id),
      supplierApi.listSupplierDocuments(id),
    ])
    if (sup.error) {
      toast.error('Supplier not found')
      navigate('/supply-delivery/suppliers')
      return
    }
    setSupplier(sup.data)
    setContacts(conts.data || [])
    setDocuments(docs.data || [])
    setLoading(false)
  }

  const addContact = async () => {
    if (!newContact.name.trim()) { toast.error('Contact name required'); return }
    setBusy(true)
    const { error } = await supplierApi.addSupplierContact({
      supplier_id: id,
      name: newContact.name.trim(),
      role: newContact.role.trim() || null,
      phone: newContact.phone.trim() || null,
      email: newContact.email.trim() || null,
      is_primary: newContact.is_primary,
    })
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Contact added')
    setNewContact({ name: '', role: '', phone: '', email: '', is_primary: false })
    const { data } = await supplierApi.listSupplierContacts(id)
    setContacts(data || [])
  }

  const removeContact = async (contactId) => {
    const { error } = await supplierApi.deleteSupplierContact(contactId)
    if (error) { toast.error(error.message); return }
    toast.success('Contact removed')
    setContacts((cs) => cs.filter((c) => c.id !== contactId))
  }

  const addDocument = async () => {
    if (!newDoc.document_type.trim() || !newDoc.document_url.trim()) {
      toast.error('Document type and URL are required'); return
    }
    try {
      new URL(newDoc.document_url.trim())
    } catch {
      toast.error('Please enter a valid URL'); return
    }
    setBusy(true)
    const { error } = await supplierApi.addSupplierDocument({
      supplier_id: id,
      document_type: newDoc.document_type.trim(),
      document_url: newDoc.document_url.trim(),
    })
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Document added')
    setNewDoc({ document_type: '', document_url: '' })
    const { data } = await supplierApi.listSupplierDocuments(id)
    setDocuments(data || [])
  }

  const removeDocument = async (docId) => {
    const { error } = await supplierApi.deleteSupplierDocument(docId)
    if (error) { toast.error(error.message); return }
    toast.success('Document removed')
    setDocuments((ds) => ds.filter((d) => d.id !== docId))
  }

  if (loading) {
    return (
      <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <Navbar />
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen font-['Inter'] transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <Navbar />

      <div className="fixed top-20 right-4 z-30 flex items-center gap-4">
        <div className="neu-inset px-5 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-emerald-800 dark:text-emerald-200 hidden sm:inline">SD</span>
        </div>
        <button onClick={toggleTheme} className="neu-raised neu-btn w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 transition-transform">
          {isDark ? <Sun className="w-6 h-6 text-amber-400" /> : <Moon className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/supply-delivery" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supply &amp; Delivery</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link to="/supply-delivery/suppliers" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Supplier Directory</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{supplier.company_name}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Truck className="w-8 h-8 text-emerald-600" />
              {supplier.company_name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                supplier.is_active
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
              }`}>
                {supplier.is_active ? 'Active' : 'Inactive'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">External Supplier</span>
            </div>
          </div>
          {canEdit && (
            <button onClick={() => navigate(`/supply-delivery/suppliers/${id}/edit`)}
              className="neu-raised neu-btn px-5 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Edit className="w-4 h-4" /> Edit
            </button>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-700">
          {['overview', 'contacts', 'documents'].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                tab === t
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="neu-raised rounded-2xl p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Registration Number</span><p className="text-slate-800 dark:text-white">{supplier.registration_number || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">VAT Number</span><p className="text-slate-800 dark:text-white">{supplier.vat_number || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Contact Person</span><p className="text-slate-800 dark:text-white">{supplier.contact_person || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Phone</span><p className="text-slate-800 dark:text-white">{supplier.phone || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Email</span><p className="text-slate-800 dark:text-white">{supplier.email || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Lead Time</span><p className="text-slate-800 dark:text-white">{supplier.lead_time_days != null ? `${supplier.lead_time_days} days` : '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Performance Rating</span><p className="text-slate-800 dark:text-white">{supplier.performance_rating != null ? `★ ${supplier.performance_rating}/5` : 'Unrated'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">City / Province</span><p className="text-slate-800 dark:text-white">{[supplier.city, supplier.province].filter(Boolean).join(', ') || '—'}</p></div>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Address</span>
              <p className="text-slate-800 dark:text-white whitespace-pre-line">{supplier.address || '—'}</p>
            </div>
            {supplier.product_categories?.length > 0 && (
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Product Categories</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {supplier.product_categories.map((cat, i) => (
                    <span key={i} className="px-2 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {supplier.delivery_capability && (
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Delivery Capability</span>
                <p className="text-slate-800 dark:text-white whitespace-pre-line">{supplier.delivery_capability}</p>
              </div>
            )}
            {supplier.notes && (
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Notes</span>
                <p className="text-slate-800 dark:text-white whitespace-pre-line">{supplier.notes}</p>
              </div>
            )}
          </motion.div>
        )}

        {/* CONTACTS */}
        {tab === 'contacts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {contacts.length === 0 ? (
              <div className="neu-raised rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
                <User className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                No contacts yet
              </div>
            ) : (
              <div className="neu-raised rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-100 dark:bg-slate-700/50">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Role</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Phone</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Email</th>
                      <th className="text-right px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {contacts.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">
                          {c.name}
                          {c.is_primary && (
                            <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Primary</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{c.role || '—'}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{c.phone || '—'}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{c.email || '—'}</td>
                        <td className="px-4 py-3 text-right">
                          {canEdit && (
                            <button onClick={() => removeContact(c.id)}
                              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Remove">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {canEdit && (
              <div className="neu-raised rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Add Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input placeholder="Name" value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="Role" value={newContact.role}
                    onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="Phone" value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="Email" value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={newContact.is_primary}
                      onChange={(e) => setNewContact({ ...newContact, is_primary: e.target.checked })} className="w-4 h-4 rounded" />
                    Primary contact
                  </label>
                  <button onClick={addContact} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* DOCUMENTS */}
        {tab === 'documents' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {documents.length === 0 ? (
              <div className="neu-raised rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                No documents attached yet
              </div>
            ) : (
              <div className="neu-raised rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-100 dark:bg-slate-700/50">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Document Type</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">URL</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Uploaded</th>
                      <th className="text-right px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {documents.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-3 text-sm text-slate-800 dark:text-white">{d.document_type}</td>
                        <td className="px-4 py-3 text-sm">
                          <a href={d.document_url} target="_blank" rel="noopener noreferrer"
                            className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 truncate">
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span className="truncate max-w-xs">{d.document_url}</span>
                          </a>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {new Date(d.uploaded_at).toLocaleDateString('en-ZA')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {canEdit && (
                            <button onClick={() => removeDocument(d.id)}
                              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Remove">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {canEdit && (
              <div className="neu-raised rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Attach Document (URL)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paste a link to the document (e.g. Tax Clearance, BEE Certificate, Company Registration).
                  File uploads will be added in a later phase.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input placeholder="Document type (e.g. Tax Clearance)" value={newDoc.document_type}
                    onChange={(e) => setNewDoc({ ...newDoc, document_type: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="https://..." value={newDoc.document_url}
                    onChange={(e) => setNewDoc({ ...newDoc, document_url: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 md:col-span-2" />
                </div>
                <div className="flex items-center justify-end">
                  <button onClick={addDocument} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                    <Plus className="w-4 h-4" /> Attach
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  )
}
