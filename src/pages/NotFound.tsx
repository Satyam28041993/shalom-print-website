import { Seo } from '../components/Seo'

export function NotFound() {
  return (
    <>
      <Seo
        title="Page not found | Shalom Print"
        description="This page does not exist. Browse products or go home."
        path="/404"
        noindex
      />
      <section className="section">
        <div className="wrap prose-block">
          <h1>Page not found</h1>
          <p className="page-lead">
            That link does not match a product or page on Shalom Print.
          </p>
          <div className="hero__actions" style={{ maxWidth: 420 }}>
            <a className="btn btn-primary" href="/">
              Home
            </a>
            <a className="btn btn-ghost" href="/products">
              All products
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
