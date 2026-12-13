import { Navigate, useParams } from 'react-router-dom'
import { ProductLanding } from '../components/ProductLanding'
import { getCategory, getProduct } from '../data/catalog'

export function ProductDetail() {
  const { slug = '' } = useParams()
  const product = getProduct(slug)
  if (!product) return <Navigate to="/404" replace />

  const category = getCategory(product.category)

  return (
    <ProductLanding
      item={product}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        {
          label: category?.name || product.categoryName,
          href: category?.url,
        },
        { label: product.name },
      ]}
    />
  )
}
