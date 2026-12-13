/**
 * Write public/sitemap.xml with trailing-slash locs (server 301s bare dirs).
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const site = 'https://shalomprint.printsahaj.com'

function withSlash(route) {
  if (!route || route === '/') return `${site}/`
  const clean = route.replace(/\/+$/, '')
  return `${site}${clean}/`
}

async function main() {
  const catalog = JSON.parse(
    await readFile(path.join(root, 'src/data/catalog.json'), 'utf8'),
  )
  const routes = new Set(catalog.sitemapUrls || [])
  routes.add('/products/stickers-labels')

  const urls = [...routes].sort((a, b) => a.localeCompare(b))
  const body = urls
    .map((route) => {
      const loc = withSlash(route)
      const priority = route === '/' ? '1.0' : '0.8'
      return `  <url>
    <loc>${loc}</loc>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
  await writeFile(path.join(root, 'public/sitemap.xml'), xml, 'utf8')
  console.log(`Wrote sitemap with ${urls.length} trailing-slash URLs`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
