import { useCallback, useEffect, useRef, useState } from 'react'
import { whatsappChatUrl } from '../utils/whatsapp'
import { Photo } from './Photo'

const HERO_WA_TEXT = 'Hi Shalom Print, I would like to place a printing order'
const INTERVAL_MS = 4000

const SLIDES = [
  {
    photo: 'product-labels-2v3',
    name: 'Product labels',
    href: '/products/product-labels',
    alt: 'Masala jars with a front brand label and a back label showing ingredients, MRP and barcode',
  },
  {
    photo: 'sheet-stickers-2v3',
    name: 'Sticker sheets',
    href: '/products/sheet-stickers',
    alt: 'Stack of printed 12x18 sheets with rows of honey labels',
  },
  {
    photo: 'visiting-cards-2v3',
    name: 'Visiting cards',
    href: '/products/visiting-cards',
    alt: 'Navy and gold visiting card with its white contact side',
  },
  {
    photo: 'flyers-pamphlets-2v3',
    name: 'Flyers',
    href: '/products/flyers-pamphlets',
    alt: 'Gym opening flyer and restaurant offer flyer',
  },
  {
    photo: 'die-cut-stickers-1v3',
    name: 'Logo stickers',
    href: '/products/die-cut-stickers',
    alt: 'Die-cut logo stickers for a cafe, gym, pet shop and riding club',
  },
]

/** Swipeable photo strip. A copy of the first slide at the end makes it loop. */
function HeroSlides() {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const step = useCallback((dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const w = el.clientWidth
    let at = Math.round(el.scrollLeft / w)
    if (dir === 1 && at >= SLIDES.length) {
      el.scrollTo({ left: 0, behavior: 'instant' })
      at = 0
    }
    if (dir === -1 && at === 0) {
      el.scrollTo({ left: SLIDES.length * w, behavior: 'instant' })
      at = SLIDES.length
    }
    el.scrollTo({ left: (at + dir) * w, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      const r = el.getBoundingClientRect()
      if (!document.hidden && r.bottom > 0) step(1)
    }, INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [paused, step])

  // Keep the current slide in place when the width changes
  useEffect(() => {
    const el = track.current
    if (!el) return
    let last = el.clientWidth
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === last) return
      const at = Math.round(el.scrollLeft / last)
      last = el.clientWidth
      el.scrollTo({ left: at * last, behavior: 'instant' })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      className="hero-slides"
      role="group"
      aria-roledescription="carousel"
      aria-label="What we print"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="hero-slides__track"
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          setIndex(Math.round(el.scrollLeft / el.clientWidth) % SLIDES.length)
        }}
      >
        {[...SLIDES, SLIDES[0]].map((s, i) => (
          <a
            key={i}
            href={s.href}
            className="hero-slides__slide"
            tabIndex={i === index ? 0 : -1}
            aria-hidden={i === index ? undefined : true}
            draggable={false}
          >
            <Photo
              name={s.photo}
              alt={s.alt}
              eager={i === 0}
              sizes="(max-width: 899px) 100vw, 760px"
            />
            <span>{s.name}</span>
          </a>
        ))}
      </div>
      <div className="hero-slides__nav">
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div>
          {SLIDES.map((s, i) => (
            <button
              type="button"
              key={s.photo}
              aria-label={`Show ${s.name.toLowerCase()}`}
              aria-current={i === index}
              onClick={() => {
                const el = track.current
                el?.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
              }}
            />
          ))}
        </div>
        <button type="button" aria-label="Next photo" onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__inner">
        <div className="hero__text">
          <h1 id="hero-heading">Stickers, labels and cards, printed in Vasai</h1>
          <p>
            See your sticker price online and approve the design on WhatsApp. Collect it
            from our Vasai East shop or get it delivered in Vasai, Virar and Nallasopara.
          </p>
          <div className="hero__cta">
            <a className="btn btn-primary" href="#calculator">
              See your price
            </a>
            <a
              className="btn btn-ghost"
              href={whatsappChatUrl(HERO_WA_TEXT)}
              target="_blank"
              rel="noreferrer"
            >
              Order on WhatsApp
            </a>
          </div>
        </div>
        <HeroSlides />
      </div>
    </section>
  )
}
