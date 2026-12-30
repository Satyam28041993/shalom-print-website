import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { StickyWhatsApp } from './components/StickyWhatsApp'
import { areaPages, servicePages } from './data/catalog'
import { Home } from './pages/Home'

const Products = lazy(() =>
  import('./pages/Products').then((m) => ({ default: m.Products })),
)
const Category = lazy(() =>
  import('./pages/Category').then((m) => ({ default: m.Category })),
)
const ProductDetail = lazy(() =>
  import('./pages/ProductDetail').then((m) => ({ default: m.ProductDetail })),
)
const LabelSubcategory = lazy(() =>
  import('./pages/LabelSubcategory').then((m) => ({
    default: m.LabelSubcategory,
  })),
)
const StickersLabelsHub = lazy(() =>
  import('./pages/StickersLabelsHub').then((m) => ({
    default: m.StickersLabelsHub,
  })),
)
const LocalSeoPage = lazy(() =>
  import('./pages/LocalSeoPage').then((m) => ({ default: m.LocalSeoPage })),
)
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage })),
)
const Blog = lazy(() =>
  import('./pages/Blog').then((m) => ({ default: m.Blog })),
)
const About = lazy(() =>
  import('./pages/About').then((m) => ({ default: m.About })),
)
const HowItWorks = lazy(() =>
  import('./pages/HowItWorks').then((m) => ({ default: m.HowItWorks })),
)
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })),
)
const Contact = lazy(() =>
  import('./pages/Contact').then((m) => ({ default: m.Contact })),
)
const InstantPrice = lazy(() =>
  import('./pages/InstantPrice').then((m) => ({ default: m.InstantPrice })),
)
const Order = lazy(() =>
  import('./pages/Order').then((m) => ({ default: m.Order })),
)
const NotFound = lazy(() =>
  import('./pages/NotFound').then((m) => ({ default: m.NotFound })),
)

function Fallback() {
  return (
    <div className="wrap" style={{ padding: '2rem 0' }}>
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Suspense fallback={<Fallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route
              path="/products/stickers-labels"
              element={<StickersLabelsHub />}
            />
            <Route
              path="/products/stickers-labels/:subSlug"
              element={<LabelSubcategory />}
            />
            <Route path="/products/category/:slug" element={<Category />} />
            <Route path="/products/:slug" element={<ProductDetail />} />
            {/* Static paths required: RR does not match /printing-in-:slug mid-segment */}
            {areaPages.map((p) => (
              <Route
                key={p.url}
                path={p.url}
                element={<LocalSeoPage />}
              />
            ))}
            {servicePages.map((p) => (
              <Route
                key={p.url}
                path={p.url}
                element={<LocalSeoPage />}
              />
            ))}
            <Route path="/guide/:slug" element={<GuidePage />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/instant-price" element={<InstantPrice />} />
            <Route path="/order" element={<Order />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <StickyWhatsApp />
    </>
  )
}
