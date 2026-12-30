// Shared pricing maths — used by form, detail, PDFs

export function calcLineTotal(quantity, unitPrice, discountPercent = 0) {
  const qty = Number(quantity) || 0
  const price = Number(unitPrice) || 0
  const disc = Number(discountPercent) || 0
  return +(qty * price * (1 - disc / 100)).toFixed(2)
}

export function calcTotals(items, opts = {}) {
  const { discountAmount = 0, deliveryCharge = 0, otherCharges = 0, vatRate = 15 } = opts

  const subtotal = (items || []).reduce((sum, it) => {
    const lineTotal =
      it.line_total != null
        ? Number(it.line_total)
        : calcLineTotal(it.quantity ?? it.quantity_ordered, it.unit_price, it.discount_percent)
    return sum + lineTotal
  }, 0)

  const discount = Number(discountAmount) || 0
  const delivery = Number(deliveryCharge) || 0
  const other = Number(otherCharges) || 0
  const vat = Number(vatRate) || 15

  const taxable = subtotal - discount + delivery + other
  const vatAmount = (taxable * vat) / 100
  const total = taxable + vatAmount

  return {
    subtotal: +subtotal.toFixed(2),
    discount_amount: +discount.toFixed(2),
    delivery_charge: +delivery.toFixed(2),
    other_charges: +other.toFixed(2),
    vat_rate: +vat.toFixed(2),
    vat_amount: +vatAmount.toFixed(2),
    total_amount: +total.toFixed(2),
  }
}

export function formatZAR(amount) {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0)
}

export function formatDateLong(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
