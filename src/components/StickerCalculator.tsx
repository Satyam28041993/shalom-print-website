import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { sheetPrint, type SheetMaterialId } from '../config/brand'
import {
  artFor,
  ArtworkError,
  loadArtwork,
  type Artwork,
  type CutShape,
} from '../utils/artwork'
import {
  downloadQuotation,
  downloadSheetImage,
  downloadSheetPdf,
} from '../utils/downloads'
import type { SheetView } from '../utils/drawSheet'
import { formatInr } from '../utils/pricing'
import { layoutOnSheet, MM_PER, quoteSheets, type SizeUnit } from '../utils/sheetQuote'
import { makeOrderId, whatsappChatUrl, whatsappOrderUrl } from '../utils/whatsapp'
import { SheetPreview } from './SheetPreview'

const UNITS: SizeUnit[] = ['inch', 'cm', 'mm']
const QUICK_QTY = [100, 500, 1000]
const MAX_QTY = 1_000_000
const LOW_DPI = 150
/** Faint example shown on the sheet until a size is typed */
const SAMPLE = { w: 2 * MM_PER.inch, h: 3 * MM_PER.inch }
const SAMPLE_VIEW: SheetView = {
  layout: layoutOnSheet(SAMPLE.w, SAMPLE.h)!,
  widthMm: SAMPLE.w,
  heightMm: SAMPLE.h,
  sizeText: '',
  shape: 'rect',
  art: null,
}

const SHAPES: { id: CutShape; label: string }[] = [
  { id: 'rect', label: 'Straight cut' },
  { id: 'circle', label: 'Round' },
  { id: 'custom', label: 'Shape of the design' },
]

const GUESS_TEXT: Record<CutShape, string> = {
  rect: 'Your design looks rectangular. Cut it straight?',
  circle: 'Your design looks round. Cut it round?',
  custom: 'Your design has its own shape. Cut along that shape?',
}

