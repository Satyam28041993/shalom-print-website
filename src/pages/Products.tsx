import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import {
  allCatalogItems,
  getPageSeo,
  menuStructure,
  type MenuColumn,
} from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

function columnKey(col: MenuColumn) {
  return col.url
}

function findColumn(catParam: string | null): MenuColumn {
  if (catParam) {
    const decoded = decodeURIComponent(catParam)
    const byUrl = menuStructure.find(
      (c) => c.url === decoded || c.url.endsWith(decoded) || decoded.includes(c.url),
    )
    if (byUrl) return byUrl
    const byLabel = menuStructure.find(
      (c) => c.label.toLowerCase() === decoded.toLowerCase(),
    )
    if (byLabel) return byLabel
    const bySlug = menuStructure.find((c) => c.url.includes(decoded))
    if (bySlug) return bySlug
  }
  return menuStructure[0]
}

function productForUrl(url: string) {
  return allCatalogItems.find((p) => p.url === url)
}

export function Products() {
  const [params, setSearchParams] = useSearchParams()
  const seo = getPageSeo('/products')
  const initial = findColumn(params.get('cat'))
  const [activeUrl, setActiveUrl] = useState(columnKey(initial))

  useEffect(() => {
    setActiveUrl(columnKey(findColumn(params.get('cat'))))
  }, [params])

  const active = useMemo(
    () => menuStructure.find((c) => c.url === activeUrl) || menuStructure[0],
    [activeUrl],
  )
  const groups = active.groups || []
  const itemCount = groups.reduce((n, g) => n + g.items.length, 0)

  const selectColumn = (col: MenuColumn) => {
    setActiveUrl(col.url)
    setSearchParams({ cat: col.url }, { replace: true })
  }

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path={
          activeUrl
            ? `/products?cat=${encodeURIComponent(activeUrl)}`
            : '/products'
        }
        jsonLd={localBusinessJsonLd()}
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products' },
            ]}
          />
          <h1>Product catalogue</h1>
          <p className="page-lead">
            Browse every print we make — stickers, labels, cards, flyers,
            packaging and more. Pick a category, choose your print type, and get
            a proof on WhatsApp. Made in {brand.city}, delivered same-day or
            next-day for most jobs.
          </p>
        </div>
      </div>

      <section className="section catalog-section">
        <div className="wrap">
          <div className="catalog-browse">
            <aside className="catalog-browse__cats" aria-label="Categories">
              <p className="catalog-browse__cats-label">Categories</p>
              {menuStructure.map((c) => (
                <button
                  key={c.url}
                  type="button"
                  className={`catalog-browse__cat${
                    c.url === active.url ? ' is-active' : ''
                  }`}
                  onClick={() => selectColumn(c)}
                >
                  <img src={c.thumb} alt="" width={40} height={40} loading="lazy" />
                  <span>
                    <strong>{c.label}</strong>
                    <small>
                      {(c.groups || []).reduce((n, g) => n + g.items.length, 0)}{' '}
                      options
                    </small>
                  </span>
                </button>
              ))}
            </aside>

            <div className="catalog-browse__panel">
              <div className="catalog-browse__head">
                <div>
                  <h2>{active.label}</h2>
                  <p>
                    {itemCount} print options in this category
                    {active.url.includes('stickers-labels')
                      ? ' — including industry, use and material label types'
                      : ''}
                    .
                  </p>
                </div>
                <div className="catalog-browse__head-links">
                  {active.url.includes('stickers-labels') ? (
                    <a href="/products/stickers-labels">Stickers &amp; labels hub →</a>
                  ) : (
                    <a href={active.url}>Category page →</a>
                  )}
                </div>
              </div>

              {groups.map((g) => (
                <div className="catalog-browse__group" key={g.label} id={`group-${g.label}`}>
                  <h3>{g.label}</h3>
                  <div className="catalog-browse__grid">
                    {g.items.map((item) => {
                      const product = productForUrl(item.url)
                      const thumb =
                        item.thumb ||
                        product?.images?.[0]?.thumb_400?.url ||
                        product?.images?.[0]?.webp_small?.url
                      const price = product?.price?.label
                      return (
                        <a className="catalog-browse__item" href={item.url} key={item.url}>
                          <span className="catalog-browse__thumb">
                            {thumb ? (
                              <img src={thumb} alt="" width={72} height={72} loading="lazy" />
                            ) : null}
                          </span>
                          <span className="catalog-browse__meta">
                            <strong>{item.label}</strong>
                            {product?.pitch ? <em>{product.pitch}</em> : null}
                            {price ? <span>{price}</span> : null}
                          </span>
                        </a>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="help-band">
            <p>Need help picking the right print?</p>
            <a
              className="btn btn-wa"
              href={whatsappChatUrl(
                `Hi ${brand.name}! Help me choose the right print product.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
