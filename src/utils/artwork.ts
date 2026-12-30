export type CutShape = 'rect' | 'circle' | 'custom'

export interface Artwork {
  fileName: string
  /** Whole design */
  full: HTMLCanvasElement
  /** Design without its empty background, cropped tight; null if none found */
  cutout: HTMLCanvasElement | null
  transparent: boolean
  guess: CutShape
  /** Original pixels per preview pixel; null for PDF, which can be vector */
  sourceScale: number | null
  pdfPages: number
}

export class ArtworkError extends Error {}

/** Longest side of the in-memory preview; originals are never changed. */
const PREVIEW_PX = 1000

export async function loadArtwork(file: File, pdfPage = 1): Promise<Artwork> {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const { renderPdfPage } = await import('./pdf')
    const { canvas, pages } = await renderPdfPage(file, pdfPage, PREVIEW_PX)
    return { fileName: file.name, ...analyse(canvas), sourceScale: null, pdfPages: pages }
  }
  if (!/\.(png|jpe?g|webp)$/.test(name)) {
    throw new ArtworkError(
      'We can’t open this type of file here. Choose a JPG, PNG or PDF, or send your design on WhatsApp.',
    )
  }
  const { canvas, scale } = await readImage(file)
  return { fileName: file.name, ...analyse(canvas), sourceScale: scale, pdfPages: 0 }
}

async function readImage(file: File) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const longest = Math.max(img.naturalWidth, img.naturalHeight)
    const scale = Math.max(1, longest / PREVIEW_PX)
    const canvas = makeCanvas(img.naturalWidth / scale, img.naturalHeight / scale)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    return { canvas, scale }
  } catch {
    throw new ArtworkError('This image won’t open. Please try another file.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

/**
 * Remove the empty (transparent or white) area that touches the edges, then
 * guess the cut shape from what is left. Only a guess: the customer confirms.
 */
function analyse(full: HTMLCanvasElement) {
  const { width: w, height: h } = full
  const ctx = full.getContext('2d', { willReadFrequently: true })!
  const image = ctx.getImageData(0, 0, w, h)
  const px = image.data
  const corners = [0, w - 1, (h - 1) * w, h * w - 1]
  const transparent = corners.every((i) => px[i * 4 + 3] < 20)
  const isEmpty = (i: number) => {
    const p = i * 4
    if (px[p + 3] < 20) return true
    return !transparent && px[p] > 238 && px[p + 1] > 238 && px[p + 2] > 238
  }
  const none = { full, cutout: null, transparent, guess: 'rect' as CutShape }
  if (!corners.every(isEmpty)) return none

  const outside = new Uint8Array(w * h)
  const stack: number[] = []
  const visit = (i: number) => {
    if (!outside[i] && isEmpty(i)) {
      outside[i] = 1
      stack.push(i)
    }
  }
  for (let x = 0; x < w; x++) {
    visit(x)
    visit((h - 1) * w + x)
  }
  for (let y = 0; y < h; y++) {
    visit(y * w)
    visit(y * w + w - 1)
  }
  while (stack.length) {
    const i = stack.pop()!
    const x = i % w
    if (x > 0) visit(i - 1)
    if (x < w - 1) visit(i + 1)
    if (i >= w) visit(i - w)
    if (i < w * (h - 1)) visit(i + w)
  }

  let x0 = w
  let y0 = h
  let x1 = -1
  let y1 = -1
  for (let i = 0; i < outside.length; i++) {
    if (outside[i]) {
      px[i * 4 + 3] = 0
      continue
    }
    const x = i % w
    const y = (i - x) / w
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  const cw = x1 - x0 + 1
  const ch = y1 - y0 + 1
  if (x1 < 0 || cw < 8 || ch < 8) return none

  let filled = 0
  let both = 0
  let either = 0
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const inside = !outside[(y + y0) * w + x + x0]
      const dx = (x + 0.5) / cw - 0.5
      const dy = (y + 0.5) / ch - 0.5
      const inEllipse = dx * dx + dy * dy <= 0.25
      if (inside) filled++
      if (inside && inEllipse) both++
      if (inside || inEllipse) either++
    }
  }
  const fill = filled / (cw * ch)
  let guess: CutShape = 'rect'
  if (both / either > 0.94) guess = 'circle'
  // Plain text on white leaves a sparse mask; don't call that a custom shape.
  else if (fill < 0.95 && (transparent || fill > 0.5)) guess = 'custom'

  const cleaned = makeCanvas(w, h)
  cleaned.getContext('2d')!.putImageData(image, 0, 0)
  const cutout = makeCanvas(cw, ch)
  cutout.getContext('2d')!.drawImage(cleaned, -x0, -y0)
  return { full, cutout, transparent, guess }
}

/** The part of the design that becomes one sticker, for the chosen shape. */
export function artFor(art: Artwork, shape: CutShape): HTMLCanvasElement {
  if (!art.cutout) return art.full
  return shape === 'rect' && !art.transparent ? art.full : art.cutout
}
