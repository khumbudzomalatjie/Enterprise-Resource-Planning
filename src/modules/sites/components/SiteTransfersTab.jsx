import { useState } from 'react'
import { Truck, CheckCircle2, XCircle, ArrowRight, Eye, X } from 'lucide-react'
import useSiteStore from '../store/siteStore'

export default function SiteTransfersTab({ siteId }) {
  const { transfers = [], receiveTransfer, rejectTransfer } = useSiteStore()
  const [filter, setFilter] = useState('all') // all, incoming, outgoing
  const [selectedTransfer, setSelectedTransfer] = useState(null)

  const filteredTransfers = transfers.filter(t => {
    if (filter === 'all') return true
    if (filter === 'incoming') return t.to_site_id === siteId
    if (filter === 'outgoing') return t.from_site_id === siteId
    return true
  })

  const getStatusBadge = (status) => {
    const styles = {
      'Pending': 'bg-amber-100 text-amber-700',
      'Received': 'bg-emerald-100 text-emerald-700',
      'Rejected': 'bg-red-100 text-red-700'
    }
    return styles[status] || 'bg-slate-100 text-slate-700'
  }

  return (
    <div className="space-y-6">
      <div className="neu-raised rounded-3xl p-6 bg-white dark:bg-slate-800">
        <div className="flex justify-between items-center mb-6 border-b pb-2">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-600" /> Transfer History
          </h3>
          <div className="flex gap-2">
            {['all', 'incoming', 'outgoing'].map(f => (
              <button 
                key={f} 
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${filter === f ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredTransfers.length === 0 ? (
          <div className="text-center py-12">
            <Truck className="w-16 h-16 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No transfer records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th className="p-3">Date</th>
                  <th className="p-3">Item</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3">From → To</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransfers.map(t => {
                  const isIncoming = t.to_site_id === siteId
                  const canAction = isIncoming && t.status === 'Pending'
                  
                  return (
                    <tr key={t.id} className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="p-3 text-slate-500 text-xs">{new Date(t.created_at).toLocaleDateString('en-ZA')}</td>
                      <td className="p-3 font-medium">{t.inventory_items?.name || 'Unknown Item'}</td>
                      <td className="p-3 text-center font-bold">{t.quantity} {t.inventory_items?.unit}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={t.from_site_id === siteId ? 'font-bold text-blue-600' : 'text-slate-500'}>
                            {t.from_site?.site_name || 'Unknown'}
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span className={t.to_site_id === siteId ? 'font-bold text-emerald-600' : 'text-slate-500'}>
                            {t.to_site?.site_name || 'Unknown'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusBadge(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => setSelectedTransfer(t)} className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg" title="View Details">
                            <Eye className="w-4 h-4" />
                          </button>
                          {canAction && (
                            <>
                              <button onClick={() => receiveTransfer(t.id, siteId)} className="px-2 py-1 bg-emerald-600 text-white rounded text-xs font-bold hover:bg-emerald-700" title="Receive">
                                <CheckCircle2 className="w-3 h-3 inline mr-1" /> Receive
                              </button>
                              <button onClick={() => rejectTransfer(t.id, siteId)} className="px-2 py-1 bg-red-600 text-white rounded text-xs font-bold hover:bg-red-700" title="Reject">
                                <XCircle className="w-3 h-3 inline mr-1" /> Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✅ NEW: DETAIL MODAL */}
      {selectedTransfer && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4" onClick={() => setSelectedTransfer(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-xl font-bold flex items-center gap-2"><Truck className="w-5 h-5 text-emerald-600" /> Transfer Details</h3>
              <button onClick={() => setSelectedTransfer(null)} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl flex items-center justify-between">
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-1">From</p>
                  <p className="font-bold text-sm">{selectedTransfer.from_site?.site_name}</p>
                </div>
                <ArrowRight className="w-6 h-6 text-emerald-500" />
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-1">To</p>
                  <p className="font-bold text-sm">{selectedTransfer.to_site?.site_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Item</p>
                  <p className="font-semibold text-sm">{selectedTransfer.inventory_items?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Quantity</p>
                  <p className="font-semibold text-sm">{selectedTransfer.quantity} {selectedTransfer.inventory_items?.unit}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Date Initiated</p>
                  <p className="font-semibold text-sm">{new Date(selectedTransfer.created_at).toLocaleString('en-ZA')}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Status</p>
                  <p className={`font-bold text-sm ${selectedTransfer.status === 'Received' ? 'text-emerald-600' : selectedTransfer.status === 'Rejected' ? 'text-red-600' : 'text-amber-600'}`}>{selectedTransfer.status}</p>
                </div>
              </div>

              {selectedTransfer.notes && (
                <div>
                  <p className="text-xs text-slate-500">Notes</p>
                  <p className="text-sm bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg italic">"{selectedTransfer.notes}"</p>
                </div>
              )}
            </div>

            <button onClick={() => setSelectedTransfer(null)} className="w-full mt-6 py-2 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
