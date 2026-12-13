import { brand, faqs } from '../config/brand'
import { Contacts } from './Contacts'

export function Footer() {
  return (
    <footer className="site-footer" id="contact">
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
              href={brand.mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps
            </a>
          </p>
        </div>

        <div id="hours">
          <h3>Hours</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0' }}>
            {brand.hours.map((h) => (
              <li key={h.days} style={{ marginBottom: '0.35rem' }}>
                <strong>{h.days}</strong>
                <br />
                {h.time}
              </li>
            ))}
          </ul>
          <p
            className="muted-note"
            style={{ color: 'rgba(255,255,255,0.55)', marginTop: '1rem' }}
          >
            Same-day (~{brand.promiseHours} hrs) depends on approval time during
            working hours.
          </p>
        </div>

        <div className="faq" id="faq">
          <h3>FAQs</h3>
          {faqs.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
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
