import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../../components/Navbar'
import useThemeStore from '../../../store/themeStore'
import useAuthStore from '../../../store/authStore'
import { customerApi } from '../api/customerApi'
import { USER_ROLES } from '../../../types/authTypes'
import toast from 'react-hot-toast'
import {
  ChevronRight, Sparkles, Sun, Moon, Building2, Edit,
  Plus, Trash2, User, MapPin, Mail, Phone
} from 'lucide-react'

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()
  const { profile } = useAuthStore()

  const canEdit = [USER_ROLES.SUPER_ADMIN, USER_ROLES.OPERATIONS_MANAGER, USER_ROLES.SALES_AGENT]
    .includes(profile?.role)

  const [customer, setCustomer] = useState(null)
  const [contacts, setContacts] = useState([])
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')

  // inline add forms
  const [newContact, setNewContact] = useState({ name: '', role: '', phone: '', email: '', is_primary: false })
  const [newAddress, setNewAddress] = useState({ label: '', address: '', city: '', province: '', postal_code: '', is_default: false })
  const [busy, setBusy] = useState(false)

  useEffect(() => { loadAll() }, [id])

  const loadAll = async () => {
    setLoading(true)
    const [cust, conts, adrs] = await Promise.all([
      customerApi.getCustomer(id),
      customerApi.listContacts(id),
      customerApi.listAddresses(id),
    ])
    if (cust.error) {
      toast.error('Customer not found')
      navigate('/supply-delivery/customers')
      return
    }
    setCustomer(cust.data)
    setContacts(conts.data || [])
    setAddresses(adrs.data || [])
    setLoading(false)
  }

  const addContact = async () => {
    if (!newContact.name.trim()) { toast.error('Contact name required'); return }
    setBusy(true)
    const { error } = await customerApi.addContact({
      customer_id: id,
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
    const { data } = await customerApi.listContacts(id)
    setContacts(data || [])
  }

  const removeContact = async (contactId) => {
    const { error } = await customerApi.deleteContact(contactId)
    if (error) { toast.error(error.message); return }
    toast.success('Contact removed')
    setContacts((cs) => cs.filter((c) => c.id !== contactId))
  }

  const addAddress = async () => {
    if (!newAddress.label.trim() || !newAddress.address.trim()) {
      toast.error('Label and address are required'); return
    }
    setBusy(true)
    const { error } = await customerApi.addAddress({
      customer_id: id,
      label: newAddress.label.trim(),
      address: newAddress.address.trim(),
      city: newAddress.city.trim() || null,
      province: newAddress.province.trim() || null,
      postal_code: newAddress.postal_code.trim() || null,
      is_default: newAddress.is_default,
    })
    setBusy(false)
    if (error) { toast.error(error.message); return }
    toast.success('Address added')
    setNewAddress({ label: '', address: '', city: '', province: '', postal_code: '', is_default: false })
    const { data } = await customerApi.listAddresses(id)
    setAddresses(data || [])
  }

  const removeAddress = async (addressId) => {
    const { error } = await customerApi.deleteAddress(addressId)
    if (error) { toast.error(error.message); return }
    toast.success('Address removed')
    setAddresses((as) => as.filter((a) => a.id !== addressId))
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
          <Link to="/supply-delivery/customers" className="text-slate-500 hover:text-emerald-600 dark:text-slate-400">Customers</Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-800 dark:text-white font-medium">{customer.company_name}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <Building2 className="w-8 h-8 text-emerald-600" />
              {customer.company_name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                customer.account_status === 'active'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : customer.account_status === 'on_hold'
                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
              }`}>
                {customer.account_status?.replace('_', ' ')}
              </span>
              {customer.customer_category && (
                <span className="text-xs text-slate-500 dark:text-slate-400">{customer.customer_category}</span>
              )}
            </div>
          </div>
          {canEdit && (
            <button onClick={() => navigate(`/supply-delivery/customers/${id}/edit`)}
              className="neu-raised neu-btn px-5 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Edit className="w-4 h-4" /> Edit
            </button>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-700">
          {['overview', 'contacts', 'addresses'].map((t) => (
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
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Registration Number</span><p className="text-slate-800 dark:text-white">{customer.registration_number || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">VAT Number</span><p className="text-slate-800 dark:text-white">{customer.vat_number || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Contact Person</span><p className="text-slate-800 dark:text-white">{customer.contact_person || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Phone</span><p className="text-slate-800 dark:text-white">{customer.phone || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Email</span><p className="text-slate-800 dark:text-white">{customer.email || '—'}</p></div>
              <div><span className="text-xs text-slate-500 dark:text-slate-400">Payment Terms</span><p className="text-slate-800 dark:text-white">{customer.payment_terms_days} days</p></div>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Billing Address</span>
              <p className="text-slate-800 dark:text-white whitespace-pre-line">{customer.billing_address || '—'}</p>
            </div>
            {customer.notes && (
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Notes</span>
                <p className="text-slate-800 dark:text-white whitespace-pre-line">{customer.notes}</p>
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

        {/* ADDRESSES */}
        {tab === 'addresses' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {addresses.length === 0 ? (
              <div className="neu-raised rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
                <MapPin className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                No addresses yet
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div key={a.id} className="neu-raised rounded-2xl p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-slate-800 dark:text-white">
                          {a.label}
                          {a.is_default && (
                            <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Default</span>
                          )}
                        </h3>
                      </div>
                      {canEdit && (
                        <button onClick={() => removeAddress(a.id)}
                          className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 transition-colors" title="Remove">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line">{a.address}</p>
                    {(a.city || a.province || a.postal_code) && (
                      <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
                        {[a.city, a.province, a.postal_code].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {canEdit && (
              <div className="neu-raised rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Add Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input placeholder="Label (e.g. Head Office, Delivery Site 1)" value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 md:col-span-2" />
                  <textarea placeholder="Street address" rows={2} value={newAddress.address}
                    onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300 md:col-span-2" />
                  <input placeholder="City" value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="Province" value={newAddress.province}
                    onChange={(e) => setNewAddress({ ...newAddress, province: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                  <input placeholder="Postal code" value={newAddress.postal_code}
                    onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })}
                    className="px-3 py-2 neu-inset rounded-lg text-sm text-slate-700 dark:text-slate-300" />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={newAddress.is_default}
                      onChange={(e) => setNewAddress({ ...newAddress, is_default: e.target.checked })} className="w-4 h-4 rounded" />
                    Default delivery address
                  </label>
                  <button onClick={addAddress} disabled={busy}
                    className="neu-raised neu-btn px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                    <Plus className="w-4 h-4" /> Add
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
