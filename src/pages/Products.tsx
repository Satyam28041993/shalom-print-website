import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ProductCard } from '../components/ProductCard'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import { categories, getPageSeo, products } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Products() {
  const [params] = useSearchParams()
  const category = params.get('category') || ''
  const seo = getPageSeo('/products')

  const list = useMemo(() => {
    if (!category) return products
    return products.filter((p) => p.category === category)
  }, [category])

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path={category ? `/products?category=${category}` : '/products'}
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
          <h1>All printing products</h1>
          <p className="page-lead">
            Stickers, labels, visiting cards, letterheads, flyers and more —
            order online in {brand.city}, proof on WhatsApp.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="chip-row" role="tablist" aria-label="Categories">
            <a
              className={`filter-chip${!category ? ' is-active' : ''}`}
              href="/products"
            >
              All
            </a>
            {categories.map((c) => (
              <a
                key={c.slug}
                className={`filter-chip${category === c.slug ? ' is-active' : ''}`}
                href={`/products?category=${c.slug}`}
              >
                {c.name}
              </a>
            ))}
          </div>

          <div className="product-cards">
            {list.map((p, i) => (
              <ProductCard key={p.slug} product={p} eager={i < 2} />
            ))}
          </div>

          <div className="help-band">
            <p>Not sure what to pick?</p>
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
