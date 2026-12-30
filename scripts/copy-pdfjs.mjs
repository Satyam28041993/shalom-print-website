/** Copy the PDF preview's decoder and font files into public/ (gitignored). */
import { cp, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const from = path.join(root, 'node_modules/pdfjs-dist')
const to = path.join(root, 'public/pdfjs')

await rm(to, { recursive: true, force: true })
for (const dir of ['wasm', 'standard_fonts']) {
  await cp(path.join(from, dir), path.join(to, dir), { recursive: true })
}
