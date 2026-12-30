// Legacy build: the default one needs a very recent browser.
import {
  getDocument,
  GlobalWorkerOptions,
} from 'pdfjs-dist/legacy/build/pdf.mjs'
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker'
import { ArtworkError, makeCanvas } from './artwork'

GlobalWorkerOptions.workerPort = new PdfWorker()

// Copied there by scripts/copy-pdfjs.mjs
const base = new URL(`${import.meta.env.BASE_URL}pdfjs/`, document.baseURI).href

export async function renderPdfPage(file: File, pageNo: number, maxPx: number) {
  const task = getDocument({
    data: await file.arrayBuffer(),
    wasmUrl: `${base}wasm/`,
    standardFontDataUrl: `${base}standard_fonts/`,
  })
  try {
    const doc = await task.promise
    const page = await doc.getPage(Math.min(pageNo, doc.numPages))
    const size = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({
      scale: maxPx / Math.max(size.width, size.height),
    })
    const canvas = makeCanvas(viewport.width, viewport.height)
    await page.render({ canvas, viewport }).promise
    return { canvas, pages: doc.numPages }
  } catch (err) {
    throw new ArtworkError(
      (err as Error)?.name === 'PasswordException'
        ? 'This PDF is password-protected. Please choose one without a password.'
        : 'This PDF won’t open. Please try another file.',
    )
  } finally {
    await task.destroy()
  }
}
