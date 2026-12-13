import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { JsonLd } from './components/JsonLd'
import { StickyWhatsApp } from './components/StickyWhatsApp'
import { Home } from './pages/Home'
import { Order } from './pages/Order'

export default function App() {
  return (
    <>
      <JsonLd />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/order" element={<Order />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <StickyWhatsApp />
    </>
  )
}
