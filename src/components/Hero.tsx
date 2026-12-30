import { whatsappChatUrl } from '../utils/whatsapp'

const HERO_WA_TEXT = 'Hi Shalom Print, I would like to place a printing order'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <picture className="hero__photo">
        <source
          media="(max-width: 767px)"
          type="image/webp"
          srcSet="/img/hero-labels-m-640.webp 640w, /img/hero-labels-m-960.webp 960w"
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet="/img/hero-labels-960.webp 960w, /img/hero-labels-1536.webp 1536w"
          sizes="100vw"
        />
        <img
          src="/img/hero-labels-1536.jpg"
          alt="Juice bottle and jar with printed illustrated labels, beside matching die-cut stickers"
          width={1536}
          height={864}
          fetchPriority="high"
        />
      </picture>
      <div className="wrap hero__inner">
        <h1 id="hero-heading">Stickers, labels and cards, printed in Vasai</h1>
        <p>
          See your sticker price online and approve the design on WhatsApp. Collect it from
          our Vasai East shop or get it delivered in Vasai, Virar and Nallasopara.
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
    </section>
  )
}
