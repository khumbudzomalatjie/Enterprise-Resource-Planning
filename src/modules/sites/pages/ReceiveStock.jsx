import { useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/Navbar'
import useSiteStore from '../store/siteStore'
import useThemeStore from '../../../store/themeStore'
import { Truck, ArrowLeft, CheckCircle2, XCircle, Clock } from 'lucide-react'

export default function ReceiveStock() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { selectedSite, fetchSite, transfers, fetchTransfers, receiveTransfer, rejectTransfer, loading } = useSiteStore()
  const { isDark } = useThemeStore()

  useEffect(() => {
    if (id) {
      fetchSite(id)
      fetchTransfers(id)
    }
  }, [id])

  // Filter for pending transfers ONLY for this site
  const pendingTransfers = (transfers || []).filter(t => t.to_site_id === id && t.status === 'Pending')

  const handleReceive = async (transferId) => {
    await receiveTransfer(transferId, id)
  }

  const handleReject = async (transferId) => {
    if (window.confirm('Are you sure you want to reject this transfer?')) {
      await rejectTransfer(transferId, id)
    }
  }

  if (loading || !selectedSite) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 font-['Inter'] ${isDark ? 'dark' : ''}`}>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-8 pb-16">
        
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Link to={`/sites/${id}`} className="text-slate-500 hover:text-emerald-600">{selectedSite.site_name}</Link>
          <span className="text-slate-400">/</span>
          <span className="font-medium">Receive Stock</span>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" /> Receive Stock
            </h1>
            <p className="text-slate-500 mt-2">Review incoming transfers for <strong>{selectedSite.site_name}</strong>.</p>
          </div>
          <button onClick={() => navigate(`/sites/${id}`)} className="px-4 py-2 text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        {pendingTransfers.length === 0 ? (
          <div className="neu-raised rounded-3xl p-12 bg-white dark:bg-slate-800 text-center">
            <CheckCircle2 className="w-16 h-16 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">All Caught Up!</h3>
            <p className="text-slate-500">There are no pending transfers to receive at this site.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingTransfers.map(t => (
              <div key={t.id} className="neu-raised rounded-2xl p-6 bg-white dark:bg-slate-800 border-l-4 border-amber-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                    <span className="text-xs text-slate-400">Ref: {t.id.split('-')[0]}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                    {t.quantity} {t.inventory_items?.unit} of {t.inventory_items?.name}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    From: <strong>{t.from_site?.site_name}</strong>
                  </p>
                  {t.notes && <p className="text-xs text-slate-400 mt-1 italic">"{t.notes}"</p>}
                </div>
                
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => handleReceive(t.id)} className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Receive
                  </button>
                  <button onClick={() => handleReject(t.id)} className="flex-1 md:flex-none px-4 py-2 bg-red-100 text-red-700 rounded-xl font-bold hover:bg-red-200 flex items-center justify-center gap-2">
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  )
}
