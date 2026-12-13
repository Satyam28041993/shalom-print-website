/**
 * Prerender every sitemap / catalog route into dist/<path>/index.html
 */
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(
  '/home/ubuntu/.npm/_npx/f0a362733743bae2/node_modules/playwright',
)

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dist = path.join(root, 'dist')
const PORT = 4179
const BASE = `http://127.0.0.1:${PORT}`

async function main() {
  const catalog = JSON.parse(
    await readFile(path.join(root, 'src/data/catalog.json'), 'utf8'),
  )
  const routes = new Set(catalog.sitemapUrls || [])
  routes.add('/404')
  routes.add('/products/stickers-labels')

  const preview = spawn(
    'npx',
    [
      'vite',
      'preview',
      '--host',
      '127.0.0.1',
      '--port',
      String(PORT),
      '--bypass-lock',
    ],
    {
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env },
    },
  )

  let ready = false
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('preview timeout')), 60000)
    const onData = (buf) => {
      const s = buf.toString()
      if (s.includes('Local:') || s.includes(String(PORT))) {
        ready = true
        clearTimeout(timer)
        resolve()
      }
    }
    preview.stdout.on('data', onData)
    preview.stderr.on('data', onData)
    preview.on('exit', (code) => {
      if (!ready) {
        clearTimeout(timer)
        reject(new Error(`preview exited ${code}`))
      }
    })
  })

  try {
    await new Promise((r) => setTimeout(r, 500))
    const browser = await chromium.launch({ headless: true })
    const generated = []
    const list = [...routes].sort()

    for (const route of list) {
      const page = await browser.newPage()
      const url = route === '/' ? `${BASE}/` : `${BASE}${route}`
      await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 })
      await page.waitForTimeout(200)
      await page.waitForFunction(() => document.title.length > 3)
      const html = await page.content()
      const outDir =
        route === '/'
          ? dist
          : path.join(dist, route.replace(/^\//, '').replace(/\/$/, ''))
      await mkdir(outDir, { recursive: true })
      await writeFile(path.join(outDir, 'index.html'), html, 'utf8')
      generated.push(route)
      await page.close()
      console.log('prerendered', route)
    }

    await browser.close()
    await writeFile(
      path.join(dist, 'prerender-routes.json'),
      JSON.stringify(generated, null, 2),
    )
    console.log(`Prerendered ${generated.length} routes`)
  } finally {
    preview.kill('SIGTERM')
    try {
      preview.kill('SIGKILL')
    } catch {
      /* ignore */
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
