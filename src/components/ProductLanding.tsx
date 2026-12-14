import { useEffect, useMemo, useRef, useState } from 'react'
import { brand } from '../config/brand'
import type { CatalogProduct, ProductImage } from '../data/catalog'
import { getAnyItem, primaryImage } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'
import { Picture, productPictureProps } from './Picture'
import { ProductCard } from './ProductCard'
import { Seo } from './Seo'

/** Shared shape for product pages and label sub-category landings. */
export type LandingContent = Pick<
  CatalogProduct,
  | 'slug'
  | 'url'
  | 'name'
  | 'category'
  | 'categoryName'
  | 'pitch'
  | 'shortDescription'
  | 'options'
  | 'price'
  | 'features'
  | 'useCases'
  | 'howToOrder'
  | 'fileGuidelines'
  | 'faqs'
  | 'relatedProducts'
  | 'images'
  | 'seo'
>

function cleanLabel(s: string) {
  return s.replace(/\s*\(on request\)/gi, '').trim()
}

export function ProductLanding({
  item,
  breadcrumbs,
  eyebrow,
}: {
  item: LandingContent
  breadcrumbs: Crumb[]
  eyebrow?: string
}) {
  const [activeImg, setActiveImg] = useState(0)
  const [size, setSize] = useState('')
  const [material, setMaterial] = useState('')
  const [finish, setFinish] = useState('')
  const [qty, setQty] = useState('')
  const [stickyVisible, setStickyVisible] = useState(false)
  const priceBoxRef = useRef<HTMLDivElement>(null)

  const sizes = item.options.sizes.map(cleanLabel)
  const materials = item.options.materials.map(cleanLabel)
  const finishes = item.options.finishes.map(cleanLabel)
  const quantities = item.options.quantities.map(cleanLabel)

  const selectedSize = size || sizes[0] || ''
  const selectedMaterial = material || materials[0] || ''
  const selectedFinish = finish || finishes[0] || ''
  const selectedQty = qty || quantities[0] || ''

  const waMessage = useMemo(() => {
    return [
      `Hi ${brand.name}! I want to order ${item.name}.`,
      `Size: ${selectedSize}`,
      `Material: ${selectedMaterial}`,
      `Finish: ${selectedFinish}`,
      `Quantity: ${selectedQty}`,
    ].join('\n')
  }, [
    item.name,
    selectedFinish,
    selectedMaterial,
    selectedQty,
    selectedSize,
  ])

  useEffect(() => {
    document.documentElement.classList.add('has-product-sticky')
    return () => document.documentElement.classList.remove('has-product-sticky')
  }, [])

  useEffect(() => {
    const el = priceBoxRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        /* Hide sticky while the in-page price box is on screen */
        setStickyVisible(!entry.isIntersecting)
      },
      { root: null, threshold: 0, rootMargin: '0px 0px -12px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [item.slug])

  const img: ProductImage = item.images[activeImg] || primaryImage(item as CatalogProduct)
  const related = item.relatedProducts
    .map((s) => getAnyItem(s))
    .filter(Boolean)
    .slice(0, 4)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: item.name,
      description: item.shortDescription,
      image: item.images.map((i) => `${brand.siteUrl}${i.webp_large.url}`),
      brand: { '@type': 'Brand', name: brand.name },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        url: `${brand.siteUrl}${item.url}`,
        seller: { '@type': 'Organization', name: brand.name },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.label,
        item: b.href ? `${brand.siteUrl}${b.href}` : `${brand.siteUrl}${item.url}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: item.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]

  return (
    <div className="has-sticky-product-bar">
      <Seo
        title={item.seo.title}
        description={item.seo.description}
        path={item.url}
        image={primaryImage(item as CatalogProduct).webp_large.url}
        type="product"
        jsonLd={jsonLd}
      />

      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      </div>

      <section className="section product-hero">
        <div className="wrap product-hero__grid">
          <div className="product-gallery">
            <div className="product-gallery__main">
              <Picture
                {...productPictureProps(img, {
                  eager: true,
                  sizes: '(max-width: 900px) 100vw, 560px',
                })}
              />
            </div>
            {item.images.length > 1 ? (
              <div className="product-gallery__thumbs" role="list">
                {item.images.map((thumb, i) => (
                  <button
                    key={thumb.key}
                    type="button"
                    className={`product-gallery__thumb${i === activeImg ? ' is-active' : ''}`}
                    onClick={() => setActiveImg(i)}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <img
                      src={thumb.thumb_400?.url || thumb.webp_small.url}
                      alt=""
                      width={72}
                      height={72}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="product-buy">
            <p className="eyebrow">{eyebrow || item.categoryName}</p>
            <h1>{item.name}</h1>
            <p className="product-buy__pitch">{item.pitch}</p>
            <p className="product-buy__desc">{item.shortDescription}</p>

            <div className="price-box" ref={priceBoxRef}>
              <div className="price-box__label">{item.price.label}</div>
              <div className="price-box__unit">{item.price.unit}</div>
              {item.price.isPlaceholder ? (
                <p className="price-box__note">
                  Starting price — get a firm quote on WhatsApp or Instant
                  price.
                </p>
              ) : null}
            </div>

            <div className="option-grid">
              <label>
                Size
                <select
                  value={selectedSize}
                  onChange={(e) => setSize(e.target.value)}
                >
                  {sizes.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Paper / material
                <select
                  value={selectedMaterial}
                  onChange={(e) => setMaterial(e.target.value)}
                >
                  {materials.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Finish
                <select
                  value={selectedFinish}
                  onChange={(e) => setFinish(e.target.value)}
                >
                  {finishes.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity
                <select
                  value={selectedQty}
                  onChange={(e) => setQty(e.target.value)}
                >
                  {quantities.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="product-buy__actions">
              <a
                className="btn btn-hero-wa"
                href={whatsappChatUrl(waMessage)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp pe order karo
              </a>
              <a className="btn btn-hero-price" href="/instant-price">
                Instant price dekho
              </a>
            </div>

            <ul className="badge-row" aria-label="Order benefits">
              <li>Min order: {item.options.minimumOrder}</li>
              <li>Same-day or next-day for most jobs</li>
              <li>Free file check</li>
              <li>{brand.deliveryAreas} delivery</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose-block">
          <h2>Features</h2>
          <ul className="feature-grid">
            {item.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="wrap prose-block">
          <h2>Use cases</h2>
          <ul className="use-list">
            {item.useCases.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose-block">
          <h2>How to order</h2>
          <ol className="steps compact-steps">
            {item.howToOrder.map((step, i) => (
              <li className="step" key={step}>
                <div className="step__num">0{i + 1}</div>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="wrap prose-block">
          <h2>File guidelines</h2>
          <ul className="guide-list">
            {item.fileGuidelines.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose-block">
          <h2>FAQ</h2>
          <div className="faq light-faq">
            {item.faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="section" style={{ background: 'var(--white)' }}>
          <div className="wrap">
            <div className="section-head">
              <h2>Related products</h2>
            </div>
            <div className="product-cards">
              {related.map((p) =>
                p ? <ProductCard key={p.slug} product={p} /> : null,
              )}
            </div>
          </div>
        </section>
      ) : null}

      <section className="cta-band">
        <div className="wrap cta-band__inner">
          <div>
            <h2>Ready to print {item.name}?</h2>
            <p>
              Approve on WhatsApp. Same-day or next-day for most jobs.
            </p>
          </div>
          <a
            className="btn btn-hero-wa"
            href={whatsappChatUrl(waMessage)}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp pe order karo
          </a>
        </div>
      </section>

      <div
        className={`sticky-product-bar${stickyVisible ? ' is-visible' : ''}`}
        aria-label="Quick order"
        aria-hidden={!stickyVisible}
      >
        <div>
          <strong>{item.price.label}</strong>
        </div>
        <a
          className="btn btn-hero-wa"
          href={whatsappChatUrl(waMessage)}
          target="_blank"
          rel="noreferrer"
          tabIndex={stickyVisible ? 0 : -1}
        >
          WhatsApp order
        </a>
      </div>
    </div>
  )
}
