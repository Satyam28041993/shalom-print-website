import { ArticleCard } from '../components/ArticleCard'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Seo, canonicalUrl } from '../components/Seo'
import { brand } from '../config/brand'
import { articles, articleTitle, articleUrl } from '../data/articles'

export function Blog() {
  const [lead, ...rest] = articles
  return (
    <>
      <Seo
        title="Printing Blog: Sizes, Prices & Design Tips | Shalom Print"
        description="Plain answers on visiting card size, sticker printing price, waterproof materials and print-ready files, from a printing shop in Vasai."
        path="/blog"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${brand.name} blog`,
          url: canonicalUrl('/blog'),
          blogPost: articles.map((a) => ({
            '@type': 'BlogPosting',
            headline: articleTitle(a),
            url: canonicalUrl(articleUrl(a)),
            datePublished: a.date,
          })),
        }}
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />
          <h1>Printing, explained simply</h1>
          <p className="page-lead">
            Sizes, prices, materials and design files. Short guides to help you order the
            right thing the first time.
          </p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <ArticleCard article={lead} lead />
          <div className="article-grid">
            {rest.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
