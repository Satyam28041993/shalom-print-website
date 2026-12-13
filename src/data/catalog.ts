import raw from './catalog.json'

export type ImgRef = {
  url: string
  w: number
  h: number
  bytes?: number
}

export type ProductImage = {
  key: string
  alt: string
  webp_large: ImgRef
  webp_small: ImgRef
  jpg_fallback: ImgRef
  thumb_400?: ImgRef
}

export type CatalogProduct = {
  slug: string
  url: string
  name: string
  category: string
  categoryName: string
  pitch: string
  shortDescription: string
  options: {
    sizes: string[]
    materials: string[]
    finishes: string[]
    quantities: string[]
    minimumOrder: string
  }
  price: {
    label: string
    isPlaceholder: boolean
    unit: string
    note: string
  }
  calculatorLink?: string
  features: string[]
  useCases: string[]
  howToOrder: string[]
  fileGuidelines: string[]
  faqs: { q: string; a: string }[]
  relatedProducts: string[]
  images: ProductImage[]
  thumbnail?: ProductImage | ImgRef | { url: string }
  seo: { title: string; description: string }
  cta: { whatsappUrl: string; label: string }
  needsShopConfirmation: string | null
}

export type CatalogCategory = {
  slug: string
  name: string
  blurb: string
  thumb: ImgRef
  products: string[]
  url: string
  filterUrl: string
  seo: { title: string; description: string }
}

export type CatalogPage = {
  id: string
  url: string
  type: string
  outline: string[]
  seo: { title: string; description: string }
  images?: unknown
}

/**
 * Label / sticker sub-category landings (v2+).
 * URL pattern: /products/labels/<slug>
 * Same content shape as a product page so ProductLanding can render them.
 */
export type CatalogSubcategory = CatalogProduct & {
  parentProduct?: string
  parentCategory?: string
  menuGroup?: string
}

type Catalog = {
  meta: {
    brand: string
    site: string
    tagline: string
    priceRule: string
    contacts: {
      kamlesh: string
      satyam: string
      whatsapp: string
      address: string
      hours: Record<string, string>
    }
  }
  categories: CatalogCategory[]
  products: CatalogProduct[]
  /** Populated from products_spec_v2.json when available */
  subcategories?: CatalogSubcategory[]
  pages: CatalogPage[]
  otherPlaceholderSlots: {
    note: string
    slots: Array<{
      section: string
      currentState?: string
      use: unknown
    }>
  }
  menuStructure: Array<{
    label: string
    url: string
    thumb: string
    items: Array<{ label: string; url: string }>
    /** Optional nested label sub-categories under Stickers & Labels */
    subItems?: Array<{ label: string; url: string }>
  }>
}

export const catalog = raw as Catalog

export const categories = catalog.categories
export const products = catalog.products
export const subcategories: CatalogSubcategory[] = catalog.subcategories || []
export const menuStructure = catalog.menuStructure
export const pages = catalog.pages

export function getProduct(slug: string): CatalogProduct | undefined {
  return products.find((p) => p.slug === slug)
}

export function getLabelSubcategory(
  slug: string,
): CatalogSubcategory | undefined {
  return subcategories.find(
    (s) =>
      s.slug === slug ||
      s.url === `/products/labels/${slug}` ||
      s.url.endsWith(`/${slug}`),
  )
}

export function getCategory(slug: string): CatalogCategory | undefined {
  return categories.find((c) => c.slug === slug)
}

/** Label sub-categories for the Stickers & Labels mega-menu column. */
export function labelMenuItems(): Array<{ label: string; url: string }> {
  const fromMenu = menuStructure.find((m) =>
    m.url.includes('stickers-labels'),
  )?.subItems
  if (fromMenu?.length) return fromMenu
  return subcategories.map((s) => ({
    label: s.name,
    url: s.url.startsWith('/products/labels/')
      ? s.url
      : `/products/labels/${s.slug}`,
  }))
}

export function productsInCategory(slug: string): CatalogProduct[] {
  const cat = getCategory(slug)
  if (!cat) return []
  return cat.products
    .map((s) => getProduct(s))
    .filter((p): p is CatalogProduct => Boolean(p))
}

export function getPageSeo(url: string): { title: string; description: string } {
  const page = pages.find((p) => p.url === url)
  if (page?.seo) return page.seo
  const product = products.find((p) => p.url === url)
  if (product?.seo) return product.seo
  return {
    title: 'Shalom Print | Digital Printing Vasai',
    description: catalog.meta.tagline,
  }
}

export function allRoutes(): string[] {
  const routes = new Set<string>([
    '/',
    '/products',
    '/about',
    '/how-it-works',
    '/faq',
    '/contact',
    '/instant-price',
    '/order',
    '/404',
  ])
  for (const c of categories) routes.add(c.url)
  for (const p of products) routes.add(p.url)
  for (const s of subcategories) {
    routes.add(
      s.url.startsWith('/products/labels/')
        ? s.url
        : `/products/labels/${s.slug}`,
    )
  }
  return [...routes].sort((a, b) => a.localeCompare(b))
}

export function slotBySection(sectionPart: string) {
  return catalog.otherPlaceholderSlots.slots.find((s) =>
    s.section.toLowerCase().includes(sectionPart.toLowerCase()),
  )
}

export function primaryImage(product: CatalogProduct): ProductImage {
  return product.images[0]
}

export function thumbUrl(product: CatalogProduct): string {
  const img = product.images[0]
  return img.thumb_400?.url || img.webp_small.url
}
