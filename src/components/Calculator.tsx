import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  brand,
  laminations,
  materials,
  products,
  shapes,
  type LaminationId,
  type MaterialId,
  type ProductId,
  type ShapeId,
} from '../config/brand'
import {
  calculateQuote,
  defaultQuoteInput,
  formatInr,
  serializeQuote,
  type QuoteInput,
} from '../utils/pricing'

interface CalculatorProps {
  initial?: Partial<QuoteInput>
  compactActions?: boolean
  onChange?: (input: QuoteInput) => void
}

export function Calculator({
  initial,
  compactActions = false,
  onChange,
}: CalculatorProps) {
  const [input, setInput] = useState<QuoteInput>(() => ({
    ...defaultQuoteInput(initial?.productId ?? 'diecut-sticker'),
    ...initial,
  }))

  const product = products.find((p) => p.id === input.productId)!

  const quote = useMemo(() => {
    try {
      return calculateQuote(input)
    } catch {
      return null
    }
  }, [input])

  function update(patch: Partial<QuoteInput>) {
    setInput((prev) => {
      let next: QuoteInput = { ...prev, ...patch }

      if (patch.productId && patch.productId !== prev.productId) {
        const p = products.find((x) => x.id === patch.productId)!
        next = {
          ...defaultQuoteInput(p.id),
          includeDelivery: prev.includeDelivery,
        }
      }

      if (patch.material) {
        const p = products.find((x) => x.id === next.productId)!
        if (!p.materials.includes(patch.material)) {
          next.material = p.defaultMaterial
        }
      }

      onChange?.(next)
      return next
    })
  }

  const shapeClass =
    input.shape === 'circle'
      ? 'is-circle'
      : input.shape === 'rounded'
        ? 'is-rounded'
        : input.shape === 'diecut'
          ? 'is-diecut'
          : 'is-rect'

  const orderHref = `/order?${serializeQuote(input)}`

  return (
    <div className="calc-layout">
      <div className="calc-intro">
        <p className="eyebrow">Instant price</p>
        <h2>Pick it. See it. Price it.</h2>
        <p>
          Every change re-prices from live placeholder rates — one final number
          with GST{input.includeDelivery ? ' + local delivery' : ''}. No login.
          No “call for price”. No fake MRP slash-outs.
        </p>
        <div className="calc-preview" aria-live="polite">
          <div className={`calc-preview__shape ${shapeClass}`}>
            {quote?.sizeLabel ?? '—'}
            <br />
            {(quote?.materialLabel ?? '').toUpperCase()}
          </div>
          <p className="muted-note" style={{ marginTop: '0.75rem' }}>
            Live preview · {product.shortName}
          </p>
        </div>
      </div>

      <div className="calc-panel">
        <div className="calc-step">
          <div className="calc-step__label">
            <span>
              <span className="calc-step__num">1</span>
              Product
            </span>
          </div>
          <div className="option-row" role="group" aria-label="Product">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                className="option-chip"
                aria-pressed={input.productId === p.id}
                onClick={() => update({ productId: p.id as ProductId })}
              >
                <span className="option-chip__title">{p.shortName}</span>
                <span className="option-chip__hint">{p.fromPriceLabel}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="calc-step">
          <div className="calc-step__label">
            <span>
              <span className="calc-step__num">2</span>
              Material
            </span>
          </div>
          <div className="option-row" role="group" aria-label="Material">
            {product.materials.map((id) => (
              <button
                key={id}
                type="button"
                className="option-chip"
                aria-pressed={input.material === id}
                onClick={() => update({ material: id as MaterialId })}
              >
                <span className="option-chip__title">
                  {materials[id].label}
                </span>
                <span className="option-chip__hint">{materials[id].hint}</span>
              </button>
            ))}
          </div>
        </div>

        {product.shapes && (
          <div className="calc-step">
            <div className="calc-step__label">
              <span>
                <span className="calc-step__num">3</span>
                Shape
              </span>
            </div>
            <div className="option-row" role="group" aria-label="Shape">
              {product.shapes.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="option-chip"
                  aria-pressed={input.shape === id}
                  onClick={() => update({ shape: id as ShapeId })}
                >
                  <span className="option-chip__title">{shapes[id].label}</span>
                  <span className="option-chip__hint">{shapes[id].hint}</span>
                </button>
              ))}
            </div>
            <p className="addon-note">
              Straight corners are standard. Rounded corners +20%. Custom
              die-cut +15% — shown in the total, not buried later.
            </p>
          </div>
        )}

        <div className="calc-step">
          <div className="calc-step__label">
            <span>
              <span className="calc-step__num">
                {product.shapes ? 4 : 3}
              </span>
              Size
            </span>
          </div>
          <div className="option-row" role="group" aria-label="Size">
            {product.sizes.map((s) => (
              <button
                key={s.id}
                type="button"
                className="option-chip compact"
                aria-pressed={input.sizeId === s.id}
                onClick={() => update({ sizeId: s.id })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="calc-step">
          <div className="calc-step__label">
            <span>
              <span className="calc-step__num">
                {product.shapes ? 5 : 4}
              </span>
              Quantity
            </span>
            <span className="muted-note">Min {product.minQty}</span>
          </div>
          <div className="qty-row">
            {product.quantities.map((q) => (
              <button
                key={q}
                type="button"
                className="option-chip compact"
                aria-pressed={input.qty === q}
                onClick={() => update({ qty: q })}
              >
                {q >= 1000 ? `${q / 1000}k` : q}
              </button>
            ))}
            {product.allowCustomQty && (
              <label className="sr-only" htmlFor="custom-qty">
                Custom quantity
              </label>
            )}
            {product.allowCustomQty && (
              <input
                id="custom-qty"
                className="qty-input"
                type="number"
                min={product.minQty}
                step={1}
                value={input.qty}
                onChange={(e) =>
                  update({
                    qty: Math.max(
                      product.minQty,
                      Number(e.target.value) || product.minQty,
                    ),
                  })
                }
              />
            )}
          </div>
        </div>

        <div className="calc-step">
          <div className="calc-step__label">
            <span>
              <span className="calc-step__num">
                {product.shapes ? 6 : 5}
              </span>
              Lamination / finishing
            </span>
          </div>
          <div className="option-row" role="group" aria-label="Lamination">
            {product.laminations.map((id) => {
              const add = product.laminationAddOn[id]
              return (
                <button
                  key={id}
                  type="button"
                  className="option-chip"
                  aria-pressed={input.lamination === id}
                  onClick={() => update({ lamination: id as LaminationId })}
                >
                  <span className="option-chip__title">
                    {laminations[id].label}
                  </span>
                  <span className="option-chip__hint">
                    {laminations[id].hint}
                    {add > 0 ? ` · +₹${add}/${product.unitLabel}` : ''}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="calc-step">
          <label className="calc-check">
            <input
              type="checkbox"
              checked={input.includeDelivery}
              onChange={(e) => update({ includeDelivery: e.target.checked })}
            />
            Include local delivery ({brand.deliveryAreas})
          </label>
          <p className="addon-note">
            Delivery {formatInr(product.localDeliveryInr)} — free above{' '}
            {formatInr(product.freeDeliveryAboveInr)} goods total. Or uncheck
            for pickup.
          </p>
        </div>

        {quote && (
          <div className="calc-total" aria-live="polite">
            <div className="calc-total__top">
              <div>
                <div className="calc-total__label">
                  Final total · GST
                  {input.includeDelivery ? ' + delivery' : ''} included
                </div>
                <div className="calc-total__amount">
                  {formatInr(quote.totalInr)}
                </div>
              </div>
              <span className="badge-placeholder">Placeholder rates</span>
            </div>
            <div className="calc-total__per">
              {formatInr(quote.perPieceInclGst)} per {product.unitLabel}{' '}
              (incl. GST
              {input.includeDelivery ? ', before delivery line' : ''})
            </div>
            <div className="calc-total__meta">
              <span>
                Goods + GST: {formatInr(quote.subtotalBeforeGst + quote.gstAmount)}
              </span>
              <span>
                Delivery:{' '}
                {quote.deliveryInr === 0
                  ? quote.freeDeliveryApplied
                    ? 'Free'
                    : '₹0 (pickup)'
                  : formatInr(quote.deliveryInr)}
              </span>
              <span>{brand.gstNote}</span>
              <span>
                Price breaks: ordering more never lowers your total. Add-ons
                visible above.
              </span>
            </div>
            {!compactActions && (
              <div className="calc-total__actions">
                <Link className="btn btn-primary" to={orderHref}>
                  Continue to order
                </Link>
                <a className="btn btn-secondary" href="#how">
                  See how it works
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
