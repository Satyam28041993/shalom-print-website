import { brand, faqs } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Footer() {
  return (
    <footer className="site-footer" id="faq">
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
          <p style={{ marginTop: '0.75rem' }}>
            <a href={`tel:+${brand.phoneE164}`}>{brand.phoneDisplay}</a>
            <br />
            <a
              href={whatsappChatUrl()}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp chat
            </a>
          </p>
          <div className="map-placeholder" role="img" aria-label="Map placeholder">
            Map placeholder
            <br />
            <span style={{ fontSize: '0.85rem' }}>
              {brand.mapPlaceholderNote}
            </span>
          </div>
        </div>

        <div>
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
          <p className="muted-note" style={{ color: 'rgba(255,255,255,0.55)', marginTop: '1rem' }}>
            Same-day (~{brand.promiseHours} hrs) depends on approval time during
            working hours.
          </p>
        </div>

        <div className="faq">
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
        © {new Date().getFullYear()} {brand.name} · {brand.city}, near{' '}
        {brand.nearCity}. Brand name / rates are working placeholders — swap in{' '}
        <code>src/config/brand.ts</code>.
      </div>
    </footer>
  )
}
