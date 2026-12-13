import { Link } from 'react-router-dom'
import { Calculator } from '../components/Calculator'
import { Hero } from '../components/Hero'
import {
  brand,
  howItWorks,
  products,
  reviewsPlaceholder,
  whyDifferent,
  workPlaceholders,
} from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Home() {
  return (
    <>
      <Hero />

      <section className="section calc-section" id="calculator">
        <div className="wrap">
          <Calculator />
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">How it works</p>
            <h2>Four steps. No shop queue.</h2>
            <p>
              Upload from home, approve on WhatsApp, pick up or get delivery
              across {brand.deliveryAreas}.
            </p>
          </div>
          <ol className="steps">
            {howItWorks.map((s) => (
              <li className="step" key={s.step}>
                <div className="step__num">0{s.step}</div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" id="products" style={{ background: 'var(--white)' }}>
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Products</p>
            <h2>What we print first</h2>
            <p>
              Sheet stickers, die-cuts, labels, visiting cards — with matte /
              gloss / velvet lamination and full die-cutting in-house.
            </p>
          </div>
          <div className="product-grid">
            {products.map((p) => (
              <a
                key={p.id}
                className="product-tile"
                href={`/#calculator`}
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById('calculator')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }}
              >
                <div className="product-tile__media">{p.photoPlaceholder}</div>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.blurb}</p>
                  <div className="product-tile__price">
                    {p.fromPriceLabel}{' '}
                    <span className="badge-placeholder">Placeholder</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Why we&apos;re different</p>
            <h2>Built for Vasai&apos;s print pain</h2>
            <p>
              People waste 2–3 hours standing at a shop for artwork approval.
              We flip that: order from home, proof on WhatsApp, ready same day.
            </p>
          </div>
          <div className="why-grid">
            {whyDifferent.map((item) => (
              <article className="why-item" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="trade-strip" id="trade">
        <div className="wrap trade-strip__inner">
          <div>
            <p className="eyebrow" style={{ color: 'var(--yellow)' }}>
              Businesses &amp; trade
            </p>
            <h2>Trade rates, monthly billing, saved files.</h2>
            <p>
              Agencies, cafés, clinics, and local shops — repeat jobs from your
              last approved artwork. GST invoices every time.
            </p>
            <div className="trade-points">
              <span className="pill">Trade rate sheet</span>
              <span className="pill">Monthly billing</span>
              <span className="pill">Repeat from saved files</span>
            </div>
          </div>
          <a
            className="btn btn-primary"
            href={whatsappChatUrl(
              `Hi ${brand.name}! Interested in trade / monthly billing for our business in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            Talk trade on WhatsApp
          </a>
        </div>
      </section>

      <section className="section" id="work">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Real work + reviews</p>
            <h2>Samples &amp; early feedback</h2>
            <p>
              Placeholders until we shoot the first jobs — clearly marked so
              nothing pretends to be live customer content.
            </p>
          </div>
          <div className="work-grid">
            {workPlaceholders.map((w) => (
              <article className="work-tile" key={w.title}>
                <span className="badge-placeholder">Placeholder photo</span>
                <span className="work-tile__tag">{w.tag}</span>
                <h3>{w.title}</h3>
              </article>
            ))}
          </div>
          <div className="reviews">
            {reviewsPlaceholder.map((r) => (
              <blockquote className="review" key={r.name}>
                <div className="review__stars" aria-label={`${r.rating} stars`}>
                  {'★'.repeat(r.rating)}
                </div>
                <p>{r.text}</p>
                <footer className="review__name">
                  {r.name} · <span className="badge-placeholder">Placeholder</span>
                </footer>
              </blockquote>
            ))}
          </div>
          <p style={{ marginTop: '1.5rem' }}>
            <Link className="btn btn-ghost" to="/order">
              Start an order
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}
