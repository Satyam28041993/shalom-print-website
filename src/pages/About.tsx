import { Picture } from '../components/Picture'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { brand, whyDifferent } from '../config/brand'
import { categories, getPageSeo, slotBySection } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

export function About() {
  const seo = getPageSeo('/about')
  const aboutImg = slotBySection('About page')?.use as {
    alt: string
    webp_large: { url: string; w: number; h: number }
    webp_small: { url: string; w: number; h: number }
    jpg_fallback: { url: string }
  }

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/about"
        image={aboutImg?.webp_large.url}
        jsonLd={localBusinessJsonLd()}
      />
      <section className="section">
        <div className="wrap about-layout">
          <div>
            <p className="eyebrow">About</p>
            <h1>{brand.positioning}</h1>
            <p className="page-lead">
              People wasted 2–3 hours standing at a shop for artwork approval.
              We flip that — order from home, proof on WhatsApp, same-day or
              next-day for most jobs.
            </p>
            <p>
              {brand.name} is a digital sheet-printing shop in Evershine City,
              Vasai East. Upload your file, approve the proof on WhatsApp, pay
              via UPI or bank transfer, then pick up or get delivery across{' '}
              {brand.deliveryAreas}.
            </p>
          </div>
          {aboutImg ? (
            <div className="about-photo">
              <Picture
                webpSrcSet={`${aboutImg.webp_small.url} 600w, ${aboutImg.webp_large.url} 1200w`}
                jpgSrc={aboutImg.jpg_fallback.url}
                alt={aboutImg.alt}
                width={aboutImg.webp_large.w}
                height={aboutImg.webp_large.h}
                sizes="(max-width: 900px) 100vw, 520px"
                loading="eager"
                fetchPriority="high"
              />
            </div>
          ) : null}
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="wrap">
          <h2>What we print</h2>
          <div className="cat-tiles">
            {categories.map((c) => (
              <a className="cat-tile" href={c.url} key={c.slug}>
                <img src={c.thumb.url} alt="" width={80} height={80} loading="lazy" />
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Why we&apos;re different</h2>
          <div className="why-grid">
            {whyDifferent.map((item) => (
              <article className="why-item" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="wrap prose-block">
          <h2>Who runs it</h2>
          <ul className="contacts-list">
            {brand.contacts.map((c) => (
              <li key={c.phoneE164}>
                <span className="contacts-list__name">{c.name}</span>
                <a className="contacts-list__phone" href={`tel:+${c.phoneE164}`}>
                  {c.phoneDisplay}
                </a>
              </li>
            ))}
          </ul>
          <p>
            Service area: <strong>{brand.deliveryAreas}</strong>
          </p>
          <p>
            Trade rates, monthly billing, and repeat jobs from saved files —
            ask on WhatsApp.
          </p>
          <div className="hero__actions" style={{ maxWidth: 420 }}>
            <a
              className="btn btn-hero-wa"
              href={whatsappChatUrl(`Hi ${brand.name}! Tell me more about your shop.`)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
            <a className="btn btn-ghost" href="/contact">
              Contact
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
