import { readdir, readFile, stat } from 'node:fs/promises'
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

async function walk(dir, base = dir) {
  const out = []
  for (const name of await readdir(dir)) {
    const full = path.join(dir, name)
    const s = await stat(full)
    if (s.isDirectory()) out.push(...(await walk(full, base)))
    else out.push(path.relative(base, full))
  }
  return out
}

async function main() {
  const files = await walk(dist)
  const htmlFiles = files.filter((f) => f.endsWith('index.html'))
  const assetSet = new Set(files.map((f) => '/' + f.replace(/\\/g, '/')))

  const broken = []
  const imgRefs = new Set()
  const hrefs = new Set()

  for (const file of htmlFiles) {
    const html = await readFile(path.join(dist, file), 'utf8')
    for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
      const ref = m[1]
      if (ref.startsWith('/assets/') || ref.startsWith('/img/') || ref.startsWith('/hero/') || ref.match(/\.(webp|jpg|jpeg|png|svg|ico|js|css|xml|txt|webmanifest)$/)) {
        imgRefs.add(ref)
        const local = ref.slice(1)
        if (!assetSet.has(ref) && !(await exists(path.join(dist, local)))) {
          broken.push({ file, ref, type: 'asset' })
        }
      } else if (!ref.startsWith('/#')) {
        hrefs.add(ref)
      }
    }
  }

  // Check internal page links resolve to prerendered dirs or index
  const routes = JSON.parse(
    await readFile(path.join(dist, 'prerender-routes.json'), 'utf8'),
  )
  const routeSet = new Set(routes)
  for (const href of hrefs) {
    if (href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) continue
    const clean = href.split('?')[0].replace(/\/$/, '') || '/'
    if (clean === '/404') continue
    const ok =
      routeSet.has(clean) ||
      routeSet.has(href) ||
      (await exists(path.join(dist, clean.replace(/^\//, ''), 'index.html'))) ||
      (await exists(path.join(dist, clean.replace(/^\//, ''))))
    if (!ok && clean.startsWith('/')) {
      // allow hash-only home anchors already filtered
      broken.push({ file: 'links', ref: href, type: 'route' })
    }
  }

  // Runtime crawl
  const { spawn } = await import('node:child_process')
  const PORT = 4180
  const preview = spawn(
    'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT)],
    { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  await waitFor(preview, PORT)

  const browser = await chromium.launch({ headless: true })
  const consoleErrors = []
  const pageErrors = []
  const widthIssues = []

  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } })
    page.on('pageerror', (e) => pageErrors.push({ route, message: e.message }))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push({ route, text: msg.text() })
    })
    await page.goto(`http://127.0.0.1:${PORT}${route === '/' ? '/' : route}`, {
      waitUntil: 'networkidle',
      timeout: 60000,
    })
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement
      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        title: document.title,
      }
    })
    if (overflow.scrollWidth > overflow.clientWidth + 1) {
      widthIssues.push({ route, ...overflow })
    }
    // product pages must render H1
    if (route.startsWith('/products/') && !route.includes('/category/')) {
      const h1 = await page.locator('h1').first().textContent()
      if (!h1 || h1.length < 2) broken.push({ file: route, ref: 'h1', type: 'render' })
    }
    await page.close()
  }

  await browser.close()
  preview.kill('SIGTERM')

  const report = {
    routes: routes.length,
    htmlFiles: htmlFiles.length,
    broken: uniqueBroken(broken),
    consoleErrors: consoleErrors.slice(0, 20),
    pageErrors: pageErrors.slice(0, 20),
    widthIssues,
  }
  console.log(JSON.stringify(report, null, 2))
  await writeReport(report)
  if (report.broken.length || report.pageErrors.length || report.widthIssues.length) {
    process.exitCode = 1
  }
}

function uniqueBroken(arr) {
  const seen = new Set()
  return arr.filter((b) => {
    const k = `${b.type}:${b.ref}:${b.file}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

async function exists(p) {
  try {
    await stat(p)
    return true
  } catch {
    return false
  }
}

function waitFor(proc, port) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('preview timeout')), 45000)
    const onData = (buf) => {
      if (buf.toString().includes(String(port)) || buf.toString().includes('Local:')) {
        clearTimeout(t)
        setTimeout(resolve, 400)
      }
    }
    proc.stdout.on('data', onData)
    proc.stderr.on('data', onData)
  })
}

async function writeReport(report) {
  const { writeFile } = await import('node:fs/promises')
  await writeFile(path.join(dist, 'qa-report.json'), JSON.stringify(report, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
