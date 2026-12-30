import { Contacts } from '../components/Contacts'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { brand } from '../config/brand'
import { getPageSeo } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Contact() {
  const seo = getPageSeo('/contact')
  const mapEmbed =
    'https://maps.google.com/maps?q=Evershine%20City%2C%20Vasai%20East%2C%20Palghar%2C%20Maharashtra%20401208&z=15&output=embed'

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/contact"
        jsonLd={localBusinessJsonLd()}
      />
      <section className="section">
        <div className="wrap contact-layout">
          <div>
            <p className="eyebrow">{brand.name}</p>
            <h1>Visit us in Vasai East</h1>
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
              Same-day or next-day for most jobs, once you approve during working
              hours. Delivery across {brand.deliveryAreas}.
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
