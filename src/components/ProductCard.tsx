import type { CatalogProduct } from '../data/catalog'
import { primaryImage } from '../data/catalog'
import { Picture, productPictureProps } from './Picture'

export function ProductCard({
  product,
  eager = false,
}: {
  product: CatalogProduct
  eager?: boolean
}) {
  const img = primaryImage(product)
  return (
    <article className="product-card">
      <a className="product-card__media" href={product.url}>
        <Picture
          {...productPictureProps(img, {
            eager,
            sizes: '(max-width: 560px) 50vw, (max-width: 900px) 33vw, 280px',
          })}
        />
      </a>
      <div className="product-card__body">
        <h3>
          <a href={product.url}>{product.name}</a>
        </h3>
        <p className="product-card__pitch">{product.pitch}</p>
        <div className="product-card__meta">
          <span className="product-card__price">{product.price.label}</span>
          {product.price.isPlaceholder ? (
            <span className="badge-placeholder">Placeholder</span>
          ) : null}
        </div>
        <p className="product-card__note">Min: {product.options.minimumOrder}</p>
        <a className="btn btn-ghost product-card__cta" href={product.url}>
          Details
        </a>
      </div>
    </article>
  )
}
