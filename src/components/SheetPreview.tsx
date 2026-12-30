import { useEffect, useRef } from 'react'
import { drawSheet, type SheetView } from '../utils/drawSheet'

export function SheetPreview({ layout, widthMm, heightMm, sizeText, shape, art }: SheetView) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!ref.current) return
    drawSheet(ref.current, { layout, widthMm, heightMm, sizeText, shape, art }, 4)
  }, [layout, widthMm, heightMm, sizeText, shape, art])

  return (
    <canvas
      ref={ref}
      className="sheet-canvas"
      role="img"
      aria-label={`${layout.perSheet} stickers on one sheet`}
    />
  )
}
