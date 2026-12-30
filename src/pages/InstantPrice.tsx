import { StickerCalculator } from '../components/StickerCalculator'
import { Seo } from '../components/Seo'
import { getPageSeo } from '../data/catalog'

export function InstantPrice() {
  const seo = getPageSeo('/instant-price')
  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/instant-price" />
      <section className="section calc-section">
        <div className="wrap">
          <StickerCalculator heading="h1" />
        </div>
      </section>
    </>
  )
}
