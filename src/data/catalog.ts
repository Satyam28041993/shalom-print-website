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
  kind?: 'product' | 'subcategory'
  name: string
  category: string
  categoryName: string
  subcategoryGroup?: string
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
  calculatorLink?: string | null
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
  needsShopConfirmation?: string | null
}

export type CatalogCategory = {
  slug: string
  name: string
  blurb: string
  thumb: ImgRef
  products: string[]
  url: string
  filterUrl: string
  groups?: Array<{ group: string; products: string[] }>
  seo: { title: string; description: string }
}

export type MenuGroup = {
  label: string
  items: Array<{ label: string; url: string; thumb?: string }>
}

export type MenuColumn = {
  label: string
  url: string
  thumb: string
  groups?: MenuGroup[]
  items?: Array<{ label: string; url: string; thumb?: string }>
  subItems?: Array<{ label: string; url: string }>
}

export type LocalSeoPage = {
  id: string
  url: string
  type: string
  area?: string
  h1: string
  intro: string
  seo: { title: string; description: string }
  sections: Array<{ h2: string; body: string; links?: string[] }>
  faqs?: { q: string; a: string }[]
  keywords?: unknown
  internalLinks?: string[]
  linkedPages?: string[]
  images?: unknown
}

export type GuidePage = {
  id: string
  url: string
  type: string
  seo: { title: string; description: string }
  outline: string[]
  answersQuestions?: string[]
  keywords?: unknown
}

type Catalog = {
  meta: {
    brand: string
    site: string
    tagline: string
    priceRule: string
    capabilityNote?: string
    contacts: {
      kamlesh: string
      satyam: string
      whatsapp: string
      address: string
      hours: Record<string, string>
      deliveryNote?: string
    }
    urlPattern?: Record<string, unknown>
  }
  categories: CatalogCategory[]
  products: CatalogProduct[]
  pages: Array<{
    id: string
    url: string
    type: string
    outline?: string[]
    seo?: { title: string; description: string }
  }>
  menuStructure: MenuColumn[]
  sitemapUrls: string[]
  localSeoPages: {
    notes?: string
    areaPages: LocalSeoPage[]
    servicePages: LocalSeoPage[]
    guidePages: GuidePage[]
  }
  otherPlaceholderSlots?: {
    note: string
    slots: Array<{ section: string; use: unknown }>
  }
}

export const catalog = raw as Catalog

export const categories = catalog.categories
export const allCatalogItems = catalog.products
export const products = catalog.products.filter((p) => p.kind !== 'subcategory')
export const subcategories = catalog.products.filter(
  (p) => p.kind === 'subcategory',
)
export const menuStructure = catalog.menuStructure
export const pages = catalog.pages
export const areaPages = catalog.localSeoPages.areaPages
export const servicePages = catalog.localSeoPages.servicePages
export const guidePages = catalog.localSeoPages.guidePages
export const sitemapUrls = catalog.sitemapUrls

export function getProduct(slug: string): CatalogProduct | undefined {
  return products.find((p) => p.slug === slug)
}

export function getAnyItem(slug: string): CatalogProduct | undefined {
  return allCatalogItems.find((p) => p.slug === slug)
}

export function getLabelSubcategory(
  slug: string,
): CatalogProduct | undefined {
  return subcategories.find(
    (s) =>
      s.slug === slug ||
      s.url === `/products/stickers-labels/${slug}` ||
      s.url.endsWith(`/${slug}`),
  )
}

export function getCategory(slug: string): CatalogCategory | undefined {
  return categories.find((c) => c.slug === slug)
}

export function productsInCategory(slug: string): CatalogProduct[] {
  const cat = getCategory(slug)
  if (!cat) return []
  return cat.products
    .map((s) => getAnyItem(s))
    .filter((p): p is CatalogProduct => !!p && p.kind !== 'subcategory')
}

export function stickerLabelGroups(): Array<{
  group: string
  items: CatalogProduct[]
}> {
  const cat = getCategory('stickers-labels')
  const groups = cat?.groups || []
  return groups.map((g) => ({
    group: g.group,
    items: g.products
      .map((s) => getAnyItem(s))
      .filter((p): p is CatalogProduct => Boolean(p)),
  }))
}

export function getPageSeo(url: string): { title: string; description: string } {
  const page = pages.find((p) => p.url === url)
  if (page?.seo) return page.seo
  const product = allCatalogItems.find((p) => p.url === url)
  if (product?.seo) return product.seo
  const local = [...areaPages, ...servicePages].find((p) => p.url === url)
  if (local?.seo) return local.seo
  const guide = guidePages.find((p) => p.url === url)
  if (guide?.seo) return guide.seo
  const cat = categories.find((c) => c.url === url)
  if (cat?.seo) return cat.seo
  return {
    title: 'Shalom Print | Digital Printing Vasai',
    description: catalog.meta.tagline,
  }
}

function normalizePath(url: string): string {
  if (!url || url === '/') return '/'
  return url.replace(/\/+$/, '') || '/'
}

export function getLocalPage(url: string): LocalSeoPage | undefined {
  const clean = normalizePath(url)
  return [...areaPages, ...servicePages].find(
    (p) => normalizePath(p.url) === clean,
  )
}

export function getGuidePage(urlOrSlug: string): GuidePage | undefined {
  const url = urlOrSlug.startsWith('/')
    ? urlOrSlug
    : `/guide/${urlOrSlug}`
  const clean = normalizePath(url)
  return guidePages.find((p) => normalizePath(p.url) === clean)
}

export function allRoutes(): string[] {
  const routes = new Set<string>(sitemapUrls)
  routes.add('/404')
  routes.add('/products/stickers-labels')
  return [...routes].sort((a, b) => a.localeCompare(b))
}

export function slotBySection(sectionPart: string) {
  return catalog.otherPlaceholderSlots?.slots.find((s) =>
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

export function deliveryAreasList(): string[] {
  return areaPages.map((a) => a.area || a.h1).filter(Boolean) as string[]
}
