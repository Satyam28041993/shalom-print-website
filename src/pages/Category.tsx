import { Navigate, useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ProductCard } from '../components/ProductCard'
import { Seo } from '../components/Seo'
import {
  categories,
  getCategory,
  productsInCategory,
} from '../data/catalog'

export function Category() {
  const { slug = '' } = useParams()
  const category = getCategory(slug)
  if (!category) return <Navigate to="/404" replace />

  const list = productsInCategory(slug)
  const others = categories.filter((c) => c.slug !== slug)
  const isStickers = slug === 'stickers-labels'

  return (
    <>
      <Seo
        title={category.seo.title}
        description={category.seo.description}
        path={category.url}
        image={category.thumb.url}
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products', href: '/products' },
              { label: category.name },
            ]}
          />
          <h1>{category.name}</h1>
          <p className="page-lead">{category.blurb}</p>
          {isStickers ? (
            <p>
              <a className="btn btn-ghost" href="/products/stickers-labels">
                Browse all label types →
              </a>
            </p>
          ) : null}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="product-cards">
            {list.map((p, i) => (
              <ProductCard key={p.slug} product={p} eager={i < 2} />
            ))}
          </div>

          <div className="other-cats">
            <h2>Other categories</h2>
            <div className="chip-row">
              {others.map((c) => (
                <a key={c.slug} className="filter-chip" href={c.url}>
                  {c.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
