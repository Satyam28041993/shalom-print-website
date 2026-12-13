import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'
import { HeroSlider } from './HeroSlider'

const HERO_WA_TEXT = 'Hi Shalom Print, mujhe printing ka order dena hai'

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M20.5 3.5A11 11 0 0 0 3.4 17.7L2 22l4.4-1.3A11 11 0 1 0 20.5 3.5Zm-8.5 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-2.6.8.8-2.5-.2-.3a9.1 9.1 0 1 1 6.9 3.5Zm5-6.8c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.5-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.1-1.3-.1-.2-.3-.2-.6-.3Z" />
    </svg>
  )
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__cmyk hero__cmyk--1" aria-hidden="true" />
      <div className="hero__cmyk hero__cmyk--2" aria-hidden="true" />

      <div className="wrap hero__layout">
        <div className="hero__media">
          <HeroSlider />
        </div>

        <div className="hero__content">
          <p className="hero__brand">
            SHALOM <span>PRINT</span>
          </p>
          <p className="hero__positioning">{brand.positioning}</p>
          <h1 id="hero-heading">
            Line mein khade rehna band. Ghar baithe order karo — WhatsApp pe
            approve, {brand.promiseHours} ghante mein ready.
          </h1>
          <p className="hero__lead">
            Instant price online. File check + proof on every order. Pickup in{' '}
            {brand.city} or delivery across {brand.deliveryAreas}.
          </p>
          <div className="hero__actions">
            <a
              className="btn btn-hero-wa"
              href={whatsappChatUrl(HERO_WA_TEXT)}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon />
              WhatsApp pe order karo
            </a>
            <a className="btn btn-secondary" href="#calculator">
              Instant price dekho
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
      </div>
    </section>
  )
}
