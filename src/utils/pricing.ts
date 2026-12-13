import {
  gstRate,
  laminations,
  materials,
  products,
  shapes,
  type LaminationId,
  type MaterialId,
  type ProductConfig,
  type ProductId,
  type ShapeId,
} from '../config/brand'

export interface QuoteInput {
  productId: ProductId
  material: MaterialId
  lamination: LaminationId
  shape?: ShapeId
  sizeId: string
  qty: number
  includeDelivery: boolean
}

export interface QuoteBreakdown {
  product: ProductConfig
  sizeLabel: string
  materialLabel: string
  laminationLabel: string
  shapeLabel?: string
  qty: number
  unitBase: number
  unitLamination: number
  shapeMultiplier: number
  unitBeforeGst: number
  subtotalBeforeGst: number
  gstAmount: number
  deliveryInr: number
  /** One final number including GST + delivery */
  totalInr: number
  /** Per-piece (or per-sheet) rate including GST, excluding delivery */
  perPieceInclGst: number
  freeDeliveryApplied: boolean
  isPlaceholderRates: true
}

function unitForQty(breaks: { minQty: number; unitInr: number }[], qty: number) {
  const sorted = [...breaks].sort((a, b) => a.minQty - b.minQty)
  let unit = sorted[0]?.unitInr ?? 0
  for (const b of sorted) {
    if (qty >= b.minQty) unit = b.unitInr
  }
  return unit
}

/**
 * Ensures ordering more never costs less in total (before GST/delivery).
 * If a higher qty would somehow undercut a lower qty total, clamp upward.
 */
function enforceMonotonicTotal(
  qty: number,
  unitBeforeGst: number,
  breaks: { minQty: number; unitInr: number }[],
  laminationAddOn: number,
  shapeMultiplier: number,
): number {
  let subtotal = qty * unitBeforeGst
  const checkpoints = new Set<number>([
    ...breaks.map((b) => b.minQty),
    qty,
  ])
  for (const q of checkpoints) {
    if (q >= qty || q < 1) continue
    const u =
      (unitForQty(breaks, q) + laminationAddOn) * shapeMultiplier
    const lowerTotal = q * u
    if (subtotal + 0.001 < lowerTotal) {
      subtotal = lowerTotal
    }
  }
  return subtotal
}

export function getProduct(id: ProductId): ProductConfig {
  const p = products.find((x) => x.id === id)
  if (!p) throw new Error(`Unknown product: ${id}`)
  return p
}

export function calculateQuote(input: QuoteInput): QuoteBreakdown {
  const product = getProduct(input.productId)
  const qty = Math.max(product.minQty, Math.floor(input.qty) || product.minQty)
  const breaks = product.baseBreaks[input.material]
  if (!breaks?.length) {
    throw new Error(`No rates for material ${input.material}`)
  }

  const size =
    product.sizes.find((s) => s.id === input.sizeId) ?? product.sizes[0]
  const unitBase = unitForQty(breaks, qty)
  const unitLamination = product.laminationAddOn[input.lamination] ?? 0
  const shapeMultiplier =
    input.shape && product.shapeMultiplier
      ? (product.shapeMultiplier[input.shape] ?? 1)
      : 1

  // Size area factor vs default size (keeps small sizes cheaper on die-cuts)
  const defaultSize =
    product.sizes.find((s) => s.id === product.defaultSizeId) ?? product.sizes[0]
  const defaultArea = defaultSize.widthIn * defaultSize.heightIn
  const area = size.widthIn * size.heightIn
  const areaFactor =
    product.id === 'sheet-sticker' || product.id === 'visiting-card'
      ? 1
      : Math.max(0.55, Math.min(2.8, area / defaultArea))

  const unitBeforeGst =
    (unitBase * areaFactor + unitLamination) * shapeMultiplier

  const subtotalBeforeGst = enforceMonotonicTotal(
    qty,
    unitBeforeGst,
    breaks.map((b) => ({
      minQty: b.minQty,
      unitInr: (b.unitInr * areaFactor + unitLamination) * shapeMultiplier,
    })),
    0,
    1,
  )

  const gstAmount = subtotalBeforeGst * gstRate
  const goodsInclGst = subtotalBeforeGst + gstAmount

  let deliveryInr = 0
  let freeDeliveryApplied = false
  if (input.includeDelivery) {
    if (goodsInclGst >= product.freeDeliveryAboveInr) {
      deliveryInr = 0
      freeDeliveryApplied = true
    } else {
      deliveryInr = product.localDeliveryInr
    }
  }

  const totalInr = roundMoney(goodsInclGst + deliveryInr)
  const perPieceInclGst = roundMoney(goodsInclGst / qty)

  return {
    product,
    sizeLabel: size.label,
    materialLabel: materials[input.material].label,
    laminationLabel: laminations[input.lamination].label,
    shapeLabel: input.shape ? shapes[input.shape].label : undefined,
    qty,
    unitBase: roundMoney(unitBase * areaFactor),
    unitLamination,
    shapeMultiplier,
    unitBeforeGst: roundMoney(unitBeforeGst),
    subtotalBeforeGst: roundMoney(subtotalBeforeGst),
    gstAmount: roundMoney(gstAmount),
    deliveryInr,
    totalInr,
    perPieceInclGst,
    freeDeliveryApplied,
    isPlaceholderRates: true,
  }
}

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

export function formatInr(n: number): string {
  const rounded = roundMoney(n)
  const hasPaise = Math.round(rounded * 100) % 100 !== 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rounded)
}

export function defaultQuoteInput(productId: ProductId = 'diecut-sticker'): QuoteInput {
  const p = getProduct(productId)
  return {
    productId,
    material: p.defaultMaterial,
    lamination: p.defaultLamination,
    shape: p.defaultShape,
    sizeId: p.defaultSizeId,
    qty: p.defaultQty,
    includeDelivery: true,
  }
}

export function serializeQuote(input: QuoteInput): string {
  const params = new URLSearchParams()
  params.set('product', input.productId)
  params.set('material', input.material)
  params.set('lamination', input.lamination)
  if (input.shape) params.set('shape', input.shape)
  params.set('size', input.sizeId)
  params.set('qty', String(input.qty))
  params.set('delivery', input.includeDelivery ? '1' : '0')
  return params.toString()
}

export function parseQuoteParams(search: string): QuoteInput | null {
  const params = new URLSearchParams(search)
  const productId = params.get('product') as ProductId | null
  if (!productId || !products.some((p) => p.id === productId)) return null
  const p = getProduct(productId)
  const material = (params.get('material') as MaterialId) || p.defaultMaterial
  const lamination =
    (params.get('lamination') as LaminationId) || p.defaultLamination
  const shapeParam = params.get('shape') as ShapeId | null
  const sizeId = params.get('size') || p.defaultSizeId
  const qty = Number(params.get('qty')) || p.defaultQty
  const includeDelivery = params.get('delivery') !== '0'
  return {
    productId,
    material: p.materials.includes(material) ? material : p.defaultMaterial,
    lamination: p.laminations.includes(lamination)
      ? lamination
      : p.defaultLamination,
    shape:
      shapeParam && p.shapes?.includes(shapeParam)
        ? shapeParam
        : p.defaultShape,
    sizeId: p.sizes.some((s) => s.id === sizeId) ? sizeId : p.defaultSizeId,
    qty: Math.max(p.minQty, qty),
    includeDelivery,
  }
}
