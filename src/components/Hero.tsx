import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__cmyk hero__cmyk--1" aria-hidden="true" />
      <div className="hero__cmyk hero__cmyk--2" aria-hidden="true" />

      <div className="wrap hero__content">
        <p className="hero__brand">
          SHALOM <span>PRINT</span>
        </p>
        <p className="hero__positioning">{brand.positioning}</p>
        <h1 id="hero-heading">
          Line mein khade rehna band. Ghar baithe order karo, WhatsApp pe
          approve karo, {brand.promiseHours} ghante mein ready.
        </h1>
        <p className="hero__lead">
          Instant price online. File check + proof on every order. Pickup in{' '}
          {brand.city} or delivery across {brand.deliveryAreas}.
        </p>
        <div className="hero__actions">
          <a className="btn btn-primary" href="#calculator">
            Get instant price &amp; order
          </a>
          <a
            className="btn btn-secondary"
            href={whatsappChatUrl(
              `Hi ${brand.name}! Sending my artwork file for a quote in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            Send file on WhatsApp
          </a>
        </div>
        <ul className="hero__trust" aria-label="Trust points">
          <li className="pill">{brand.deliveryAreas} delivery</li>
          <li className="pill">GST bill</li>
          <li className="pill">Free file check</li>
        </ul>
        <p className="sr-only">
          Continue to <Link to="/order">order page</Link> after pricing.
        </p>
      </div>
    </section>
  )
}
