import { useEffect, useId, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { brand } from '../config/brand'
import {
  getProduct,
  labelMenuItems,
  menuStructure,
  thumbUrl,
} from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [openCat, setOpenCat] = useState<string | null>(null)
  const megaId = useId()

  useEffect(() => {
    setOpen(false)
    setMegaOpen(false)
    setOpenCat(null)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
    <header className="site-header">
      <div className="wrap site-header__inner">
        <a href="/" className="brand-lockup" onClick={() => setOpen(false)}>
          <img src={brand.logoPath} alt="" width={44} height={44} />
          <span className="brand-lockup__text">
            <span className="brand-lockup__name">
              SHALOM <span>PRINT</span>
            </span>
            <span className="brand-lockup__tag">{brand.tagline}</span>
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          <div
            className={`nav-mega${megaOpen ? ' is-open' : ''}${
              pathname.startsWith('/products') ? ' is-active' : ''
            }`}
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              className="nav-mega__trigger"
              aria-expanded={megaOpen}
              aria-controls={megaId}
              onClick={() => setMegaOpen((v) => !v)}
            >
              Products
            </button>
            <div id={megaId} className="nav-mega__panel" hidden={!megaOpen}>
              <div className="nav-mega__grid">
                {menuStructure.map((col) => {
                  const labelSubs =
                    col.url.includes('stickers-labels') ? labelMenuItems() : []
                  return (
                    <div className="nav-mega__col" key={col.url}>
                      <a className="nav-mega__heading" href={col.url}>
                        <img
                          src={col.thumb}
                          alt=""
                          width={40}
                          height={40}
                          loading="lazy"
                        />
                        <span>{col.label}</span>
                      </a>
                      <ul>
                        {col.items.map((item) => {
                          const product = getProduct(
                            item.url.replace('/products/', ''),
                          )
                          const thumb = product ? thumbUrl(product) : col.thumb
                          return (
                            <li key={item.url}>
                              <a href={item.url}>
                                <img
                                  src={thumb}
                                  alt=""
                                  width={36}
                                  height={36}
                                  loading="lazy"
                                />
                                <span>{item.label}</span>
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                      {labelSubs.length ? (
                        <div className="nav-mega__subs">
                          <p className="nav-mega__subs-label">Label types</p>
                          <ul>
                            {labelSubs.map((item) => (
                              <li key={item.url}>
                                <a href={item.url}>{item.label}</a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
              <div className="nav-mega__footer">
                <a href="/products">View all products →</a>
              </div>
            </div>
          </div>

          <a
            href="/how-it-works"
            className={isActive(pathname, '/how-it-works') ? 'is-active' : undefined}
          >
            How it works
          </a>
          <a
            href="/about"
            className={isActive(pathname, '/about') ? 'is-active' : undefined}
          >
            About
          </a>
          <a
            href="/faq"
            className={isActive(pathname, '/faq') ? 'is-active' : undefined}
          >
            FAQ
          </a>
          <a
            href="/contact"
            className={isActive(pathname, '/contact') ? 'is-active' : undefined}
          >
            Contact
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

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          {open ? '✕' : '☰'}
        </button>
      </div>
    </header>

      <div
        className={`nav-drawer${open ? ' is-open' : ''}`}
        id="mobile-nav"
        hidden={!open}
      >
        <nav className="wrap nav-drawer__inner" aria-label="Mobile">
          <div className="nav-drawer__section">
            <p className="nav-drawer__label">Products</p>
            {menuStructure.map((col) => {
              const expanded = openCat === col.url
              return (
                <div className="nav-acc" key={col.url}>
                  <button
                    type="button"
                    className="nav-acc__trigger"
                    aria-expanded={expanded}
                    onClick={() =>
                      setOpenCat((cur) => (cur === col.url ? null : col.url))
                    }
                  >
                    <span>{col.label}</span>
                    <span aria-hidden="true">{expanded ? '−' : '+'}</span>
                  </button>
                  {expanded ? (
                    <ul className="nav-acc__list">
                      <li>
                        <a href={col.url} onClick={() => setOpen(false)}>
                          View category
                        </a>
                      </li>
                      {col.items.map((item) => (
                        <li key={item.url}>
                          <a href={item.url} onClick={() => setOpen(false)}>
                            {item.label}
                          </a>
                        </li>
                      ))}
                      {col.url.includes('stickers-labels')
                        ? labelMenuItems().map((item) => (
                            <li key={item.url}>
                              <a href={item.url} onClick={() => setOpen(false)}>
                                {item.label}
                              </a>
                            </li>
                          ))
                        : null}
                    </ul>
                  ) : null}
                </div>
              )
            })}
            <a
              className="nav-drawer__link"
              href="/products"
              onClick={() => setOpen(false)}
            >
              All products
            </a>
          </div>

          <a
            className={`nav-drawer__link${isActive(pathname, '/how-it-works') ? ' is-active' : ''}`}
            href="/how-it-works"
            onClick={() => setOpen(false)}
          >
            How it works
          </a>
          <a
            className={`nav-drawer__link${isActive(pathname, '/about') ? ' is-active' : ''}`}
            href="/about"
            onClick={() => setOpen(false)}
          >
            About
          </a>
          <a
            className={`nav-drawer__link${isActive(pathname, '/faq') ? ' is-active' : ''}`}
            href="/faq"
            onClick={() => setOpen(false)}
          >
            FAQ
          </a>
          <a
            className={`nav-drawer__link${isActive(pathname, '/contact') ? ' is-active' : ''}`}
            href="/contact"
            onClick={() => setOpen(false)}
          >
            Contact
          </a>
          <a
            className="nav-drawer__link"
            href="/instant-price"
            onClick={() => setOpen(false)}
          >
            Instant price
          </a>
          <a
            className="btn btn-wa"
            href={whatsappChatUrl(
              `Hi ${brand.name}! I want to print something in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            WhatsApp
          </a>
        </nav>
      </div>
    </>
  )
}