const num = (n: number) => n.toLocaleString('en-IN')
const trim = (n: number) => String(Math.round(n * 100) / 100)
const parse = (s: string) => {
  const n = Number(s.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** Size that keeps the design's proportions inside the size asked for. */
function matchingSize(w: number, h: number, ratio: number) {
  // Design is the same size, only turned: swap instead of shrinking.
  if (Math.abs(ratio / (h / w) - 1) <= 0.05) return { w: h, h: w }
  return w / h > ratio ? { w: h * ratio, h } : { w, h: w / ratio }
}

function Step({
  n,
  title,
  note,
  open,
  done,
  children,
}: {
  n: number
  title: string
  note?: string
  open: boolean
  done: boolean
  children: ReactNode
}) {
  return (
    <fieldset className={`ask${open ? '' : ' is-locked'}`}>
      <legend>
        <span className={`ask__num${done ? ' is-done' : ''}`} aria-hidden="true">
          {done ? '✓' : n}
        </span>
        {title}
        {note && <small>{note}</small>}
      </legend>
      {open && <div className="ask__body">{children}</div>}
    </fieldset>
  )
}

export function StickerCalculator({ heading: Heading = 'h2' }: { heading?: 'h1' | 'h2' }) {
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [unit, setUnit] = useState<SizeUnit>('inch')
  const [qtyText, setQtyText] = useState('')
  const [materialId, setMaterialId] = useState<SheetMaterialId>('paper')
  const [laminated, setLaminated] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [art, setArt] = useState<Artwork | null>(null)
  const [pdfPage, setPdfPage] = useState(1)
  const [shape, setShape] = useState<CutShape>('rect')
  const [keepSize, setKeepSize] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fileError, setFileError] = useState('')
  const [customer, setCustomer] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState(false)
  const [orderId] = useState(makeOrderId)
  const latestLoad = useRef(0)

  const w = parse(width)
  const h = parse(height)
  const wMm = w * MM_PER[unit]
  const hMm = h * MM_PER[unit]
  const hasSize = w > 0 && h > 0
  const tooSmall = hasSize && Math.min(wMm, hMm) < sheetPrint.minSideMm
  const layout = hasSize && !tooSmall ? layoutOnSheet(wMm, hMm) : null
  const tooBig = hasSize && !tooSmall && !layout

  const qty = Math.min(MAX_QTY, Math.floor(parse(qtyText)))
  const material = sheetPrint.materials.find((m) => m.id === materialId)!
  const withLamination = laminated && material.laminatedRate !== null
  const quote = layout && qty > 0 ? quoteSheets(layout, qty, material, withLamination) : null
  const sizeText = `${trim(w)} × ${trim(h)} ${unit}`

  const artCanvas = art ? artFor(art, shape) : null
  const ratio = artCanvas ? artCanvas.width / artCanvas.height : 0
  const mismatch = !!layout && ratio > 0 && Math.abs(ratio / (w / h) - 1) > 0.05
  const suggested = mismatch ? matchingSize(w, h, ratio) : null
  const dpi =
    artCanvas && art?.sourceScale && layout
      ? (artCanvas.width * art.sourceScale) /
        (Math.min(wMm, hMm * ratio) / MM_PER.inch)
      : null

  async function openFile(next: File, page = 1) {
    const id = ++latestLoad.current
    setLoading(true)
    setFileError('')
    try {
      const loaded = await loadArtwork(next, page)
      if (id !== latestLoad.current) return
      setFile(next)
      setArt(loaded)
      setPdfPage(page)
      setShape(loaded.guess)
      setKeepSize(false)
    } catch (err) {
      if (id !== latestLoad.current) return
      setFileError(
        err instanceof ArtworkError
          ? err.message
          : 'The file didn’t open. Please try again.',
      )
    } finally {
      if (id === latestLoad.current) setLoading(false)
    }
  }

  function removeFile() {
    latestLoad.current++
    setFile(null)
    setArt(null)
    setShape('rect')
    setFileError('')
    setLoading(false)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    const dropped = e.dataTransfer.files[0]
    if (dropped) void openFile(dropped)
  }

  const view: SheetView | null = layout
    ? { layout, widthMm: wMm, heightMm: hMm, sizeText, shape, art }
    : null
  const paper = `${material.name}${withLamination ? ' with lamination' : ''}`
  const shapeLabel = SHAPES.find((s) => s.id === shape)!.label

  async function download(id: string, run: () => Promise<void>) {
    setBusy(id)
    setDownloadError(false)
    try {
      await run()
    } catch {
      setDownloadError(true)
    } finally {
      setBusy(null)
    }
  }

  const orderMessage = quote
    ? [
        `Hello! I would like to order stickers.`,
        ``,
        `Order ID: ${orderId}`,
        ...(customer.trim() ? [`Name: ${customer.trim()}`] : []),
        `Size: ${sizeText}`,
        `Quantity: ${num(qty)}`,
        `Paper: ${paper}`,
        ...(art ? [`Cutting: ${shapeLabel}`] : []),
        ``,
        `Sheets: ${num(quote.sheets)} (${sheetPrint.sheetLabel}, ${layout!.perSheet} per sheet)`,
        `Total without GST: ${formatInr(quote.total)} (${num(quote.sheets)} × ₹${quote.rate})`,
        ``,
        art
          ? `Design file: ${art.fileName}${art.pdfPages > 1 ? ` (page ${pdfPage})` : ''}. I am sending it in this chat.`
          : `I will send the design in this chat.`,
      ].join('\n')
    : ''

  return (
    <div className="sheet-calc">
      <div className="sheet-calc__head">
        <p className="eyebrow">Sticker price</p>
        <Heading>Enter your size. See your price.</Heading>
        <p>Tell us what you need, just like you would at our counter.</p>
      </div>

      <div className="sheet-calc__steps">
        <Step n={1} title="What size is one sticker?" open done={!!layout}>
          <div className="ask__size">
            <label>
              <span>Width</span>
              <input
                id="sticker-width"
                inputMode="decimal"
                autoComplete="off"
                placeholder="2"
                value={width}
                onChange={(e) => {
                  setWidth(e.target.value)
                  setKeepSize(false)
                }}
              />
            </label>
            <span className="ask__times" aria-hidden="true">
              ×
            </span>
            <label>
              <span>Height</span>
              <input
                id="sticker-height"
                inputMode="decimal"
                autoComplete="off"
                placeholder="3"
                value={height}
                onChange={(e) => {
                  setHeight(e.target.value)
                  setKeepSize(false)
                }}
              />
            </label>
            <div className="ask__units" role="group" aria-label="Unit">
              {UNITS.map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnit(u)}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          {tooSmall && (
            <p className="ask__note is-warn" role="alert">
              That is too small to cut. Please use at least 1 cm on each side.
            </p>
          )}
          {tooBig && (
            <p className="ask__note is-warn" role="alert">
              This is bigger than our sheet.{' '}
              <a
                href={whatsappChatUrl(`Hello! I need a print in ${sizeText} size.`)}
                target="_blank"
                rel="noreferrer"
              >
                Ask us on WhatsApp
              </a>{' '}
              and we will find a way.
            </p>
          )}
        </Step>

        <Step
          n={2}
          title="How many do you need?"
          open={!!layout || qty > 0}
          done={qty > 0}
        >
          <div className="ask__row">
            <input
              id="sticker-qty"
              className="ask__qty"
              inputMode="numeric"
              autoComplete="off"
              placeholder="1000"
              aria-label="Number of stickers"
              value={qtyText}
              onChange={(e) => setQtyText(e.target.value.replace(/\D/g, ''))}
            />
            {QUICK_QTY.map((q) => (
              <button
                key={q}
                type="button"
                className="option-chip compact"
                aria-pressed={qty === q}
                onClick={() => setQtyText(String(q))}
              >
                {num(q)}
              </button>
            ))}
          </div>
        </Step>

        <Step
          n={3}
          title="Which paper?"
          note="Rates per sheet, without GST"
          open={!!quote}
          done={!!quote}
        >
          <div className="ask__materials">
            {sheetPrint.materials.map((m) => (
              <button
                key={m.id}
                type="button"
                className="paper-card"
                aria-pressed={m.id === materialId}
                onClick={() => setMaterialId(m.id)}
              >
                <span className={`paper-card__swatch is-${m.id}`} aria-hidden="true" />
                <span className="paper-card__text">
                  <strong>{m.name}</strong>
                  <span>{m.hint}</span>
                </span>
                <span className="paper-card__rate">
                  ₹{(laminated ? m.laminatedRate : null) ?? m.rate}
                </span>
              </button>
            ))}
          </div>
          {material.laminatedRate !== null && (
            <label className="calc-check ask__lam">
              <input
                type="checkbox"
                checked={laminated}
                onChange={(e) => setLaminated(e.target.checked)}
              />
              Add lamination (+₹{material.laminatedRate - material.rate} per sheet) so the
              print lasts longer
            </label>
          )}
        </Step>

        <Step n={4} title="Show us your design" note="Optional" open={!!quote} done={!!art}>
          <label
            className="ask__drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
          >
            <input
              id="sticker-design"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => {
                const picked = e.target.files?.[0]
                e.target.value = ''
                if (picked) void openFile(picked)
              }}
            />
            <strong>
              {loading ? 'Opening your design…' : art ? 'Choose another design' : 'Choose your design'}
            </strong>
            <span>{art ? art.fileName : 'JPG, PNG or PDF. You can also send it later.'}</span>
          </label>
          {fileError && (
            <p className="ask__note is-warn" role="alert">
              {fileError}
            </p>
          )}

          {art && file && (
            <>
              {art.pdfPages > 1 && (
                <div className="ask__row ask__pages">
                  <span>
                    PDF page {pdfPage} of {art.pdfPages}
                  </span>
                  <button
                    type="button"
                    className="option-chip compact"
                    disabled={loading || pdfPage <= 1}
                    onClick={() => void openFile(file, pdfPage - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="option-chip compact"
                    disabled={loading || pdfPage >= art.pdfPages}
                    onClick={() => void openFile(file, pdfPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}

              <p className="ask__say">{GUESS_TEXT[art.guess]}</p>
              <div className="ask__row" role="group" aria-label="Cutting shape">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="option-chip compact"
                    aria-pressed={shape === s.id}
                    onClick={() => {
                      setShape(s.id)
                      setKeepSize(false)
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {shape === 'custom' && !art.cutout && (
                <p className="ask__note">
                  We can’t see a clear outline in this design. We will show you the cutting
                  line on WhatsApp before we print.
                </p>
              )}

              {suggested && !keepSize && (
                <div className="ask__note is-warn">
                  Your design doesn’t match {sizeText}, so some space will stay empty.
                  <div className="ask__row">
                    <button
                      type="button"
                      className="option-chip compact"
                      onClick={() => {
                        setWidth(trim(suggested.w))
                        setHeight(trim(suggested.h))
                      }}
                    >
                      Use {trim(suggested.w)} × {trim(suggested.h)} {unit}
                    </button>
                    <button
                      type="button"
                      className="option-chip compact"
                      onClick={() => setKeepSize(true)}
                    >
                      Keep my size
                    </button>
                  </div>
                </div>
              )}
              {dpi !== null && dpi < LOW_DPI && (
                <p className="ask__note is-warn">
                  This may print a little blurry at this size. Use a larger or clearer file
                  if you have one.
                </p>
              )}
              <button type="button" className="ask__remove" onClick={removeFile}>
                Remove design
              </button>
            </>
          )}
        </Step>
      </div>

      {quote && (
        <a className="sheet-calc__bar" href="#sticker-price">
          <strong>{formatInr(quote.total)}</strong>
          <span>without GST</span>
        </a>
      )}

      <aside className="sheet-calc__side">
        <figure className={`sheet-calc__sheet${view ? '' : ' is-empty'}`}>
          <SheetPreview {...(view ?? SAMPLE_VIEW)} />
          <figcaption>
            {view
              ? `${view.layout.perSheet} stickers on one ${sheetPrint.sheetLabel} sheet`
              : 'Your stickers will show here'}
          </figcaption>
          {view && (
            <div className="sheet-calc__save" role="group" aria-label="Download sheet preview">
              <span>Download preview</span>
              <button
                type="button"
                className="option-chip compact"
                disabled={busy !== null}
                onClick={() => void download('image', () => downloadSheetImage(view))}
              >
                {busy === 'image' ? 'Preparing…' : 'Image'}
              </button>
              <button
                type="button"
                className="option-chip compact"
                disabled={busy !== null}
                onClick={() => void download('pdf', () => downloadSheetPdf(view))}
              >
                {busy === 'pdf' ? 'Preparing…' : 'PDF'}
              </button>
            </div>
          )}
          {downloadError && (
            <p className="ask__note is-warn" role="alert">
              The download didn’t work. Please try again.
            </p>
          )}
        </figure>

        <div className="sheet-calc__answer" id="sticker-price">
          <div aria-live="polite">
            {quote ? (
              <>
                <p>
                  {num(qty)} {qty === 1 ? 'sticker' : 'stickers'} on {num(quote.sheets)}{' '}
                  {quote.sheets === 1 ? 'sheet' : 'sheets'}
                </p>
                <p className="sheet-calc__total">
                  <strong>{formatInr(quote.total)}</strong> without GST
                </p>
                <p className="sheet-calc__math">
                  {num(quote.sheets)} {quote.sheets === 1 ? 'sheet' : 'sheets'} × ₹{quote.rate}{' '}
                  per sheet
                  {quote.pieces > qty && `. Full sheets hold ${num(quote.pieces)} stickers`}
                </p>
              </>
            ) : (
              <p>
                {layout
                  ? `${layout.perSheet} stickers fit on one sheet. How many do you need?`
                  : 'Your price will show here once you enter a size and quantity.'}
              </p>
            )}
          </div>
          {quote && view && (
            <>
              <a
                className="btn btn-wa"
                href={whatsappOrderUrl(orderMessage)}
                target="_blank"
                rel="noreferrer"
              >
                Order on WhatsApp
              </a>
              <p className="sheet-calc__fine">
                {art
                  ? 'Send your design file in the chat when WhatsApp opens. '
                  : 'You can send your design in the chat. '}
                We print only after you approve the final design. GST is extra. If you need
                delivery or special cutting, we will tell you the cost first.
              </p>
              <div className="sheet-calc__quote">
                <label htmlFor="quote-name">Name or company for the quotation (optional)</label>
                <input
                  id="quote-name"
                  autoComplete="organization"
                  maxLength={40}
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={busy !== null}
                  onClick={() =>
                    void download('quote', () =>
                      downloadQuotation(
                        {
                          number: orderId,
                          customer: customer.trim(),
                          sizeText,
                          qty,
                          paper,
                          cutting: art ? shapeLabel : null,
                          perSheet: layout!.perSheet,
                          sheets: quote.sheets,
                          rate: quote.rate,
                          total: quote.total,
                        },
                        view,
                      ),
                    )
                  }
                >
                  {busy === 'quote' ? 'Preparing…' : 'Download quotation (PDF)'}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
