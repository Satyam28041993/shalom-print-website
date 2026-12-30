import { sheetPrint, type SheetMaterial } from '../config/brand'

export type SizeUnit = 'inch' | 'cm' | 'mm'
export const MM_PER: Record<SizeUnit, number> = { inch: 25.4, cm: 10, mm: 1 }

export interface SheetLayout {
  cols: number
  rows: number
  perSheet: number
  /** Stickers are turned 90° on the sheet because more fit that way */
  rotated: boolean
}

function countAlong(usable: number, side: number) {
  // n stickers need n sides and n-1 gaps. Epsilon absorbs inch→mm rounding.
  return Math.floor((usable + sheetPrint.gapMm) / (side + sheetPrint.gapMm) + 1e-6)
}

/** Best straight grid for one sticker size; null if it does not fit a sheet. */
export function layoutOnSheet(wMm: number, hMm: number): SheetLayout | null {
  const usableW = sheetPrint.sheetWidthMm - 2 * sheetPrint.marginMm
  const usableH = sheetPrint.sheetHeightMm - 2 * sheetPrint.marginMm
  const grid = (w: number, h: number, rotated: boolean): SheetLayout => {
    const cols = countAlong(usableW, w)
    const rows = countAlong(usableH, h)
    return { cols, rows, perSheet: cols * rows, rotated }
  }
  const upright = grid(wMm, hMm, false)
  const turned = grid(hMm, wMm, true)
  const best = turned.perSheet > upright.perSheet ? turned : upright
  return best.perSheet > 0 ? best : null
}

export function quoteSheets(
  layout: SheetLayout,
  qty: number,
  material: SheetMaterial,
  laminated: boolean,
) {
  const rate =
    laminated && material.laminatedRate !== null
      ? material.laminatedRate
      : material.rate
  const sheets = Math.ceil(qty / layout.perSheet)
  return { sheets, rate, total: sheets * rate, pieces: sheets * layout.perSheet }
}
