import { Navigate, useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Seo } from '../components/Seo'
import { brand } from '../config/brand'
import { getGuidePage, subcategories } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

export function GuidePage() {
  const { slug = '' } = useParams()
  const page = getGuidePage(slug)
  if (!page) return <Navigate to="/404" replace />

  const title = page.seo.title.split('|')[0].trim()

  return (
    <>
      <Seo
        title={page.seo.title}
        description={page.seo.description}
        path={page.url}
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Guides', href: '/guide/types-of-labels-and-stickers' },
              { label: title },
            ]}
          />
          <h1>{title}</h1>
          <p className="page-lead">{page.seo.description}</p>
        </div>
      </div>

      <section className="section">
        <div className="wrap prose-block">
          {page.outline.map((item, i) => (
            <div key={item} className="local-sec">
              <h2>
                {i + 1}. {item}
              </h2>
              <p>
                {item.toLowerCase().includes('sub-categor') ||
                item.toLowerCase().includes('label for which')
                  ? 'Browse our sticker & label types by industry, use and material:'
                  : `Practical notes from ${brand.name} in Vasai East — WhatsApp us if you want a recommendation for your job.`}
              </p>
              {(item.toLowerCase().includes('sub-categor') ||
                item.toLowerCase().includes('label for which')) && (
                <ul className="local-links">
                  {subcategories.slice(0, 12).map((s) => (
                    <li key={s.slug}>
                      <a href={s.url}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {page.answersQuestions?.length ? (
            <div className="faq-group">
              <h2>Common questions</h2>
              <div className="faq light-faq">
                {page.answersQuestions.map((q) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>
                      Ask on WhatsApp with your use-case — we&apos;ll point you
                      to the right material and finish.
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          <a
            className="btn btn-hero-wa"
            href={whatsappChatUrl(
              `Hi ${brand.name}! I read your guide and need a recommendation.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            Ask on WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}
