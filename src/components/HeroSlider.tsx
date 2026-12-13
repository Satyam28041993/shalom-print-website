import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'

export interface HeroSlide {
  id: string
  caption: string
  alt: string
  src1152Jpg: string
  src1152Webp: string
  src640Jpg: string
  src640Webp: string
  srcM768Jpg: string
  srcM768Webp: string
  srcM480Jpg: string
  srcM480Webp: string
}

export const heroSlides: HeroSlide[] = [
  {
    id: 'stickers',
    caption: 'Die-cut stickers',
    alt: 'Colourful custom die-cut stickers printed at Shalom Print in Vasai',
    src1152Jpg: '/hero/stickers-1152.jpg',
    src1152Webp: '/hero/stickers-1152.webp',
    src640Jpg: '/hero/stickers-640.jpg',
    src640Webp: '/hero/stickers-640.webp',
    srcM768Jpg: '/hero/stickers-m-768.jpg',
    srcM768Webp: '/hero/stickers-m-768.webp',
    srcM480Jpg: '/hero/stickers-m-480.jpg',
    srcM480Webp: '/hero/stickers-m-480.webp',
  },
  {
    id: 'visiting-cards',
    caption: 'Premium visiting cards',
    alt: 'Stack of premium matte and gloss visiting cards from Shalom Print',
    src1152Jpg: '/hero/visiting-cards-1152.jpg',
    src1152Webp: '/hero/visiting-cards-1152.webp',
    src640Jpg: '/hero/visiting-cards-640.jpg',
    src640Webp: '/hero/visiting-cards-640.webp',
    srcM768Jpg: '/hero/visiting-cards-m-768.jpg',
    srcM768Webp: '/hero/visiting-cards-m-768.webp',
    srcM480Jpg: '/hero/visiting-cards-m-480.jpg',
    srcM480Webp: '/hero/visiting-cards-m-480.webp',
  },
  {
    id: 'home-order',
    caption: 'Ghar baithe order, WhatsApp pe approve',
    alt: 'Customer ordering printing from home and approving artwork on WhatsApp',
    src1152Jpg: '/hero/home-order-1152.jpg',
    src1152Webp: '/hero/home-order-1152.webp',
    src640Jpg: '/hero/home-order-640.jpg',
    src640Webp: '/hero/home-order-640.webp',
    srcM768Jpg: '/hero/home-order-m-768.jpg',
    srcM768Webp: '/hero/home-order-m-768.webp',
    srcM480Jpg: '/hero/home-order-m-480.jpg',
    srcM480Webp: '/hero/home-order-m-480.webp',
  },
  {
    id: 'shop',
    caption: 'Vasai mein in-house printing',
    alt: 'Shalom Print in-house digital printing setup in Vasai',
    src1152Jpg: '/hero/shop-1152.jpg',
    src1152Webp: '/hero/shop-1152.webp',
    src640Jpg: '/hero/shop-640.jpg',
    src640Webp: '/hero/shop-640.webp',
    srcM768Jpg: '/hero/shop-m-768.jpg',
    srcM768Webp: '/hero/shop-m-768.webp',
    srcM480Jpg: '/hero/shop-m-480.jpg',
    srcM480Webp: '/hero/shop-m-480.webp',
  },
]

const INTERVAL_MS = 2500

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduced
}

function useCanHoverPause() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setOk(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return ok
}

export function HeroSlider() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const canHoverPause = useCanHoverPause()
  const touchX = useRef<number | null>(null)
  const count = heroSlides.length

  const go = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count)
    },
    [count],
  )

  const next = useCallback(() => go(index + 1), [go, index])
  const prev = useCallback(() => go(index - 1), [go, index])

  useEffect(() => {
    if (paused || reducedMotion) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [paused, reducedMotion, count])

  function onPointerDown(e: ReactPointerEvent) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    touchX.current = e.clientX
  }

  function onPointerUp(e: ReactPointerEvent) {
    if (touchX.current == null) return
    const dx = e.clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 48) return
    if (dx < 0) next()
    else prev()
  }

  return (
    <div
      className="hero-slider"
      aria-hidden={false}
      onMouseEnter={() => {
        if (canHoverPause) setPaused(true)
      }}
      onMouseLeave={() => {
        if (canHoverPause) setPaused(false)
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        touchX.current = null
      }}
    >
      <div className="hero-slider__viewport">
        {heroSlides.map((slide, i) => {
          const active = i === index
          const eager = i === 0
          return (
            <figure
              key={slide.id}
              className={`hero-slider__slide${active ? ' is-active' : ''}${
                reducedMotion ? '' : ' can-kenburns'
              }`}
              aria-hidden={!active}
            >
              <picture>
                <source
                  type="image/webp"
                  media="(max-width: 767px)"
                  srcSet={`${slide.srcM480Webp} 480w, ${slide.srcM768Webp} 768w`}
                  sizes="100vw"
                />
                <source
                  type="image/jpeg"
                  media="(max-width: 767px)"
                  srcSet={`${slide.srcM480Jpg} 480w, ${slide.srcM768Jpg} 768w`}
                  sizes="100vw"
                />
                <source
                  type="image/webp"
                  srcSet={`${slide.src640Webp} 640w, ${slide.src1152Webp} 1152w`}
                  sizes="100vw"
                />
                <img
                  src={slide.src1152Jpg}
                  srcSet={`${slide.src640Jpg} 640w, ${slide.src1152Jpg} 1152w`}
                  sizes="100vw"
                  width={1152}
                  height={864}
                  alt={active ? slide.alt : ''}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding={eager ? 'sync' : 'async'}
                  {...(eager
                    ? { fetchPriority: 'high' as const }
                    : { fetchPriority: 'low' as const })}
                  draggable={false}
                />
              </picture>
            </figure>
          )
        })}
        <div className="hero-slider__scrim" aria-hidden="true" />
      </div>

      <p className="hero-slider__caption" aria-live="polite">
        {heroSlides[index].caption}
      </p>

      <div className="hero-slider__chrome">
        <button
          type="button"
          className="hero-slider__nav hero-slider__nav--prev"
          aria-label="Previous slide"
          onClick={prev}
        >
          ‹
        </button>
        <div
          className="hero-slider__dots"
          role="tablist"
          aria-label="Hero slides"
        >
          {heroSlides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show slide ${i + 1}: ${slide.caption}`}
              className={`hero-slider__dot${i === index ? ' is-active' : ''}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          type="button"
          className="hero-slider__nav hero-slider__nav--next"
          aria-label="Next slide"
          onClick={next}
        >
          ›
        </button>
      </div>
    </div>
  )
}
