import { useEffect } from 'react'
import { brand } from '../config/brand'

export type SeoProps = {
  title: string
  description: string
  path?: string
  image?: string
  type?: 'website' | 'product'
  noindex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(
    `meta[${attr}="${key}"]`,
  ) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(
    `link[rel="${rel}"]`,
  ) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

const JSONLD_ID = 'shalom-page-jsonld'

/** Absolute URL with trailing slash (server 301s bare dirs to slash). */
export function canonicalUrl(path = '/') {
  if (!path || path === '/') return `${brand.siteUrl}/`
  const clean = (path.startsWith('/') ? path : `/${path}`).replace(/\/+$/, '')
  return `${brand.siteUrl}${clean}/`
}

export function Seo({
  title,
  description,
  path = '/',
  image = brand.ogImagePath,
  type = 'website',
  noindex = false,
  jsonLd,
}: SeoProps) {
  useEffect(() => {
    const url = canonicalUrl(path)
    const img = image.startsWith('http')
      ? image
      : `${brand.siteUrl}${image}`

    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    upsertLink('canonical', url)

    upsertMeta('property', 'og:type', type === 'product' ? 'product' : 'website')
    upsertMeta('property', 'og:site_name', brand.name)
    upsertMeta('property', 'og:locale', 'en_IN')
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:image', img)

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', img)

    let script = document.getElementById(JSONLD_ID) as HTMLScriptElement | null
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script')
        script.type = 'application/ld+json'
        script.id = JSONLD_ID
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(jsonLd)
    } else if (script) {
      script.remove()
    }
  }, [title, description, path, image, type, noindex, jsonLd])

  return null
}

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${brand.siteUrl}/#business`,
    name: brand.name,
    alternateName: `${brand.name} ${brand.city}`,
    description: brand.seo.description,
    url: `${brand.siteUrl}/`,
    image: `${brand.siteUrl}${brand.ogImagePath}`,
    logo: `${brand.siteUrl}${brand.logoPath}`,
    telephone: [`+${brand.contacts[0].phoneE164}`, `+${brand.contacts[1].phoneE164}`],
    priceRange: '₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: brand.address.streetAddress,
      addressLocality: brand.address.addressLocality,
      addressRegion: brand.address.addressRegion,
      postalCode: brand.address.postalCode,
      addressCountry: brand.address.addressCountry,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: brand.geo.latitude,
      longitude: brand.geo.longitude,
    },
    areaServed: [
      { '@type': 'City', name: 'Vasai' },
      { '@type': 'City', name: 'Virar' },
      { '@type': 'City', name: 'Nallasopara' },
    ],
    openingHoursSpecification: brand.openingHoursSpec.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dayOfWeek,
      opens: h.opens,
      closes: h.closes,
    })),
  }
}
