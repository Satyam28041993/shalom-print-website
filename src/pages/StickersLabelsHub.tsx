import { Breadcrumbs } from '../components/Breadcrumbs'
import { Picture, productPictureProps } from '../components/Picture'
import { Seo } from '../components/Seo'
import { stickerLabelGroups } from '../data/catalog'

export function StickersLabelsHub() {
  const groups = stickerLabelGroups()

  return (
    <>
      <Seo
        title="Every Sticker & Label Type We Print | Shalom Print"
        description="Browse 33 sticker and label types by industry, use and material: food, cosmetic, bottle, barcode, waterproof, transparent, hologram and more. Printed in Vasai."
        path="/products/stickers-labels"
      />
      <div className="page-band">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products', href: '/products' },
              { label: 'Stickers & Labels' },
            ]}
          />
          <h1>Stickers &amp; Labels</h1>
          <p className="page-lead">
            Sheet stickers, die-cuts, product labels and hang tags — plus label
            types by industry, use and material. Order online in Vasai, approve
            on WhatsApp.
          </p>
          <p>
            <a className="btn btn-ghost" href="/products/category/stickers-labels">
              Category listing
            </a>
          </p>
        </div>
      </div>

      {groups.map((g) => (
        <section
          className="section"
          key={g.group}
          style={
            g.group === 'By use' || g.group === 'By material'
              ? { background: 'var(--white)' }
              : undefined
          }
        >
          <div className="wrap">
            <div className="section-head">
              <h2>{g.group}</h2>
            </div>
            <div className="hub-grid">
              {g.items.map((item) => {
                const img = item.images[0]
                return (
                  <a className="hub-card" href={item.url} key={item.slug}>
                    <div className="hub-card__media">
                      {img ? (
                        <Picture
                          {...productPictureProps(img, {
                            sizes: '(max-width: 560px) 50vw, 220px',
                          })}
                        />
                      ) : null}
                    </div>
                    <div className="hub-card__body">
                      <h3>{item.name}</h3>
                      <p>{item.pitch}</p>
                      <span className="hub-card__price">{item.price.label}</span>
                    </div>
                  </a>
                )
              })}
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
