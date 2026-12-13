import { Seo } from '../components/Seo'
import { brand, faqs as brandFaqs } from '../config/brand'
import { getPageSeo, products } from '../data/catalog'
import { whatsappChatUrl } from '../utils/whatsapp'

const extraFaqs = [
  {
    group: 'Ordering',
    items: [
      {
        q: 'Do I need to visit the shop?',
        a: 'No. Order from home, approve proof on WhatsApp, then pick up or take delivery.',
      },
      {
        q: 'What is the minimum quantity?',
        a: 'It depends on the product — many stickers start from 1 sheet or a small pack. See each product page.',
      },
    ],
  },
  {
    group: 'Files & printing',
    items: [
      {
        q: 'Which file formats do you accept?',
        a: 'PDF, AI, CDR, and high-res PNG/JPG. We check every file before printing.',
      },
      {
        q: 'What if my file has a mistake?',
        a: 'We send a WhatsApp proof. You approve before we print — free file check on every order.',
      },
    ],
  },
  {
    group: 'Delivery & timing',
    items: [
      {
        q: 'How fast can I get my order?',
        a: `About ${brand.promiseHours} hours after proof approval during working hours.`,
      },
      {
        q: 'Where do you deliver?',
        a: `${brand.deliveryAreas}. Delivery ₹40, free above ₹499 goods total.`,
      },
    ],
  },
  {
    group: 'Billing & payment',
    items: brandFaqs,
  },
]

export function FaqPage() {
  const seo = getPageSeo('/faq')
  const productFaqs = products.flatMap((p) =>
    p.faqs.map((f) => ({ ...f, product: p.name })),
  )
  const unique = new Map<string, { q: string; a: string }>()
  for (const f of productFaqs) {
    if (!unique.has(f.q)) unique.set(f.q, { q: f.q, a: f.a })
  }

  const allForLd = [
    ...extraFaqs.flatMap((g) => g.items),
    ...[...unique.values()].slice(0, 12),
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allForLd.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path="/faq"
        jsonLd={jsonLd}
      />
      <section className="section">
        <div className="wrap prose-block">
          <p className="eyebrow">Help</p>
          <h1>FAQs</h1>
          <p className="page-lead">
            Ordering, files, delivery in {brand.deliveryAreas}, GST bills and
            placeholder prices.
          </p>

          {extraFaqs.map((group) => (
            <div key={group.group} className="faq-group">
              <h2>{group.group}</h2>
              <div className="faq light-faq">
                {group.items.map((item) => (
                  <details key={item.q}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}

          <div className="faq-group">
            <h2>Product questions</h2>
            <div className="faq light-faq">
              {[...unique.values()].slice(0, 10).map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          <a
            className="btn btn-wa"
            href={whatsappChatUrl(`Hi ${brand.name}! I have a question.`)}
            target="_blank"
            rel="noreferrer"
          >
            Ask on WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}
