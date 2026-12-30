import { useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Calculator } from '../components/Calculator'
import { Contacts } from '../components/Contacts'
import { Seo } from '../components/Seo'
import { brand, laminations, materials, products, shapes } from '../config/brand'
import { getPageSeo } from '../data/catalog'
import {
  calculateQuote,
  defaultQuoteInput,
  formatInr,
  parseQuoteParams,
  type QuoteInput,
} from '../utils/pricing'
import {
  buildOrderMessage,
  makeOrderId,
  whatsappOrderUrl,
} from '../utils/whatsapp'

export function Order() {
  const [params] = useSearchParams()
  const fromUrl = parseQuoteParams(params.toString())
  const [input, setInput] = useState<QuoteInput>(
    () => fromUrl ?? defaultQuoteInput('visiting-card'),
  )
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [notes, setNotes] = useState('')
  const [fileName, setFileName] = useState<string | undefined>()
  const [orderId] = useState(() => makeOrderId())
  const [error, setError] = useState<string | null>(null)
  const seo = getPageSeo('/order')

  const quote = useMemo(() => calculateQuote(input), [input])
  const product = products.find((p) => p.id === input.productId)!

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const cleaned = mobile.replace(/\D/g, '')
    if (!name.trim()) {
      setError('Please enter your name.')
      return
    }
    if (cleaned.length < 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    const message = buildOrderMessage({
      orderId,
      name: name.trim(),
      mobile: cleaned.length === 10 ? `+91 ${cleaned}` : mobile.trim(),
      fileName,
      input,
      quote,
      notes,
    })
    window.open(whatsappOrderUrl(message), '_blank', 'noopener,noreferrer')
  }

  // Old sticker links: stickers are now priced per sheet on /instant-price.
  if (params.has('product') && !fromUrl) return <Navigate to="/instant-price" replace />

  return (
    <div className="order-page">
      <Seo title={seo.title} description={seo.description} path="/order" />
      <div className="wrap">
        <p className="eyebrow">Order</p>
        <h1>Send order on WhatsApp</h1>
        <p className="order-lead">
          Confirm specs (pre-filled from the calculator), add your artwork +
          contact, then open WhatsApp with a ready order summary. No online
          payment yet — we&apos;ll confirm proof &amp; pay link on chat.
        </p>
        <p>
          Stickers ya labels chahiye?{' '}
          <a href="/instant-price">Unka daam yahan dekhiye</a>.
        </p>

        <div className="order-layout">
          <form className="order-form" onSubmit={onSubmit} noValidate>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>
              1 · Specs
            </h2>

            <div className="field">
              <label htmlFor="product">Product</label>
              <select
                id="product"
                value={input.productId}
                onChange={(e) =>
                  setInput(
                    defaultQuoteInput(
                      e.target.value as QuoteInput['productId'],
                    ),
                  )
                }
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="material">Material</label>
              <select
                id="material"
                value={input.material}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    material: e.target.value as QuoteInput['material'],
                  }))
                }
              >
                {product.materials.map((m) => (
                  <option key={m} value={m}>
                    {materials[m].label}
                  </option>
                ))}
              </select>
            </div>

            {product.shapes && (
              <div className="field">
                <label htmlFor="shape">Shape</label>
                <select
                  id="shape"
                  value={input.shape}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      shape: e.target.value as QuoteInput['shape'],
                    }))
                  }
                >
                  {product.shapes.map((s) => (
                    <option key={s} value={s}>
                      {shapes[s].label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="size">Size</label>
              <select
                id="size"
                value={input.sizeId}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, sizeId: e.target.value }))
                }
              >
                {product.sizes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="qty">Quantity</label>
              <input
                id="qty"
                type="number"
                min={product.minQty}
                value={input.qty}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    qty: Math.max(
                      product.minQty,
                      Number(e.target.value) || product.minQty,
                    ),
                  }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="lamination">Lamination / finishing</label>
              <select
                id="lamination"
                value={input.lamination}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    lamination: e.target
                      .value as QuoteInput['lamination'],
                  }))
                }
              >
                {product.laminations.map((l) => (
                  <option key={l} value={l}>
                    {laminations[l].label}
                    {product.laminationAddOn[l] > 0
                      ? ` (+₹${product.laminationAddOn[l]}/${product.unitLabel})`
                      : ''}
                  </option>
                ))}
              </select>
            </div>

            <label className="calc-check" style={{ marginBottom: '1rem' }}>
              <input
                type="checkbox"
                checked={input.includeDelivery}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    includeDelivery: e.target.checked,
                  }))
                }
              />
              Local delivery ({brand.deliveryAreas})
            </label>

            <h2 style={{ fontSize: '1.1rem', margin: '0.5rem 0 0.85rem' }}>
              2 · Artwork &amp; contact
            </h2>

            <div className="field">
              <label htmlFor="artwork">Artwork file</label>
              <div className="file-drop">
                <input
                  id="artwork"
                  type="file"
                  accept=".pdf,.ai,.cdr,.png,.jpg,.jpeg"
                  onChange={(e) =>
                    setFileName(e.target.files?.[0]?.name ?? undefined)
                  }
                />
                <p className="muted-note" style={{ margin: '0.5rem 0 0' }}>
                  PDF / AI / CDR / PNG / JPG. We&apos;ll still ask you to send
                  the file on WhatsApp after this step.
                </p>
              </div>
            </div>

            <div className="field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="mobile">Mobile (WhatsApp)</label>
              <input
                id="mobile"
                inputMode="tel"
                autoComplete="tel"
                placeholder="10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="notes">Notes (optional)</label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Pickup time, colour notes, both-side print…"
              />
            </div>

            {error && (
              <p role="alert" style={{ color: 'var(--magenta)', fontWeight: 700 }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-wa" style={{ width: '100%' }}>
              Send order on WhatsApp
            </button>
            <p className="muted-note" style={{ marginTop: '0.75rem' }}>
              Opens WhatsApp (wa.me/919650744197) with order ID {orderId}, specs
              &amp; price. Pay via UPI or bank transfer after proof approval.
            </p>
            <div className="order-contacts">
              <h3>Talk to us</h3>
              <p className="muted-note" style={{ marginTop: 0 }}>
                {brand.addressLines.join(', ')}
              </p>
              <Contacts tone="light" />
            </div>
            <p style={{ marginTop: '1rem' }}>
              <Link to="/#calculator">← Back to calculator</Link>
            </p>
          </form>

          <aside className="order-summary">
            <h2>Order summary</h2>
            <p className="muted-note" style={{ marginTop: 0 }}>
              Order ID: <strong>{orderId}</strong>
            </p>
            <div className="summary-rows">
              <div>
                <span>Product</span>
                <strong>{quote.product.shortName}</strong>
              </div>
              <div>
                <span>Size</span>
                <strong>{quote.sizeLabel}</strong>
              </div>
              <div>
                <span>Qty</span>
                <strong>
                  {quote.qty} {product.unitLabel}
                  {quote.qty === 1 ? '' : 's'}
                </strong>
              </div>
              <div>
                <span>Material</span>
                <strong>{quote.materialLabel}</strong>
              </div>
              <div>
                <span>Finish</span>
                <strong>{quote.laminationLabel}</strong>
              </div>
              {quote.shapeLabel && (
                <div>
                  <span>Shape</span>
                  <strong>{quote.shapeLabel}</strong>
                </div>
              )}
              <div>
                <span>Per {product.unitLabel} (incl. GST)</span>
                <strong>{formatInr(quote.perPieceInclGst)}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>
                  {quote.deliveryInr === 0
                    ? quote.freeDeliveryApplied
                      ? 'Free'
                      : 'Pickup'
                    : formatInr(quote.deliveryInr)}
                </strong>
              </div>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{formatInr(quote.totalInr)}</span>
            </div>
            <p className="muted-note" style={{ marginTop: '0.75rem' }}>
              {brand.gstNote}. Same-day or next-day for most jobs after WhatsApp
              proof approval &amp; payment.
            </p>

            <details style={{ marginTop: '1.25rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                Adjust with full calculator
              </summary>
              <div style={{ marginTop: '1rem' }}>
                <Calculator
                  initial={input}
                  compactActions
                  onChange={setInput}
                />
              </div>
            </details>
          </aside>
        </div>
      </div>
    </div>
  )
}
