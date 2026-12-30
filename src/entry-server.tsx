import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { resetSsrSeo, takeSsrSeo } from './components/Seo'

/** Build-time only: render one route to HTML (used by scripts/prerender.mjs). */
export async function render(url: string) {
  resetSsrSeo()
  // Unlike renderToString, prerender() waits for lazy() pages to load.
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    {
      // Keep page content inline; by default React moves large Suspense content
      // into a hidden block and leaves the "Loading…" fallback in its place.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onError(error) {
        throw error
      },
    },
  )
  const html = await new Response(prelude as ReadableStream).text()
  return { html, seo: takeSsrSeo() }
}
