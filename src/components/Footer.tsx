import { brand, faqs } from '../config/brand'
import {
  areaPages,
  categories,
  guidePages,
  servicePages,
} from '../data/catalog'
import { Contacts } from './Contacts'

export function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="wrap footer-grid footer-grid--wide">
        <div>
          <p className="eyebrow" style={{ color: 'var(--yellow)' }}>
            Visit / contact
          </p>
          <h2>{brand.name}</h2>
          <p style={{ marginBottom: '0.75rem' }}>{brand.tagline}</p>
          <address style={{ fontStyle: 'normal' }}>
            {brand.addressLines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </address>
          <Contacts tone="dark" />
          <p style={{ marginTop: '0.85rem' }}>
            <a
              className="btn btn-secondary"
              style={{ minHeight: 42, padding: '0.45rem 0.95rem' }}
              href="/contact"
            >
              Contact page
            </a>
          </p>
        </div>

        <div>
          <h3>Products</h3>
          <ul className="footer-list">
            <li>
              <a href="/products">All products</a>
            </li>
            <li>
              <a href="/products/stickers-labels">Stickers &amp; labels hub</a>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <a href={c.url}>{c.name}</a>
              </li>
            ))}
            <li>
              <a href="/instant-price">Instant price</a>
            </li>
          </ul>
        </div>

        <div>
          <h3>Services &amp; guides</h3>
          <ul className="footer-list">
            {servicePages.map((s) => (
              <li key={s.url}>
                <a href={s.url}>{s.h1.split('—')[0].trim()}</a>
              </li>
            ))}
            {guidePages.map((g) => (
              <li key={g.url}>
                <a href={g.url}>{g.seo.title.split('|')[0].trim()}</a>
              </li>
            ))}
            <li>
              <a href="/how-it-works">How it works</a>
            </li>
            <li>
              <a href="/faq">FAQ</a>
            </li>
            <li>
              <a href="/about">About</a>
            </li>
          </ul>
        </div>

        <div className="faq" id="faq">
          <h3>FAQs</h3>
          {faqs.slice(0, 3).map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
          <p style={{ marginTop: '0.75rem' }}>
            <a href="/faq">More FAQs →</a>
          </p>
        </div>
      </div>

      <div className="wrap footer-areas">
        <strong>We deliver in:</strong>{' '}
        {areaPages.map((a, i) => (
          <span key={a.url}>
            <a href={a.url}>{a.area}</a>
            {i < areaPages.length - 1 ? ', ' : ''}
          </span>
        ))}
        . Delivery available in Naigaon, Palghar and Mira Road &amp; Bhayandar.
      </div>

      <div className="wrap footer-meta">
        © {new Date().getFullYear()} {brand.name} · Evershine City, Vasai East ·{' '}
        {brand.region}. Print rates on this site are marked placeholder until
        commercial rates are locked. Large sizes available beyond 13×19″ sheets.
      </div>
    </footer>
  )
}
