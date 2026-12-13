import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'
import { HeroSlider } from './HeroSlider'

const HERO_WA_TEXT = 'Hi Shalom Print, mujhe printing ka order dena hai'

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M20.5 3.5A11 11 0 0 0 3.4 17.7L2 22l4.4-1.3A11 11 0 1 0 20.5 3.5Zm-8.5 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-2.6.8.8-2.5-.2-.3a9.1 9.1 0 1 1 6.9 3.5Zm5-6.8c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.5-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.1-1.3-.1-.2-.3-.2-.6-.3Z" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
      <path d="M8 1.5a4.2 4.2 0 0 0-4.2 4.2c0 2.9 3.3 7.4 3.9 8.2a.4.4 0 0 0 .6 0c.6-.8 3.9-5.3 3.9-8.2A4.2 4.2 0 0 0 8 1.5Zm0 6a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
      <path d="M6.4 11.3 3.2 8.1l1.1-1.1 2.1 2.1 5-5.1 1.1 1.1-6.1 6.2Z" />
    </svg>
  )
}

function BillIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
      <path d="M3 2.5h10a.8.8 0 0 1 .8.8v9.4a.8.8 0 0 1-.8.8H3a.8.8 0 0 1-.8-.8V3.3a.8.8 0 0 1 .8-.8Zm1.2 2v1.2h7.6V4.5H4.2Zm0 2.6v1.2h5.2V7.1H4.2Zm0 2.6v1.2h4V9.7h-4Z" />
    </svg>
  )
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <HeroSlider />

      <div className="wrap hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">{brand.positioning}</p>
          <h1 id="hero-heading">
            <span className="hero__headline">
              Line mein khade rehna band. Ghar baithe order karo
            </span>
            <span className="hero__highlight">
              WhatsApp pe approve, {brand.promiseHours} ghante mein ready.
            </span>
          </h1>
          <p className="hero__lead">
            Instant price online. File check + proof on every order. Pickup or
            delivery across {brand.deliveryAreas}.
          </p>

          <div className="hero__actions">
            <a
              className="btn btn-hero-wa"
              href={whatsappChatUrl(HERO_WA_TEXT)}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon />
              <span className="btn-label-full">WhatsApp pe order karo</span>
              <span className="btn-label-short">WhatsApp order</span>
            </a>
            <a className="btn btn-hero-price" href="#calculator">
              <span className="btn-label-full">Instant price dekho</span>
              <span className="btn-label-short">Price dekho</span>
            </a>
          </div>

          <ul className="hero__trust" aria-label="Trust points">
            <li className="hero__chip">
              <PinIcon />
              <span>Vasai–Virar–Nallasopara delivery</span>
            </li>
            <li className="hero__chip">
              <CheckIcon />
              <span>Free file check</span>
            </li>
            <li className="hero__chip">
              <BillIcon />
              <span>GST bill</span>
            </li>
          </ul>

          <p className="sr-only">
            Continue to <Link to="/order">order page</Link> after pricing.
          </p>
        </div>
      </div>
    </section>
  )
}
