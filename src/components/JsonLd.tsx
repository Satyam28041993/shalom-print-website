import { useEffect } from 'react'
import { brand } from '../config/brand'

const SCRIPT_ID = 'shalom-localbusiness-jsonld'

/** Keeps LocalBusiness JSON-LD in sync with src/config/brand.ts */
export function JsonLd() {
  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': `${brand.siteUrl}/#business`,
      name: brand.name,
      alternateName: `${brand.name} ${brand.city}`,
      description: brand.seo.description,
      url: `${brand.siteUrl}/`,
      image: `${brand.siteUrl}${brand.logoPath}`,
      logo: `${brand.siteUrl}${brand.logoPath}`,
      telephone: `+${brand.phoneE164}`,
      email: brand.email,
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
      sameAs: [] as string[],
    }

    let el = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = SCRIPT_ID
      document.head.appendChild(el)
    }
    el.textContent = JSON.stringify(data)
  }, [])

  return null
}
