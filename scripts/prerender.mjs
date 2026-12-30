/**
 * Prerender every sitemap / catalog route into dist/<path>/index.html.
 * Uses React's static renderer, so no browser is needed on the build server.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const escapeHtml = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/** Replace exactly one match; fail the build if index.html no longer has it. */
function replaceOne(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`index.html: ${label} not found`)
  return html.replace(pattern, () => replacement)
}

function applySeo(template, seo) {
  let html = replaceOne(
    template,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(seo.title)}</title>`,
    'title',
  )
  html = replaceOne(
    html,
    /<link\s+rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`,
    'canonical',
  )
  for (const [attr, key, content] of seo.metas) {
    html = replaceOne(
      html,
      new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`),
      `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`,
      key,
    )
  }
  if (seo.jsonLd) {
    const json = JSON.stringify(seo.jsonLd).replaceAll('<', '\\u003c')
    html = replaceOne(
      html,
      /<\/head>/,
      `<script type="application/ld+json" id="${seo.jsonLdId}">${json}</script>\n  </head>`,
      'head',
    )
  }
  return html
}

async function main() {
  const catalog = JSON.parse(
    await readFile(path.join(root, 'src/data/catalog.json'), 'utf8'),
  )
  const routes = new Set(catalog.sitemapUrls || [])
  routes.add('/')
  routes.add('/404')
  routes.add('/products/stickers-labels')

  await build({
    root,
    logLevel: 'warn',
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: ssrDir,
      emptyOutDir: true,
      copyPublicDir: false,
    },
  })

  try {
    const { render } = await import(
      pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
    )
    const template = await readFile(path.join(dist, 'index.html'), 'utf8')
    const generated = []

    for (const route of [...routes].sort()) {
      const { html, seo } = await render(route)
      if (!seo) throw new Error(`${route}: page rendered without <Seo>`)
      if (html.includes('Loading…')) {
        throw new Error(`${route}: only the loading fallback was rendered`)
      }
      const page = replaceOne(
        applySeo(template, seo),
        /<div id="root"><\/div>/,
        `<div id="root">${html}</div>`,
        'root',
      )
      const outDir = path.join(dist, route)
      await mkdir(outDir, { recursive: true })
      await writeFile(path.join(outDir, 'index.html'), page, 'utf8')
      generated.push(route)
    }

    await writeFile(
      path.join(dist, 'prerender-routes.json'),
      JSON.stringify(generated, null, 2),
    )
    console.log(`Prerendered ${generated.length} routes`)
  } finally {
    await rm(ssrDir, { recursive: true, force: true })
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
