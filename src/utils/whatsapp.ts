import { brand } from '../config/brand'
import { formatInr, type QuoteBreakdown, type QuoteInput } from './pricing'

export function makeOrderId(): string {
  const d = new Date()
  const stamp = [
    d.getFullYear().toString().slice(2),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `SP-${stamp}-${rand}`
}

export function buildOrderMessage(opts: {
  orderId: string
  name: string
  mobile: string
  fileName?: string
  input: QuoteInput
  quote: QuoteBreakdown
  notes?: string
}): string {
  const { orderId, name, mobile, fileName, quote, notes } = opts
  const lines = [
    `*New order — ${brand.name}*`,
    `Order ID: ${orderId}`,
    ``,
    `Name: ${name}`,
    `Mobile: ${mobile}`,
    ``,
    `*Specs*`,
    `Product: ${quote.product.name}`,
    `Size: ${quote.sizeLabel}`,
    `Qty: ${quote.qty} ${quote.product.unitLabel}${quote.qty === 1 ? '' : 's'}`,
    `Material: ${quote.materialLabel}`,
    `Finish: ${quote.laminationLabel}`,
  ]
  if (quote.shapeLabel) lines.push(`Shape: ${quote.shapeLabel}`)
  lines.push(
    `Local delivery: ${opts.input.includeDelivery ? 'Yes' : 'Pickup'}`,
    ``,
    `*Price estimate*`,
    `Per ${quote.product.unitLabel} (incl. GST): ${formatInr(quote.perPieceInclGst)}`,
    `Subtotal + GST: ${formatInr(quote.subtotalBeforeGst + quote.gstAmount)}`,
    `Delivery: ${
      quote.deliveryInr === 0
        ? quote.freeDeliveryApplied
          ? 'Free'
          : '₹0 (pickup)'
        : formatInr(quote.deliveryInr)
    }`,
    `*Total (incl. GST${opts.input.includeDelivery ? ' + delivery' : ''}): ${formatInr(quote.totalInr)}*`,
  )
  if (fileName) lines.push(``, `Artwork file: ${fileName}`)
  if (notes?.trim()) lines.push(``, `Notes: ${notes.trim()}`)
  lines.push(
    ``,
    `Please confirm file check + WhatsApp proof. Same-day or next-day for most jobs after approval & payment. Pay via UPI or bank transfer.`,
  )
  return lines.join('\n')
}

export function whatsappOrderUrl(message: string): string {
  return `https://wa.me/${brand.whatsappE164}?text=${encodeURIComponent(message)}`
}

export function whatsappChatUrl(prefill?: string): string {
  const base = `https://wa.me/${brand.whatsappE164}`
  if (!prefill) return base
  return `${base}?text=${encodeURIComponent(prefill)}`
}
