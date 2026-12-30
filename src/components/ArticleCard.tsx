import {
  articleSeo,
  articleTitle,
  articleUrl,
  readMinutes,
  type Article,
} from '../data/articles'
import { Photo } from './Photo'

export function ArticleCard({
  article,
  lead = false,
}: {
  article: Article
  lead?: boolean
}) {
  return (
    <a className={`article-card${lead ? ' is-lead' : ''}`} href={articleUrl(article)}>
      <span className="article-card__media">
        <Photo
          name={article.image}
          alt=""
          eager={lead}
          sizes={lead ? '(max-width: 800px) 100vw, 640px' : '(max-width: 640px) 100vw, 380px'}
        />
      </span>
      <span className="article-card__text">
        <small>
          {article.topic}, {readMinutes(article)} min read
        </small>
        <strong>{articleTitle(article)}</strong>
        <span>{articleSeo(article).description}</span>
      </span>
    </a>
  )
}
