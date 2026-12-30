import { sheetPrint } from '../config/brand'
import { artFor, makeCanvas, type Artwork, type CutShape } from './artwork'
import type { SheetLayout } from './sheetQuote'

export interface SheetView {
  layout: SheetLayout
  widthMm: number
  heightMm: number
  /** Shown on blank stickers while there is no design */
  sizeText: string
  shape: CutShape
  art: Artwork | null
}

const CUT = '#ec008c'

function outline(ctx: CanvasRenderingContext2D, shape: CutShape, w: number, h: number) {
  ctx.beginPath()
  if (shape === 'circle') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
  else ctx.rect(0, 0, w, h)
}

/** One sticker, upright, with a little padding for the cut line. */
function drawSticker(w: number, h: number, shape: CutShape, art: Artwork | null, pad: number, sizeText: string) {
  const tile = makeCanvas(w + pad * 2, h + pad * 2)
  const ctx = tile.getContext('2d')!
  ctx.translate(pad, pad)

  if (!art) {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#d9f3fd')
    g.addColorStop(1, '#fbd9ec')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#5b5a5e'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let size = h * 0.2
    ctx.font = `600 ${size}px Figtree, Arial, sans-serif`
    size *= Math.min(1, (w * 0.8) / ctx.measureText(sizeText).width)
    ctx.font = `600 ${size}px Figtree, Arial, sans-serif`
    ctx.fillText(sizeText, w / 2, h / 2)
    return tile
  }

  const src = artFor(art, shape)
  const scale = Math.min(w / src.width, h / src.height)
  const dw = src.width * scale
  const dh = src.height * scale
  const dx = (w - dw) / 2
  const dy = (h - dh) / 2

  if (shape === 'custom' && art.cutout) {
    const line = makeCanvas(tile.width, tile.height)
    const lc = line.getContext('2d')!
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2
      lc.drawImage(src, pad + dx + Math.cos(t) * pad, pad + dy + Math.sin(t) * pad, dw, dh)
    }
    lc.globalCompositeOperation = 'source-in'
    lc.fillStyle = CUT
    lc.fillRect(0, 0, line.width, line.height)
    ctx.drawImage(line, -pad, -pad)
    ctx.drawImage(src, dx, dy, dw, dh)
    return tile
  }

  ctx.save()
  outline(ctx, shape, w, h)
  ctx.clip()
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(src, dx, dy, dw, dh)
  ctx.restore()
  outline(ctx, shape, w, h)
  ctx.strokeStyle = CUT
  ctx.lineWidth = 1.5
  ctx.stroke()
  return tile
}

/** Draw the whole sheet, to scale. `footer` is printed in the blank bottom edge. */
export function drawSheet(
  canvas: HTMLCanvasElement,
  { layout, widthMm, heightMm, sizeText, shape, art }: SheetView,
  pxPerMm: number,
  footer?: string,
) {
  const { sheetWidthMm, sheetHeightMm, marginMm, gapMm } = sheetPrint
  canvas.width = Math.round(sheetWidthMm * pxPerMm)
  canvas.height = Math.round(sheetHeightMm * pxPerMm)
  const { width: W, height: H } = canvas
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, W, H)

  const m = marginMm * pxPerMm
  ctx.setLineDash([2.5 * pxPerMm, 2 * pxPerMm])
  ctx.strokeStyle = '#9fb3bd'
  ctx.lineWidth = pxPerMm / 2
  ctx.strokeRect(m, m, W - 2 * m, H - 2 * m)
  ctx.setLineDash([])

  const w = widthMm * pxPerMm
  const h = heightMm * pxPerMm
  const gap = gapMm * pxPerMm
  const pad = pxPerMm
  const tile = drawSticker(w, h, shape, art, pad, sizeText)
  const cellW = layout.rotated ? h : w
  const cellH = layout.rotated ? w : h
  // Centre the block; the blank edge is therefore never under marginMm.
  const left = (W - layout.cols * cellW - (layout.cols - 1) * gap) / 2
  const top = (H - layout.rows * cellH - (layout.rows - 1) * gap) / 2
  for (let r = 0; r < layout.rows; r++) {
    for (let c = 0; c < layout.cols; c++) {
      ctx.setTransform(
        1, 0, 0, 1,
        left + c * (cellW + gap) + cellW / 2,
        top + r * (cellH + gap) + cellH / 2,
      )
      if (layout.rotated) ctx.rotate(Math.PI / 2)
      ctx.drawImage(tile, -w / 2 - pad, -h / 2 - pad)
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)

  if (footer) {
    ctx.fillStyle = '#5b5a5e'
    ctx.font = `${3.8 * pxPerMm}px Figtree, Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(footer, W / 2, H - m / 2)
  }
}
