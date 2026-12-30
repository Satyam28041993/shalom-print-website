import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { brand } from '../config/brand'
import { menuStructure } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [activeCol, setActiveCol] = useState(0)
  const [openCat, setOpenCat] = useState<string | null>(null)
  const megaId = useId()
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const openMega = (colIndex?: number) => {
    clearCloseTimer()
    setMegaOpen(true)
    if (typeof colIndex === 'number') setActiveCol(colIndex)
  }

  const scheduleCloseMega = () => {
    clearCloseTimer()
    /* Enough time to travel from the Products link into the fixed panel */
    closeTimer.current = setTimeout(() => setMegaOpen(false), 260)
  }

  useEffect(() => {
    setOpen(false)
    setMegaOpen(false)
    setOpenCat(null)
    clearCloseTimer()
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => () => clearCloseTimer(), [])

  useEffect(() => {
    if (!megaOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [megaOpen])

  const stickersIdx = menuStructure.findIndex((c) =>
    c.url.includes('stickers-labels'),
  )
  const col = menuStructure[activeCol] || menuStructure[0]
  const groups = col?.groups || []

  return (
    <>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <a href="/" className="brand-lockup" onClick={() => setOpen(false)}>
            <img src={brand.headerLogoPath} alt={brand.name} width={146} height={60} />
          </a>

          <nav className="nav-desktop" aria-label="Primary">
            <a href="/" className={pathname === '/' ? 'is-active' : undefined}>
              Home
            </a>
            <div
              className={`nav-mega${megaOpen ? ' is-open' : ''}${
                pathname.startsWith('/products') ? ' is-active' : ''
              }`}
              onMouseEnter={() =>
                openMega(stickersIdx >= 0 ? stickersIdx : activeCol)
              }
              onMouseLeave={scheduleCloseMega}
            >
              <a
                href="/products"
                className="nav-mega__trigger"
                aria-expanded={megaOpen}
                aria-controls={megaId}
                onFocus={() => openMega(stickersIdx >= 0 ? stickersIdx : 0)}
                onClick={() => setMegaOpen(false)}
              >
                Products
              </a>
              {megaOpen ? (
                <div
                  className="nav-mega__bridge"
                  aria-hidden="true"
                  onMouseEnter={() => openMega()}
                />
              ) : null}
              <div
                id={megaId}
                className="nav-mega__panel nav-mega__panel--v2"
                hidden={!megaOpen}
                onMouseEnter={() => openMega()}
                onMouseLeave={scheduleCloseMega}
              >
                <div className="nav-mega__layout">
                  <div className="nav-mega__cats" role="tablist" aria-label="Product categories">
                    {menuStructure.map((c, i) => (
                      <button
                        key={c.url}
                        type="button"
                        role="tab"
                        className={`nav-mega__cat${i === activeCol ? ' is-active' : ''}`}
                        aria-selected={i === activeCol}
                        onMouseEnter={() => setActiveCol(i)}
                        onFocus={() => setActiveCol(i)}
                        onClick={() => setActiveCol(i)}
                      >
                        <img src={c.thumb} alt="" width={36} height={36} loading="lazy" />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="nav-mega__panel-body">
                    <div className="nav-mega__panel-head">
                      <a href={`/products?cat=${encodeURIComponent(col.url)}`}>
                        {col.label}
                      </a>
                      {col.url.includes('stickers-labels') ? (
                        <a href="/products/stickers-labels">
                          Stickers &amp; labels hub →
                        </a>
                      ) : (
                        <a href={col.url}>View category →</a>
                      )}
                    </div>
                    <div
                      className={`nav-mega__groups${
                        groups.length > 2 ? ' nav-mega__groups--dense' : ''
                      }`}
                    >
                      {groups.map((g) => (
                        <div className="nav-mega__group" key={g.label}>
                          <p className="nav-mega__group-label">{g.label}</p>
                          <ul>
                            {g.items.map((item) => (
                              <li key={item.url}>
                                <a href={item.url}>
                                  {item.thumb ? (
                                    <img
                                      src={item.thumb}
                                      alt=""
                                      width={32}
                                      height={32}
                                      loading="lazy"
                                    />
                                  ) : null}
                                  <span>{item.label}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    {col.url.includes('stickers-labels') ? (
                      <a
                        className="nav-mega__more"
                        href="/products/stickers-labels"
                      >
                        View all label types →
                      </a>
                    ) : null}
                  </div>
                </div>
                <div className="nav-mega__footer">
                  <a href="/products">Browse full product catalogue →</a>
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
              href="/blog"
              className={
                isActive(pathname, '/blog') || isActive(pathname, '/guide')
                  ? 'is-active'
                  : undefined
              }
            >
              Blog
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
          <a
            className={`nav-drawer__link${pathname === '/' ? ' is-active' : ''}`}
            href="/"
            onClick={() => setOpen(false)}
          >
            Home
          </a>
          <div className="nav-drawer__section">
            <p className="nav-drawer__label">Products</p>
            <a
              className="nav-drawer__link nav-drawer__link--strong"
              href="/products"
              onClick={() => setOpen(false)}
            >
              Full catalogue
            </a>
            {menuStructure.map((c) => {
              const expanded = openCat === c.url
              const g = c.groups || []
              return (
                <div className="nav-acc" key={c.url}>
                  <button
                    type="button"
                    className="nav-acc__trigger"
                    aria-expanded={expanded}
                    onClick={() =>
                      setOpenCat((cur) => (cur === c.url ? null : c.url))
                    }
                  >
                    <span className="nav-acc__left">
                      <img src={c.thumb} alt="" width={36} height={36} />
                      <span>{c.label}</span>
                    </span>
                    <span className="nav-acc__chev" aria-hidden="true">
                      {expanded ? '▾' : '▸'}
                    </span>
                  </button>
                  {expanded ? (
                    <div className="nav-acc__body">
                      <a
                        className="nav-acc__hub"
                        href={`/products?cat=${encodeURIComponent(c.url)}`}
                        onClick={() => setOpen(false)}
                      >
                        Open on catalogue page
                      </a>
                      {c.url.includes('stickers-labels') ? (
                        <a
                          className="nav-acc__hub"
                          href="/products/stickers-labels"
                          onClick={() => setOpen(false)}
                        >
                          Stickers &amp; labels hub
                        </a>
                      ) : (
                        <a
                          className="nav-acc__hub"
                          href={c.url}
                          onClick={() => setOpen(false)}
                        >
                          View category
                        </a>
                      )}
                      {g.map((group) => (
                        <div key={group.label} className="nav-acc__group">
                          <p className="nav-acc__group-label">{group.label}</p>
                          <ul className="nav-acc__list">
                            {group.items.map((item) => (
                              <li key={item.url}>
                                <a href={item.url} onClick={() => setOpen(false)}>
                                  {item.thumb ? (
                                    <img
                                      src={item.thumb}
                                      alt=""
                                      width={32}
                                      height={32}
                                    />
                                  ) : null}
                                  <span>{item.label}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>

          <a
            className={`nav-drawer__link${isActive(pathname, '/how-it-works') ? ' is-active' : ''}`}
            href="/how-it-works"
            onClick={() => setOpen(false)}
          >
            How it works
          </a>
          <a
            className={`nav-drawer__link${isActive(pathname, '/blog') ? ' is-active' : ''}`}
            href="/blog"
            onClick={() => setOpen(false)}
          >
            Blog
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
            className="btn btn-wa nav-drawer__wa"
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
