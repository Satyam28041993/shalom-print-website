import type { jsPDF } from 'jspdf'
import { brand, sheetPrint } from '../config/brand'
import { makeCanvas } from './artwork'
import { drawSheet, type SheetView } from './drawSheet'

export interface Quotation {
  number: string
  customer: string
  sizeText: string
  qty: number
  paper: string
  /** Null while there is no design to cut */
  cutting: string | null
  perSheet: number
  sheets: number
  rate: number
  total: number
}

const JPEG = 0.9
const num = (n: number) => n.toLocaleString('en-IN')
// The PDF's built-in font has no ₹ sign.
const rs = (n: number) => `Rs. ${num(n)}`

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

function sheetCanvas(view: SheetView, pxPerMm: number, withFooter: boolean) {
  const canvas = makeCanvas(1, 1)
  drawSheet(
    canvas,
    view,
    pxPerMm,
    withFooter
      ? `Preview only, not for print  |  ${view.sizeText}  |  ${view.layout.perSheet} stickers per sheet  |  shalomprint.in`
      : undefined,
  )
  return canvas
}

const fileSize = (view: SheetView) => view.sizeText.replace(/\s/g, '').replace('×', 'x')

export async function downloadSheetImage(view: SheetView) {
  const canvas = sheetCanvas(view, 6, true)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw new Error('Could not create the image')
  save(blob, `shalom-print-sheet-${fileSize(view)}.png`)
}

export async function downloadSheetPdf(view: SheetView) {
  const { jsPDF } = await import('jspdf')
  const w = sheetPrint.sheetWidthMm
  const h = sheetPrint.sheetHeightMm
  const doc = new jsPDF({ unit: 'mm', format: [w, h] })
  const image = sheetCanvas(view, 6, true).toDataURL('image/jpeg', JPEG)
  doc.addImage(image, 'JPEG', 0, 0, w, h)
  save(doc.output('blob'), `shalom-print-sheet-${fileSize(view)}.pdf`)
}

async function logoImage() {
  const img = new Image()
  img.src = brand.headerLogoPath
  await img.decode()
  const canvas = makeCanvas(900, (900 * img.naturalHeight) / img.naturalWidth)
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return { data: canvas.toDataURL('image/png'), ratio: canvas.width / canvas.height }
}

/** Names in Hindi or Marathi are drawn as an image; the PDF font is Latin only. */
function drawName(doc: jsPDF, name: string, x: number, y: number) {
  if (/^[\x20-\xff]*$/.test(name)) {
    doc.text(name, x, y)
    return
  }
  const font = '600 64px "Noto Sans Devanagari", system-ui, sans-serif'
  const canvas = makeCanvas(1, 1)
  let ctx = canvas.getContext('2d')!
  ctx.font = font
  canvas.width = Math.ceil(ctx.measureText(name).width) + 8
  canvas.height = 100
  ctx = canvas.getContext('2d')!
  ctx.font = font
  ctx.fillStyle = '#231f20'
  ctx.fillText(name, 0, 70)
  const h = 6.4
  doc.addImage(
    canvas.toDataURL('image/png'),
    'PNG', x, y - h * 0.7, (h * canvas.width) / canvas.height, h,
  )
}

export async function downloadQuotation(q: Quotation, view: SheetView) {
  const [{ jsPDF }, logo] = await Promise.all([import('jspdf'), logoImage()])
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const L = 18
  const R = 192
  const ink = () => doc.setTextColor(35, 31, 32)
  const grey = () => doc.setTextColor(100, 99, 103)
  const bold = (size: number) => doc.setFont('helvetica', 'bold').setFontSize(size)
  const normal = (size: number) => doc.setFont('helvetica', 'normal').setFontSize(size)

  const logoH = 24
  doc.addImage(logo.data, 'PNG', L, 14, logoH * logo.ratio, logoH)
  ink()
  bold(20)
  doc.text('Quotation', R, 21, { align: 'right' })
  grey()
  normal(10)
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  doc.text([`No. ${q.number}`, date], R, 28, { align: 'right' })
  doc.setDrawColor(215)
  doc.line(L, 44, R, 44)

  normal(10)
  doc.text('From', L, 52)
  ink()
  bold(11)
  doc.text(brand.name, L, 58)
  grey()
  normal(10)
  doc.text(
    [
      ...brand.addressLines,
      ...brand.contacts.map((c) => `${c.name}: ${c.phoneDisplay}`),
      brand.siteUrl.replace('https://', ''),
    ],
    L,
    63.5,
  )
  if (q.customer) {
    doc.text('For', 115, 52)
    ink()
    bold(11)
    drawName(doc, q.customer, 115, 58)
  }

  let y = 94
  doc.setFillColor(35, 31, 32)
  doc.rect(L, y, R - L, 10, 'F')
  doc.setTextColor(255)
  bold(10)
  doc.text('Description', L + 4, y + 6.5)
  doc.text('Sheets', 122, y + 6.5, { align: 'right' })
  doc.text('Rate per sheet', 156, y + 6.5, { align: 'right' })
  doc.text('Amount', R - 4, y + 6.5, { align: 'right' })

  y += 18
  ink()
  bold(11)
  doc.text(`${num(q.qty)} stickers, ${q.sizeText}`, L + 4, y)
  normal(11)
  doc.text(num(q.sheets), 122, y, { align: 'right' })
  doc.text(rs(q.rate), 156, y, { align: 'right' })
  doc.text(rs(q.total), R - 4, y, { align: 'right' })
  grey()
  normal(10)
  const details = [
    q.paper,
    ...(q.cutting ? [`Cutting: ${q.cutting}`] : []),
    `${q.perSheet} stickers on each ${sheetPrint.sheetLabel} sheet`,
  ]
  doc.text(details, L + 4, y + 6)
  y += 8 + details.length * 4.6
  doc.line(L, y, R, y)

  y += 10
  ink()
  bold(14)
  doc.text('Total (without GST)', 156, y, { align: 'right' })
  doc.text(rs(q.total), R - 4, y, { align: 'right' })

  y += 14
  bold(10)
  doc.text('Please note', L, y)
  grey()
  normal(10)
  doc.text(
    doc.splitTextToSize(
      [
        'Rates are without GST. GST is charged extra.',
        'Delivery and special cutting, if needed, are quoted separately.',
        'We print only after you approve the final design on WhatsApp.',
      ].join('\n'),
      92,
    ),
    L,
    y + 6,
  )

  const sheetH = 112
  const sheetW = (sheetH * sheetPrint.sheetWidthMm) / sheetPrint.sheetHeightMm
  const sx = R - sheetW
  doc.addImage(
    sheetCanvas(view, 4, false).toDataURL('image/jpeg', JPEG),
    'JPEG', sx, y - 3, sheetW, sheetH,
  )
  doc.rect(sx, y - 3, sheetW, sheetH)
  normal(9)
  doc.text('Sheet preview', sx + sheetW / 2, y + sheetH + 2, { align: 'center' })

  save(doc.output('blob'), `shalom-print-quotation-${q.number}.pdf`)
}
