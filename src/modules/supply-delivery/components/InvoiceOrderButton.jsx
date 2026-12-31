import { useNavigate } from 'react-router-dom'
import { Receipt } from 'lucide-react'

export default function InvoiceOrderButton({ order }) {
  const navigate = useNavigate()

  if (!order) return null

  const eligibleStatuses = ['delivered', 'closed', 'partially_delivered']
  if (!eligibleStatuses.includes(order.status)) return null

  return (
    <button
      onClick={() => navigate('/supply-delivery/invoices/new')}
      className="neu-raised px-4 py-2 rounded-lg bg-[#0D5F89] text-white flex items-center gap-2"
      title="Generate an invoice for this order"
    >
      <Receipt className="w-4 h-4" /> Invoice this order
    </button>
  )
}
