import { Calculator } from '../components/Calculator'
import { Hero } from '../components/Hero'
import { Picture, productPictureProps } from '../components/Picture'
import { ProductCard } from '../components/ProductCard'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import {
  brand,
  howItWorks,
  reviewsPlaceholder,
  whyDifferent,
} from '../config/brand'
import {
  categories,
  getPageSeo,
  getProduct,
  products,
  slotBySection,
} from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

type GalleryItem = {
  key: string
  alt: string
  title: string
  linksTo: string
  webp_large: { url: string; w: number; h: number }
  webp_small: { url: string; w: number; h: number }
  jpg_fallback: { url: string; w: number; h: number }
}

type HowImg = {
  step: number
  alt: string
  webp_large: { url: string; w: number; h: number }
  webp_small: { url: string; w: number; h: number }
  jpg_fallback: { url: string }
}

type TradeImg = {
  alt: string
  webp_large: { url: string; w: number; h: number }
  webp_small: { url: string; w: number; h: number }
  jpg_fallback: { url: string }
}

const featuredSlugs = [
  'sheet-stickers',
  'die-cut-stickers',
  'product-labels',
  'visiting-cards',
  'flyers-pamphlets',
  'flex-banners',
  'invitation-cards',
  't-shirt-printing',
]

export function Home() {
  const seo = getPageSeo('/')
  const homeProducts = slotBySection('Products grid')?.use as Record<
    string,
    {
      alt: string
      webp_large: { url: string; w: number; h: number }
      webp_small: { url: string; w: number; h: number }
      jpg_fallback: { url: string; w: number; h: number }
    }
  >
  const gallery = (slotBySection('Samples')?.use || []) as GalleryItem[]
  const howImgs = (slotBySection('How it works')?.use || []) as HowImg[]
  const trade = slotBySection('Trade band')?.use as TradeImg
  const featured = featuredSlugs
    .map((s) => getProduct(s))
    .filter(Boolean)
    .slice(0, 8)

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/"
        jsonLd={localBusinessJsonLd()}
      />
      <Hero />

      <section className="section calc-section" id="calculator">
        <div className="wrap">
          <Calculator />
          <p style={{ marginTop: '1rem' }}>
            <a href="/instant-price">Open full Instant price page →</a>
          </p>
        </div>
      </section>

      <section className="section" id="products" style={{ background: 'var(--white)' }}>
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Products</p>
            <h2>What we print</h2>
            <p>
              Stickers, labels, visiting cards, flyers and more — each with its
              own page, options and WhatsApp order.
            </p>
          </div>

          <div className="cat-tiles">
            {categories.map((c) => (
              <a className="cat-tile" href={c.url} key={c.slug}>
                <img
                  src={c.thumb.url}
                  alt=""
                  width={72}
                  height={72}
                  loading="lazy"
                />
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                </div>
              </a>
            ))}
          </div>

          <div className="product-grid home-product-grid">
            {(['sheet-stickers', 'die-cut-stickers', 'product-labels', 'visiting-cards'] as const).map(
              (slug) => {
                const p = getProduct(slug)
                const img = homeProducts?.[slug]
                if (!p || !img) return null
                return (
                  <a key={slug} className="product-tile" href={p.url}>
                    <div className="product-tile__media">
                      <Picture
                        {...productPictureProps(img, {
                          sizes: '(max-width: 560px) 100vw, 280px',
                        })}
                      />
                    </div>
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.pitch}</p>
                      <div className="product-tile__price">
                        {p.price.label}{' '}
                        <span className="badge-placeholder">Placeholder</span>
                      </div>
                    </div>
                  </a>
                )
              },
            )}
          </div>

          <div className="product-cards" style={{ marginTop: '1.5rem' }}>
            {featured.map((p) =>
              p ? <ProductCard key={p.slug} product={p} /> : null,
            )}
          </div>
          <p style={{ marginTop: '1.25rem' }}>
            <a className="btn btn-ghost" href="/products">
              View all {products.length} products
            </a>
          </p>
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">How it works</p>
            <h2>Four steps. No shop queue.</h2>
            <p>
              Upload from home, approve on WhatsApp, pick up or get delivery
              across {brand.deliveryAreas}.
            </p>
          </div>
          <ol className="how-grid">
            {howItWorks.map((s) => {
              const img = howImgs.find((i) => i.step === s.step)
              return (
                <li className="how-card" key={s.step}>
                  {img ? (
                    <Picture
                      webpSrcSet={`${img.webp_small.url} ${img.webp_small.w}w, ${img.webp_large.url} ${img.webp_large.w}w`}
                      jpgSrc={img.jpg_fallback.url}
                      alt={img.alt}
                      width={img.webp_large.w}
                      height={img.webp_large.h}
                      sizes="(max-width: 760px) 50vw, 220px"
                      loading="lazy"
                    />
                  ) : null}
                  <div className="step__num">0{s.step}</div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              )
            })}
          </ol>
          <p style={{ marginTop: '1.25rem' }}>
            <a href="/how-it-works">Full how it works →</a>
          </p>
        </div>
      </section>

      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Why we&apos;re different</p>
            <h2>Built for Vasai&apos;s print pain</h2>
            <p>
              People waste 2–3 hours standing at a shop for artwork approval.
              We flip that: order from home, proof on WhatsApp, ready same day.
            </p>
          </div>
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

      <section
        className="trade-strip trade-strip--photo"
        id="trade"
        style={
          trade
            ? {
                backgroundImage: `linear-gradient(100deg, rgba(14,42,52,0.92), rgba(35,31,32,0.88) 50%, rgba(58,16,40,0.9)), url(${trade.webp_large.url})`,
              }
            : undefined
        }
      >
        <div className="wrap trade-strip__inner">
          <div>
            <p className="eyebrow" style={{ color: 'var(--yellow)' }}>
              Businesses &amp; trade
            </p>
            <h2>Trade rates, monthly billing, saved files.</h2>
            <p>
              Agencies, cafés, clinics, and local shops — repeat jobs from your
              last approved artwork. GST invoices every time.
            </p>
            <div className="trade-points">
              <span className="pill">Trade rate sheet</span>
              <span className="pill">Monthly billing</span>
              <span className="pill">Repeat from saved files</span>
            </div>
          </div>
          <a
            className="btn btn-primary"
            href={whatsappChatUrl(
              `Hi ${brand.name}! Interested in trade / monthly billing for our business in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            Talk trade on WhatsApp
          </a>
        </div>
      </section>

      <section className="section" id="work">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Samples</p>
            <h2>Samples &amp; early feedback</h2>
            <p>
              Sample visuals for the kinds of jobs we print — tap through to
              product pages.
            </p>
          </div>
          <div className="work-grid">
            {gallery.map((w) => (
              <a className="work-tile work-tile--photo" href={w.linksTo} key={w.key}>
                <Picture
                  webpSrcSet={`${w.webp_small.url} 600w, ${w.webp_large.url} 1200w`}
                  jpgSrc={w.jpg_fallback.url}
                  alt={w.alt}
                  width={w.webp_large.w}
                  height={w.webp_large.h}
                  sizes="(max-width: 800px) 50vw, 25vw"
                  loading="lazy"
                />
                <span className="work-tile__tag">Sample</span>
                <h3>{w.title}</h3>
              </a>
            ))}
          </div>
          <div className="reviews">
            {reviewsPlaceholder.map((r) => (
              <blockquote className="review" key={r.name}>
                <div className="review__stars" aria-label={`${r.rating} stars`}>
                  {'★'.repeat(r.rating)}
                </div>
                <p>{r.text}</p>
                <footer className="review__name">
                  {r.name} · <span className="badge-placeholder">Placeholder</span>
                </footer>
              </blockquote>
            ))}
          </div>
          <p style={{ marginTop: '1.5rem' }}>
            <a className="btn btn-ghost" href="/order">
              Start an order
            </a>
          </p>
        </div>
      </section>
    </>
  )
}
