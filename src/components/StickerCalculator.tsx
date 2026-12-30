import { useRef, useState, type DragEvent } from 'react'
import { sheetPrint, type SheetMaterialId } from '../config/brand'
import {
  artFor,
  ArtworkError,
  loadArtwork,
  type Artwork,
  type CutShape,
} from '../utils/artwork'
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
const SAMPLE_LAYOUT = layoutOnSheet(SAMPLE.w, SAMPLE.h)

const SHAPES: { id: CutShape; label: string }[] = [
  { id: 'rect', label: 'Seedha chaukor' },
  { id: 'circle', label: 'Gol' },
  { id: 'custom', label: 'Design ke shape mein' },
]

const GUESS_TEXT: Record<CutShape, string> = {
  rect: 'Aapka design chaukor lag raha hai. Aise hi kaatein?',
  circle: 'Aapka design gol lag raha hai. Aise hi kaatein?',
  custom: 'Aapke design ka apna shape lag raha hai. Usi shape mein kaatein?',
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

export function StickerCalculator() {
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
          : 'File khul nahi payi. Ek baar phir try kijiye.',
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

  const orderMessage = quote
    ? [
        `Namaste! Mujhe stickers banwane hain.`,
        ``,
        `Order ID: ${orderId}`,
        `Size: ${sizeText}`,
        `Kitne: ${num(qty)}`,
        `Paper: ${material.name}${withLamination ? ' + lamination' : ''}`,
        ...(art ? [`Cutting: ${SHAPES.find((s) => s.id === shape)!.label}`] : []),
        ``,
        `Sheet: ${num(quote.sheets)} (${sheetPrint.sheetLabel}, ek sheet par ${layout!.perSheet})`,
        `Website par total: ${formatInr(quote.total)} (${num(quote.sheets)} × ₹${quote.rate})`,
        ``,
        art
          ? `Design file: ${art.fileName}${art.pdfPages > 1 ? ` (page ${pdfPage})` : ''}. Isi chat mein bhej rahe hain.`
          : `Design isi chat mein bhejenge.`,
      ].join('\n')
    : ''

  return (
    <div className="sheet-calc">
      <div className="sheet-calc__head">
        <p className="eyebrow">Sticker ka daam</p>
        <h2>Size bataiye, daam turant dekhiye.</h2>
        <p>Jaise dukaan par poochhte hain, bas waise hi.</p>
      </div>

      <div className="sheet-calc__steps">
        <fieldset className="ask">
          <legend>Ek sticker kitna bada chahiye?</legend>
          <div className="ask__size">
            <label>
              <span>Chaudai</span>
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
              <span>Lambai</span>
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
            <div className="ask__units" role="group" aria-label="Naap">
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
              Ye bahut chhota ho jayega. Kam se kam 1 cm rakhiye.
            </p>
          )}
          {tooBig && (
            <p className="ask__note is-warn" role="alert">
              Ye size hamari sheet se bada hai.{' '}
              <a
                href={whatsappChatUrl(`Namaste! Mujhe ${sizeText} size ka print chahiye.`)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp par poochhiye
              </a>
              , hum rasta nikaal denge.
            </p>
          )}
        </fieldset>

        {(layout || qty > 0) && (
          <fieldset className="ask">
            <legend>Kitne chahiye?</legend>
            <div className="ask__row">
              <input
                id="sticker-qty"
                className="ask__qty"
                inputMode="numeric"
                autoComplete="off"
                placeholder="1000"
                aria-label="Kitne sticker"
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
          </fieldset>
        )}

        {quote && (
          <>
            <fieldset className="ask">
              <legend>Kis par print karein?</legend>
              <div className="ask__materials">
                {sheetPrint.materials.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="option-chip"
                    aria-pressed={m.id === materialId}
                    onClick={() => setMaterialId(m.id)}
                  >
                    <span className="option-chip__title">{m.name}</span>
                    <span className="option-chip__hint">{m.hint}</span>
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
                  Lamination bhi chahiye (+₹{material.laminatedRate - material.rate} per
                  sheet). Print zyada din tikta hai.
                </label>
              )}
            </fieldset>

            <fieldset className="ask">
              <legend>Design hai to dikhaiye</legend>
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
                  {loading ? 'Design khul raha hai…' : art ? 'Doosra design chuniye' : 'Design chuniye'}
                </strong>
                <span>{art ? art.fileName : 'JPG, PNG ya PDF. Abhi nahi hai to bhi chalega.'}</span>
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
                        PDF ka page {pdfPage} / {art.pdfPages}
                      </span>
                      <button
                        type="button"
                        className="option-chip compact"
                        disabled={loading || pdfPage <= 1}
                        onClick={() => void openFile(file, pdfPage - 1)}
                      >
                        Pichhla
                      </button>
                      <button
                        type="button"
                        className="option-chip compact"
                        disabled={loading || pdfPage >= art.pdfPages}
                        onClick={() => void openFile(file, pdfPage + 1)}
                      >
                        Agla
                      </button>
                    </div>
                  )}

                  <p className="ask__say">{GUESS_TEXT[art.guess]}</p>
                  <div className="ask__row" role="group" aria-label="Cutting ka shape">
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
                      Is design mein shape ki line saaf nahi dikh rahi. Cutting line hum
                      WhatsApp par dikha kar pakki karenge.
                    </p>
                  )}

                  {suggested && !keepSize && (
                    <div className="ask__note is-warn">
                      Design ka naap {sizeText} se match nahi karta, isliye khaali jagah
                      bachegi.
                      <div className="ask__row">
                        <button
                          type="button"
                          className="option-chip compact"
                          onClick={() => {
                            setWidth(trim(suggested.w))
                            setHeight(trim(suggested.h))
                          }}
                        >
                          {trim(suggested.w)} × {trim(suggested.h)} {unit} kar dein
                        </button>
                        <button
                          type="button"
                          className="option-chip compact"
                          onClick={() => setKeepSize(true)}
                        >
                          Aise hi rehne dein
                        </button>
                      </div>
                    </div>
                  )}
                  {dpi !== null && dpi < LOW_DPI && (
                    <p className="ask__note is-warn">
                      Is size par print thoda dhundhla aa sakta hai. Badi ya saaf file ho to
                      wahi daaliye.
                    </p>
                  )}
                  <button type="button" className="ask__remove" onClick={removeFile}>
                    Design hata dein
                  </button>
                </>
              )}
            </fieldset>
          </>
        )}
      </div>

      {quote && (
        <a className="sheet-calc__bar" href="#sticker-price">
          <strong>{formatInr(quote.total)}</strong>
          <span>{num(quote.sheets)} sheet, order karein</span>
        </a>
      )}

      <aside className="sheet-calc__side">
        <div className="sheet-calc__answer" id="sticker-price" aria-live="polite">
          {quote && layout ? (
            <>
              <p>
                Aapke {num(qty)} sticker {num(quote.sheets)} sheet mein ban jayenge.
              </p>
              <div className="calc-total__amount">{formatInr(quote.total)}</div>
              <p className="sheet-calc__math">
                {num(quote.sheets)} sheet × ₹{quote.rate}
                {quote.pieces > qty && ` · poori sheet mein ${num(quote.pieces)} sticker aate hain`}
              </p>
              <a
                className="btn btn-wa"
                href={whatsappOrderUrl(orderMessage)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp par order karein
              </a>
              <p className="sheet-calc__fine">
                {art
                  ? 'WhatsApp khulne par apni design file wahan bhej dijiye. '
                  : 'Design WhatsApp par bhej dijiye. '}
                Pehle aapko final design dikhayenge, aapke OK ke baad hi print hoga.
                GST, delivery ya special cutting ka kharcha ho to pehle hi bata denge.
              </p>
            </>
          ) : (
            <p className="sheet-calc__wait">
              {layout
                ? `Ek sheet par ${layout.perSheet} sticker aayenge. Ab bataiye, kitne chahiye?`
                : 'Size aur kitne chahiye bataiye, daam yahan dikhega.'}
            </p>
          )}
        </div>
        <figure className={`sheet-calc__sheet${layout ? '' : ' is-empty'}`}>
          <SheetPreview
            layout={layout ?? SAMPLE_LAYOUT}
            widthMm={layout ? wMm : SAMPLE.w}
            heightMm={layout ? hMm : SAMPLE.h}
            shape={shape}
            art={layout ? art : null}
          />
          <figcaption>
            {layout
              ? `Aapki sheet aisi dikhegi: ek sheet par ${layout.perSheet} sticker`
              : 'Aapke sticker yahan aise dikhenge'}
          </figcaption>
        </figure>
      </aside>
    </div>
  )
}
