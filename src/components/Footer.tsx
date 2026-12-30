import { brand } from '../config/brand'
import { areaPages, categories, servicePages } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

const PAGES = [
  ['/', 'Home'],
  ['/instant-price', 'Sticker price'],
  ['/how-it-works', 'How it works'],
  ['/blog', 'Blog'],
  ['/about', 'About'],
  ['/faq', 'FAQ'],
  ['/contact', 'Contact'],
]

export function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="wrap site-footer__main">
        <div className="site-footer__brand">
          <a href="/">
            <img
              src={brand.footerLogoPath}
              alt={brand.name}
              width={156}
              height={64}
              loading="lazy"
            />
          </a>
          <address>{brand.addressLines.join(', ')}</address>
          <p>
            {brand.contacts.map((c) => (
              <a key={c.phoneE164} href={`tel:+${c.phoneE164}`}>
                {c.phoneDisplay}
              </a>
            ))}
          </p>
        </div>
        <nav aria-label="Products">
          <h2>Products</h2>
          <ul className="is-split">
            {categories.map((c) => (
              <li key={c.slug}>
                <a href={c.url}>{c.name}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Pages">
          <h2>Shalom Print</h2>
          <ul className="is-split">
            {PAGES.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Open</h2>
          {brand.hours.map((h) => (
            <p key={h.days}>
              {h.days}
              <br />
              {h.time}
            </p>
          ))}
          <a
            className="btn btn-wa"
            href={whatsappChatUrl(`Hi ${brand.name}! I want to place an order.`)}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp us
          </a>
        </div>
      </div>
      <div className="wrap site-footer__more">
        <details>
          <summary>Printing services in Vasai</summary>
          <p>
          {servicePages.map((s) => (
            <a key={s.url} href={s.url}>
              {s.h1.split('—')[0].trim()}
            </a>
          ))}
          </p>
        </details>
        <details>
          <summary>Areas we deliver to</summary>
          <p>
          {areaPages.map((a) => (
            <a key={a.url} href={a.url}>
              {a.area}
            </a>
          ))}
          </p>
        </details>
        <p className="site-footer__legal">
          © {new Date().getFullYear()} {brand.name}
        </p>
      </div>
    </footer>
  )
}
