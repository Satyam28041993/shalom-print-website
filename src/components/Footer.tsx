import { brand, faqs } from '../config/brand'
import { categories } from '../data/catalog'
import { Contacts } from './Contacts'

export function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="wrap footer-grid">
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
          <h3>Explore</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0' }}>
            <li>
              <a href="/products">All products</a>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <a href={c.url}>{c.name}</a>
              </li>
            ))}
            <li>
              <a href="/how-it-works">How it works</a>
            </li>
            <li>
              <a href="/about">About</a>
            </li>
            <li>
              <a href="/instant-price">Instant price</a>
            </li>
            <li>
              <a href="/faq">FAQ</a>
            </li>
          </ul>
        </div>

        <div className="faq" id="faq">
          <h3>FAQs</h3>
          {faqs.slice(0, 4).map((item) => (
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

      <div className="wrap footer-meta">
        © {new Date().getFullYear()} {brand.name} · Evershine City, Vasai East ·{' '}
        {brand.region}. Print rates on this site are marked placeholder until
        commercial rates are locked.
      </div>
    </footer>
  )
}
