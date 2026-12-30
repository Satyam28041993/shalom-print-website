import { Navigate, useParams } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Photo } from '../components/Photo'
import { Seo, canonicalUrl } from '../components/Seo'
import { brand } from '../config/brand'
import {
  articles,
  articleSeo,
  articleTitle,
  articleUrl,
  getArticle,
  readMinutes,
} from '../data/articles'
import { whatsappChatUrl } from '../utils/whatsapp'

export function GuidePage() {
  const { slug = '' } = useParams()
  const article = getArticle(slug)
  if (!article) return <Navigate to="/404" replace />

  const title = articleTitle(article)
  const seo = articleSeo(article)
  const url = canonicalUrl(articleUrl(article))
  const image = `/img/${article.image}-1200.jpg`
  const more = [
    ...articles.filter((a) => a !== article && a.topic === article.topic),
    ...articles.filter((a) => a !== article && a.topic !== article.topic),
  ].slice(0, 3)
  const org = { '@type': 'Organization', name: brand.name, url: `${brand.siteUrl}/` }

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path={articleUrl(article)}
        image={image}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            description: seo.description,
            image: `${brand.siteUrl}${image}`,
            datePublished: article.date,
            dateModified: article.date,
            author: org,
            publisher: org,
            mainEntityOfPage: url,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { name: 'Home', item: canonicalUrl('/') },
              { name: 'Blog', item: canonicalUrl('/blog') },
              { name: title, item: url },
            ].map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: article.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ]}
      />
      <article className="article">
        <header className="wrap article__head">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Blog', href: '/blog' },
              { label: title },
            ]}
          />
          <h1>{title}</h1>
          <p className="article__meta">
            {article.topic}, {readMinutes(article)} min read. Updated{' '}
            <time dateTime={article.date}>
              {new Date(article.date).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </time>
          </p>
        </header>
        <div className="wrap article__photo">
          <Photo
            name={article.image}
            alt={article.imageAlt}
            eager
            sizes="(max-width: 1000px) 100vw, 960px"
          />
        </div>
        <div className="wrap article__body">
          <p className="article__intro">{article.intro}</p>
          {article.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.p?.map((p) => <p key={p}>{p}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
              {s.table && (
                <div className="article__table">
                  <table>
                    <thead>
                      <tr>
                        {s.table.head.map((h) => (
                          <th key={h} scope="col">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((r) => (
                        <tr key={r.join()}>
                          {r.map((cell, i) =>
                            i ? (
                              <td key={i}>{cell}</td>
                            ) : (
                              <th key={i} scope="row">
                                {cell}
                              </th>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {s.link && (
                <p>
                  <a className="text-link" href={s.link.href}>
                    {s.link.label}
                  </a>
                </p>
              )}
            </section>
          ))}
          <section>
            <h2>Common questions</h2>
            <div className="faq light-faq">
              {article.faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
          <aside className="article__cta">
            <p>Still not sure what to order? Ask us, it is free.</p>
            <a
              className="btn btn-wa"
              href={whatsappChatUrl(`Hi ${brand.name}! I read "${title}" and have a question.`)}
              target="_blank"
              rel="noreferrer"
            >
              Ask on WhatsApp
            </a>
          </aside>
        </div>
      </article>
      <section className="section more-articles">
        <div className="wrap">
          <h2>Read next</h2>
          <div className="article-grid">
            {more.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
