import { useEffect, useRef } from 'react'
import { sheetPrint } from '../config/brand'
import { artFor, makeCanvas, type Artwork, type CutShape } from '../utils/artwork'
import type { SheetLayout } from '../utils/sheetQuote'

const PX_PER_MM = 4
const CUT = '#ec008c'

function outline(ctx: CanvasRenderingContext2D, shape: CutShape, w: number, h: number) {
  ctx.beginPath()
  if (shape === 'circle') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
  else ctx.rect(0, 0, w, h)
}

/** One sticker, upright, with a little padding for the cut line. */
function drawSticker(w: number, h: number, shape: CutShape, art: Artwork | null, pad: number) {
  const tile = makeCanvas(w + pad * 2, h + pad * 2)
  const ctx = tile.getContext('2d')!
  ctx.translate(pad, pad)

  if (!art) {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#d9f3fd')
    g.addColorStop(1, '#fbd9ec')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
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

export function SheetPreview({
  layout,
  widthMm,
  heightMm,
  shape,
  art,
}: {
  layout: SheetLayout | null
  widthMm: number
  heightMm: number
  shape: CutShape
  art: Artwork | null
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { sheetWidthMm, sheetHeightMm, marginMm, gapMm } = sheetPrint

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    const W = sheetWidthMm * PX_PER_MM
    const H = sheetHeightMm * PX_PER_MM
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)

    const m = marginMm * PX_PER_MM
    ctx.setLineDash([10, 8])
    ctx.strokeStyle = '#9fb3bd'
    ctx.lineWidth = 2
    ctx.strokeRect(m, m, W - 2 * m, H - 2 * m)
    ctx.setLineDash([])
    if (!layout) return

    const w = widthMm * PX_PER_MM
    const h = heightMm * PX_PER_MM
    const gap = gapMm * PX_PER_MM
    const pad = 4
    const tile = drawSticker(w, h, shape, art, pad)
    const cellW = layout.rotated ? h : w
    const cellH = layout.rotated ? w : h
    // Centre the block; the blank edge is therefore never under marginMm.
    const left = (W - layout.cols * cellW - (layout.cols - 1) * gap) / 2
    const top = (H - layout.rows * cellH - (layout.rows - 1) * gap) / 2

    for (let r = 0; r < layout.rows; r++) {
      for (let c = 0; c < layout.cols; c++) {
        const cx = left + c * (cellW + gap) + cellW / 2
        const cy = top + r * (cellH + gap) + cellH / 2
        ctx.setTransform(1, 0, 0, 1, cx, cy)
        if (layout.rotated) ctx.rotate(Math.PI / 2)
        ctx.drawImage(tile, -w / 2 - pad, -h / 2 - pad)
      }
    }
  }, [layout, widthMm, heightMm, shape, art, sheetWidthMm, sheetHeightMm, marginMm, gapMm])

  return (
    <canvas
      ref={ref}
      className="sheet-canvas"
      width={Math.round(sheetWidthMm * PX_PER_MM)}
      height={Math.round(sheetHeightMm * PX_PER_MM)}
      role="img"
      aria-label={
        layout
          ? `Ek sheet par ${layout.perSheet} sticker`
          : 'Khaali sheet, size daalne par sticker dikhenge'
      }
    />
  )
}
