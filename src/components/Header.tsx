import { useState } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link to="/" className="brand-lockup" onClick={() => setOpen(false)}>
          <img src={brand.logoPath} alt="" width={44} height={44} />
          <span className="brand-lockup__text">
            <span className="brand-lockup__name">
              SHALOM <span>PRINT</span>
            </span>
            <span className="brand-lockup__tag">{brand.tagline}</span>
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Primary">
          <a href="/#calculator">Instant price</a>
          <a href="/#products">Products</a>
          <a href="/#how">How it works</a>
          <a href="/#contact">Contact</a>
          <a href="/#faq">FAQ</a>
          <a
            className="btn btn-wa"
            href={whatsappChatUrl(
              `Hi ${brand.name}! I want to print something in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Menu</span>
          {open ? '✕' : '☰'}
        </button>
      </div>

      <nav
        id="mobile-nav"
        className={`wrap nav-mobile${open ? ' open' : ''}`}
        aria-label="Mobile"
      >
        <a href="/#calculator" onClick={() => setOpen(false)}>
          Instant price
        </a>
        <a href="/#products" onClick={() => setOpen(false)}>
          Products
        </a>
        <a href="/#how" onClick={() => setOpen(false)}>
          How it works
        </a>
        <a href="/#contact" onClick={() => setOpen(false)}>
          Contact
        </a>
        <a href="/#faq" onClick={() => setOpen(false)}>
          FAQ
        </a>
        <a
          className="btn btn-wa"
          href={whatsappChatUrl(
            `Hi ${brand.name}! I want to print something in ${brand.city}.`,
          )}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </nav>
    </header>
  )
}
