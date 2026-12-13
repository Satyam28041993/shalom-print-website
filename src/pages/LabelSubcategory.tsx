import { Navigate, useParams } from 'react-router-dom'
import { ProductLanding } from '../components/ProductLanding'
import { getLabelSubcategory } from '../data/catalog'

/** Sub-category landings at /products/stickers-labels/:subSlug */
export function LabelSubcategory() {
  const { subSlug = '' } = useParams()
  const item = getLabelSubcategory(subSlug)
  if (!item) return <Navigate to="/404" replace />

  return (
    <ProductLanding
      item={item}
      eyebrow={item.subcategoryGroup || 'Stickers & Labels'}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        {
          label: 'Stickers & Labels',
          href: '/products/stickers-labels',
        },
        { label: item.name },
      ]}
    />
  )
}
