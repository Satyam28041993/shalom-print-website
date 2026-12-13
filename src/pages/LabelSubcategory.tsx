import { Navigate, useParams } from 'react-router-dom'
import { ProductLanding } from '../components/ProductLanding'
import { getLabelSubcategory } from '../data/catalog'

/**
 * Label / sticker sub-category landing pages, e.g. /products/labels/cosmetic-labels.
 * Content comes from catalog.subcategories (filled by products_spec_v2).
 * Reuses the full product-page layout.
 */
export function LabelSubcategory() {
  const { subSlug = '' } = useParams()
  const item = getLabelSubcategory(subSlug)
  if (!item) return <Navigate to="/404" replace />

  return (
    <ProductLanding
      item={item}
      eyebrow="Stickers & Labels"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        {
          label: 'Stickers & Labels',
          href: '/products/category/stickers-labels',
        },
        { label: 'Labels', href: '/products/product-labels' },
        { label: item.name },
      ]}
    />
  )
}
