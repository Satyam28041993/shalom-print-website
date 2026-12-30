import { useCallback, useEffect, useRef, useState } from 'react'
import { whatsappChatUrl } from '../utils/whatsapp'

const HERO_WA_TEXT = 'Hi Shalom Print, I would like to place a printing order'
const INTERVAL_MS = 4000

const SLIDES = [
  {
    photo: 'labels',
    name: 'Product labels',
    alt: 'Masala jars with a front brand label and a back label showing ingredients, MRP and barcode',
  },
  {
    photo: 'sheets',
    name: 'Sticker sheets',
    alt: 'Stack of printed 12x18 sheets with rows of honey labels',
  },
  {
    photo: 'cards',
    name: 'Visiting cards',
    alt: 'Navy and gold visiting card with its white contact side',
  },
  {
    photo: 'flyers',
    name: 'Flyers',
    alt: 'Gym opening flyer and restaurant offer flyer',
  },
  {
    photo: 'stickers',
    name: 'Logo stickers',
    alt: 'Die-cut logo stickers for a cafe, gym, pet shop and an online store',
  },
]

export function Hero() {
  const track = useRef<HTMLDivElement>(null)
  const touching = useRef(false)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  // A copy of the first photo sits at the end, so the strip can loop forwards.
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

  // Restarts after every change, so a swipe or tap always gets its full time.
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      const el = track.current
      if (!el || touching.current || document.hidden) return
      if (el.getBoundingClientRect().bottom > 0) step(1)
    }, INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [playing, index, step])

  // Keep the current photo in place when the width changes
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

  const release = () => {
    touching.current = false
  }

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div
        className="hero__track"
        ref={track}
        onTouchStart={() => {
          touching.current = true
        }}
        onTouchEnd={release}
        onTouchCancel={release}
        onScroll={(e) => {
          const el = e.currentTarget
          setIndex(Math.round(el.scrollLeft / el.clientWidth) % SLIDES.length)
        }}
      >
        {[...SLIDES, SLIDES[0]].map((s, i) => (
          <picture key={i}>
            <source
              media="(max-width: 699px)"
              type="image/webp"
              srcSet={`/img/bg-${s.photo}-m-864.webp`}
            />
            <source
              type="image/webp"
              srcSet={`/img/bg-${s.photo}-1200.webp 1200w, /img/bg-${s.photo}-1920.webp 1920w`}
              sizes="100vw"
            />
            <img
              src={`/img/bg-${s.photo}-1920.jpg`}
              alt={i === SLIDES.length ? '' : s.alt}
              width={1920}
              height={922}
              loading={i < 2 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              draggable={false}
            />
          </picture>
        ))}
      </div>

      <div className="hero__text">
        <h1 id="hero-heading">Stickers, labels and cards, printed in Vasai</h1>
        <p>
          See your sticker price online and approve the design on WhatsApp. Pick up in Vasai
          East, or get it delivered in Vasai, Virar and Nallasopara.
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

      <div className="hero__nav" role="group" aria-label="Banner photos">
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        {SLIDES.map((s, i) => (
          <button
            type="button"
            className="hero__dot"
            key={s.photo}
            aria-label={`Show ${s.name.toLowerCase()}`}
            aria-current={i === index}
            onClick={() => {
              const el = track.current
              el?.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
            }}
          />
        ))}
        <button type="button" aria-label="Next photo" onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={playing ? 'Stop the slideshow' : 'Play the slideshow'}
          onClick={() => setPlaying((p) => !p)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z'} />
          </svg>
        </button>
      </div>
    </section>
  )
}
