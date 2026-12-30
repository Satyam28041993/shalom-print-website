import { Navigate, useLocation } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Seo, canonicalUrl, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import {
  allCatalogItems,
  areaPages,
  categories,
  getLocalPage,
  getPageSeo,
  servicePages,
} from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

function normalizePath(path: string) {
  if (!path) return '/'
  const withSlash = path.startsWith('/') ? path : `/${path}`
  return withSlash.replace(/\/+$/, '') || '/'
}

function resolveInternalLink(href: string) {
  const path = normalizePath(href)
  const category = categories.find((c) => normalizePath(c.url) === path)
  if (category) {
    return {
      href: category.url,
      label: category.name,
      blurb: category.blurb,
      thumb: category.thumb.url,
      kind: 'category' as const,
    }
  }

  const product = allCatalogItems.find((p) => normalizePath(p.url) === path)
  if (product) {
    const thumb =
      product.images[0]?.thumb_400?.url ||
      product.images[0]?.webp_small?.url ||
      ''
    return {
      href: product.url,
      label: product.name,
      blurb: product.pitch,
      thumb,
      kind: 'product' as const,
    }
  }

  const local = getLocalPage(path)
  if (local) {
    return {
      href: local.url,
      label: local.h1,
      blurb: local.intro,
      thumb: '',
      kind: 'local' as const,
    }
  }

  const pageSeo = getPageSeo(path)
  return {
    href: path.startsWith('/') ? path : href,
    label: pageSeo.title.split('|')[0].trim() || path,
    blurb: pageSeo.description,
    thumb: '',
    kind: 'page' as const,
  }
}

export function LocalSeoPage() {
  const { pathname } = useLocation()
  const page = getLocalPage(pathname)
  if (!page) return <Navigate to="/404" replace />

  const isArea = page.type === 'local-seo' || Boolean(page.area)
  const jsonLd: Record<string, unknown>[] = [
    {
      ...localBusinessJsonLd(),
      ...(isArea && page.area
        ? {
            areaServed: [
              { '@type': 'City', name: page.area },
              { '@type': 'City', name: 'Vasai' },
              { '@type': 'City', name: 'Virar' },
              { '@type': 'City', name: 'Nallasopara' },
            ],
          }
        : {}),
    },
  ]

  if (isArea) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Printing in ${page.area}`,
      provider: { '@type': 'LocalBusiness', name: brand.name },
      areaServed: page.area,
      url: canonicalUrl(page.url),
      description: page.seo.description,
    })
  }

  if (page.faqs?.length) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  return (
    <>
      <Seo
        title={page.seo.title}
        description={page.seo.description}
        path={page.url}
        jsonLd={jsonLd}
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: page.h1 },
            ]}
          />
          <h1>{page.h1}</h1>
          <p className="page-lead">{page.intro}</p>
        </div>
      </div>

      <section className="section">
        <div className="wrap prose-block">
          {page.sections.map((sec) => {
            const resolved = (sec.links || []).map(resolveInternalLink)
            const asCategoryCards = resolved.every((l) => l.kind === 'category')
            return (
              <div key={sec.h2} className="local-sec">
                <h2>{sec.h2}</h2>
                <p>{sec.body}</p>
                {resolved.length ? (
                  asCategoryCards ? (
                    <div className="local-cat-grid">
                      {resolved.map((link) => (
                        <a className="local-cat-card" href={link.href} key={link.href}>
                          {link.thumb ? (
                            <img
                              src={link.thumb}
                              alt=""
                              width={64}
                              height={64}
                              loading="lazy"
                            />
                          ) : null}
                          <span>
                            <strong>{link.label}</strong>
                            {link.blurb ? <em>{link.blurb}</em> : null}
                          </span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <ul className="local-links">
                      {resolved.map((link) => (
                        <li key={link.href}>
                          <a href={link.href}>{link.label}</a>
                        </li>
                      ))}
                    </ul>
                  )
                ) : null}
              </div>
            )
          })}

          {page.faqs?.length ? (
            <div className="faq-group">
              <h2>FAQ</h2>
              <div className="faq light-faq">
                {page.faqs.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          <div className="hero__actions" style={{ maxWidth: 460 }}>
            <a
              className="btn btn-hero-wa"
              href={whatsappChatUrl(
                `Hi ${brand.name}! I need printing${page.area ? ` in ${page.area}` : ''}.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              Order on WhatsApp
            </a>
            <a className="btn btn-ghost" href="/products">
              Browse products
            </a>
          </div>

          <div className="other-cats" style={{ marginTop: '2rem' }}>
            <h2>More areas &amp; services</h2>
            <div className="chip-row">
              {areaPages.slice(0, 7).map((a) => (
                <a key={a.url} className="filter-chip" href={a.url}>
                  {a.area}
                </a>
              ))}
              {servicePages.filter((s) => s.url !== page.url).map((s) => (
                <a key={s.url} className="filter-chip" href={s.url}>
                  {s.h1.split('—')[0].trim()}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
