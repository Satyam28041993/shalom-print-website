import { Contacts } from '../components/Contacts'
import { Picture } from '../components/Picture'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import { getPageSeo, slotBySection } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Contact() {
  const seo = getPageSeo('/contact')
  const img = slotBySection('Contact page')?.use as {
    alt: string
    webp_large: { url: string; w: number; h: number }
    webp_small: { url: string; w: number; h: number }
    jpg_fallback: { url: string }
  }

  const mapEmbed =
    'https://maps.google.com/maps?q=Evershine%20City%2C%20Vasai%20East%2C%20Palghar%2C%20Maharashtra%20401208&z=15&output=embed'

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/contact"
        image={img?.webp_large.url}
        jsonLd={localBusinessJsonLd()}
      />
      <section className="section">
        <div className="wrap contact-layout">
          <div>
            <p className="eyebrow">Visit / contact</p>
            <h1>{brand.name}</h1>
            <p className="page-lead">{brand.tagline}</p>
            <address style={{ fontStyle: 'normal', marginBottom: '1rem' }}>
              {brand.addressLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </address>
            <Contacts />
            <p className="contacts-wa">
              WhatsApp orders:{' '}
              <a
                href={whatsappChatUrl(
                  `Hi ${brand.name}! I want to place an order.`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                +91 96507 44197
              </a>
            </p>
            <h2>Hours</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {brand.hours.map((h) => (
                <li key={h.days} style={{ marginBottom: '0.35rem' }}>
                  <strong>{h.days}</strong> — {h.time}
                </li>
              ))}
            </ul>
            <p className="muted-note">
              Same-day (~{brand.promiseHours} hrs) depends on approval time
              during working hours. Delivery across {brand.deliveryAreas}.
            </p>
            <p>
              <a
                className="btn btn-ghost"
                href={brand.mapsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps
              </a>
            </p>
          </div>

          <div className="contact-media">
            {img ? (
              <Picture
                webpSrcSet={`${img.webp_small.url} 600w, ${img.webp_large.url} 1200w`}
                jpgSrc={img.jpg_fallback.url}
                alt={img.alt}
                width={img.webp_large.w}
                height={img.webp_large.h}
                sizes="(max-width: 900px) 100vw, 520px"
                loading="eager"
                fetchPriority="high"
              />
            ) : null}
            <iframe
              title="Evershine City, Vasai East map"
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="contact-map"
            />
          </div>
        </div>
      </section>
    </>
  )
}
