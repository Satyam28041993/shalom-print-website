import { Picture } from '../components/Picture'
import { Seo } from '../components/Seo'
import { brand, howItWorks } from '../config/brand'
import { getPageSeo, slotBySection } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

type HowImg = {
  step: number
  alt: string
  webp_large: { url: string; w: number; h: number }
  webp_small: { url: string; w: number; h: number }
  jpg_fallback: { url: string }
}

export function HowItWorks() {
  const seo = getPageSeo('/how-it-works')
  const imgs = (slotBySection('How it works')?.use || []) as HowImg[]

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/how-it-works" />
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h1>Four steps. No shop queue.</h1>
          <p className="page-lead">
            Upload from home, approve on WhatsApp, pick up or get delivery across{' '}
            {brand.deliveryAreas}.
          </p>

          <ol className="how-grid">
            {howItWorks.map((s) => {
              const img = imgs.find((i) => i.step === s.step)
              return (
                <li className="how-card" key={s.step}>
                  {img ? (
                    <div className="how-card__media">
                      <Picture
                        webpSrcSet={`${img.webp_small.url} ${img.webp_small.w}w, ${img.webp_large.url} ${img.webp_large.w}w`}
                        jpgSrc={img.jpg_fallback.url}
                        alt={img.alt}
                        width={800}
                        height={600}
                        sizes="(max-width: 639px) 140px, (max-width: 1023px) 45vw, 220px"
                        loading={s.step === 1 ? 'eager' : 'lazy'}
                      />
                    </div>
                  ) : null}
                  <div className="step__num">0{s.step}</div>
                  <h2>{s.title}</h2>
                  <p>{s.body}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="wrap prose-block">
          <h2>File preparation tips</h2>
          <ul className="guide-list">
            <li>PDF, AI, CDR, or high-res PNG/JPG — CMYK preferred.</li>
            <li>Add 3 mm bleed; keep text 3 mm inside the trim.</li>
            <li>300 dpi minimum for raster artwork.</li>
            <li>Convert fonts to outlines when sending vector files.</li>
            <li>Free file check on every order — send on WhatsApp if unsure.</li>
          </ul>
          <h2>Turnaround &amp; delivery</h2>
          <p>
            Same-day or next-day for most jobs, once you approve the WhatsApp
            proof during working hours. Local delivery ₹40, free above ₹499 goods
            total across {brand.deliveryAreas}.
          </p>
          <div className="hero__actions" style={{ maxWidth: 460 }}>
            <a className="btn btn-hero-price" href="/instant-price">
              Instant price dekho
            </a>
            <a
              className="btn btn-hero-wa"
              href={whatsappChatUrl(`Hi ${brand.name}! I have a file to print.`)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
