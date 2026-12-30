import { ArticleCard } from '../components/ArticleCard'
import { Hero } from '../components/Hero'
import { Photo } from '../components/Photo'
import { Seo, localBusinessJsonLd } from '../components/Seo'
import { StickerCalculator } from '../components/StickerCalculator'
import { brand, faqs, howItWorks } from '../config/brand'
import { articles } from '../data/articles'
import { categories, getPageSeo } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

const CATEGORY_PHOTO: Record<string, string> = {
  'stickers-labels': 'die-cut-stickers-1v3',
  'cards-stationery': 'visiting-cards-1v3',
  'marketing-print': 'flyers-pamphlets-1v3',
  'invitations-events': 'invitation-cards-1v3',
  'packaging-bags': 'printed-boxes-1v3',
  'signage-merch': 'mug-printing-1v3',
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: brand.name,
  url: `${brand.siteUrl}/`,
}

export function Home() {
  const seo = getPageSeo('/')
  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/"
        jsonLd={[localBusinessJsonLd(), websiteJsonLd]}
      />
      <Hero />

      <section className="section calc-section" id="calculator">
        <div className="wrap">
          <StickerCalculator />
        </div>
      </section>

      <section className="section home-products" id="products">
        <div className="wrap">
          <div className="home-head">
            <h2>What we print</h2>
            <a className="text-link" href="/products">
              See all products
            </a>
          </div>
          <div className="category-grid">
            {categories.map((c) => (
              <a className="category-card" href={c.url} key={c.slug}>
                <span className="category-card__media">
                  <Photo
                    name={CATEGORY_PHOTO[c.slug]}
                    alt=""
                    sizes="(max-width: 640px) 50vw, 390px"
                  />
                </span>
                <h3>{c.name}</h3>
                <p>{c.blurb}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section home-how" id="how">
        <div className="wrap home-how__grid">
          <div className="home-how__photo">
            <Photo
              name="print-proof-v3"
              alt="Garam masala label proof with crop marks, colour bars, ingredients and barcode"
              sizes="(max-width: 900px) 100vw, 560px"
            />
          </div>
          <div>
            <h2>You approve it before we print it</h2>
            <ol>
              {howItWorks.map((s) => (
                <li key={s.step}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="home-trade" id="trade">
        <Photo name="print-press-v3" alt="" sizes="100vw" height={675} />
        <div className="wrap">
          <h2>Printing for your business every month?</h2>
          <p>
            Agencies, cafés, clinics and shops get trade rates, monthly billing and quick
            repeat orders from saved files, with a GST invoice each time.
          </p>
          <a
            className="btn btn-primary"
            href={whatsappChatUrl(
              `Hi ${brand.name}! Interested in trade / monthly billing for our business in ${brand.city}.`,
            )}
            target="_blank"
            rel="noreferrer"
          >
            Ask for trade rates
          </a>
        </div>
      </section>

      <section className="section home-blog">
        <div className="wrap">
          <div className="home-head">
            <h2>Good to know before you order</h2>
            <a className="text-link" href="/blog">
              Read the blog
            </a>
          </div>
          <div className="article-grid">
            {articles.slice(0, 3).map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>

      <section className="section home-faq">
        <div className="wrap home-faq__grid">
          <div>
            <h2>Questions we hear every day</h2>
            <a className="text-link" href="/faq">
              See all questions
            </a>
          </div>
          <div className="faq light-faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
