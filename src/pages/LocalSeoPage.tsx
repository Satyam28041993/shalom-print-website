import { Navigate, useLocation } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Seo, canonicalUrl, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import {
  areaPages,
  getLocalPage,
  servicePages,
} from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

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
          {page.sections.map((sec) => (
            <div key={sec.h2} className="local-sec">
              <h2>{sec.h2}</h2>
              <p>{sec.body}</p>
              {sec.links?.length ? (
                <ul className="local-links">
                  {sec.links.map((href) => (
                    <li key={href}>
                      <a href={href}>{href.replace(/^\//, '').replace(/\//g, ' › ')}</a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}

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
              WhatsApp pe order karo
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
              {servicePages.slice(0, 4).map((s) => (
                <a key={s.url} className="filter-chip" href={s.url}>
                  {s.h1.split('—')[0].trim().slice(0, 28)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
