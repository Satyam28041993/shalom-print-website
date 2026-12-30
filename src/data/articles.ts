import { sheetPrint } from '../config/brand'
import { formatInr } from '../utils/pricing'
import { layoutOnSheet, quoteSheets } from '../utils/sheetQuote'
import { getGuidePage } from './catalog'

export interface ArticleSection {
  h2: string
  p?: string[]
  list?: string[]
  table?: { head: string[]; rows: string[][] }
  link?: { href: string; label: string }
}

export interface Article {
  slug: string
  /** File name stem in /img */
  image: string
  imageAlt: string
  topic: string
  date: string
  intro: string
  sections: ArticleSection[]
  faqs: { q: string; a: string }[]
}

const DATE = '2026-12-30'
const inch = 25.4

function example(w: number, h: number, qty: number) {
  const layout = layoutOnSheet(w * inch, h * inch)!
  const paper = sheetPrint.materials[0]
  const q = quoteSheets(layout, qty, paper, false)
  return [
    `${w} × ${h} inch`,
    qty.toLocaleString('en-IN'),
    String(layout.perSheet),
    String(q.sheets),
    formatInr(q.total),
  ]
}

const rateRows = sheetPrint.materials.map((m) => [
  m.name,
  `₹${m.rate}`,
  m.laminatedRate === null ? 'Not available' : `₹${m.laminatedRate}`,
])
const rateTable = {
  head: ['Material', 'Print only', 'With lamination'],
  rows: rateRows,
}

export const articles: Article[] = [
  {
    slug: 'visiting-card-size',
    image: 'visiting-cards-1v3',
    imageAlt: 'Visiting card stacks for a dental clinic, a jeweller and a property consultant',
    topic: 'Visiting cards',
    date: DATE,
    intro:
      'The standard visiting card size in India is 3.5 × 2 inch, which is 89 × 51 mm. If you only need one number, use that. It fits wallets and card holders, and it is the size we print most often.',
    sections: [
      {
        h2: 'Visiting card size in inch, mm, cm and pixels',
        table: {
          head: ['Unit', 'Finished card', 'With 3 mm bleed'],
          rows: [
            ['Inch', '3.5 × 2', '3.74 × 2.24'],
            ['mm', '89 × 51', '95 × 57'],
            ['cm', '8.9 × 5.1', '9.5 × 5.7'],
            ['Pixels at 300 DPI', '1050 × 600', '1122 × 673'],
          ],
        },
        p: [
          'The finished size is what you hold in your hand. The bleed size is what your design file should be, because the background has to run a little past the cutting line.',
        ],
      },
      {
        h2: 'What bleed and safe area mean',
        p: [
          'No cutting machine lands on exactly the same hair-line every time. If your colour stops at the edge of the card, a tiny shift shows up as a white line. Extending the background by 3 mm on every side prevents that.',
          'The safe area is the opposite rule. Keep your name, number and logo at least 3 mm inside the edge so nothing important sits close to the cut.',
        ],
      },
      {
        h2: 'Other sizes people ask for',
        list: [
          'Square, 2.5 × 2.5 inch: stands out, but does not fit most card holders.',
          'Vertical, 2 × 3.5 inch: the same card turned upright. Good for salons, studios and cafés.',
          'Rounded corners: the size stays the same, only the corners are cut round.',
        ],
      },
      {
        h2: 'Setting the size in Canva, CorelDRAW or Word',
        list: [
          'Canva: create a custom size of 95 × 57 mm, then download as “PDF Print”.',
          'CorelDRAW: set the page to 89 × 51 mm with 3 mm bleed, and convert text to curves.',
          'Word: it can be done, but colours and margins are hard to control. Send us the text and logo instead.',
        ],
        link: { href: '/products/visiting-cards', label: 'See our visiting card options' },
      },
    ],
    faqs: [
      { q: 'What is the size of a visiting card in cm?', a: '8.9 × 5.1 cm for the standard 3.5 × 2 inch card.' },
      { q: 'What is the visiting card size in pixels?', a: '1050 × 600 pixels at 300 DPI for the finished card. With 3 mm bleed, make the file about 1122 × 673 pixels.' },
      { q: 'Is a business card the same size as a visiting card?', a: 'Yes. In India the two names are used for the same 3.5 × 2 inch card.' },
    ],
  },
  {
    slug: 'sticker-printing-price-guide',
    image: 'sheet-stickers-1v3',
    imageAlt: '12x18 sheets of round bakery stickers and shampoo labels with barcodes',
    topic: 'Stickers',
    date: DATE,
    intro: `Sticker printing price depends on how many stickers fit on one sheet. We print on ${sheetPrint.sheetLabel} sheets, so the price is simply the number of sheets multiplied by the rate for your paper.`,
    sections: [
      {
        h2: 'Our rates per sheet',
        p: [`These are our rates for one ${sheetPrint.sheetLabel} sheet, without GST.`],
        table: rateTable,
      },
      {
        h2: 'Worked examples on normal paper',
        p: ['Straight-cut stickers, print only, without GST.'],
        table: {
          head: ['Sticker size', 'Quantity', 'Per sheet', 'Sheets', 'Price'],
          rows: [
            example(2, 2, 100),
            example(2, 2, 1000),
            example(2, 3, 500),
            example(2, 3, 1000),
            example(3, 4, 1000),
          ],
        },
      },
      {
        h2: 'What makes the price go up or down',
        list: [
          'Size: a slightly smaller sticker can fit one more row on the sheet and save several sheets.',
          'Material: waterproof and silver materials cost more per sheet than normal paper.',
          'Lamination: a small amount per sheet, worth it when stickers are handled or get wet.',
          'Cutting: straight cutting is simplest. For special shapes we tell you the cost before you confirm.',
        ],
      },
      {
        h2: 'How to spend less',
        p: [
          'Fill the sheet. If 40 stickers fit and you order 45, you pay for two sheets, so ordering 80 costs the same. Our calculator shows how many your full sheets hold.',
        ],
        link: { href: '/instant-price', label: 'Work out your sticker price' },
      },
    ],
    faqs: [
      { q: 'What is the minimum order for stickers?', a: 'One sheet.' },
      { q: 'Does the price include GST?', a: 'No. Our sheet rates are without GST, which is added to the bill.' },
      { q: 'Can I get a written quotation?', a: 'Yes. Enter your size and quantity in the calculator and download the quotation as a PDF.' },
    ],
  },
  {
    slug: 'waterproof-sticker-material',
    image: 'product-labels-1v3',
    imageAlt: 'Shampoo bottle, honey jar and snack jar with brand, ingredient, MRP and barcode labels',
    topic: 'Stickers',
    date: DATE,
    intro:
      'If the sticker will touch water, oil or a fridge, do not use normal paper. Choose NT (non-tearable) and add lamination if people will handle it often.',
    sections: [
      {
        h2: 'Paper, NT, transparent or silver',
        table: {
          head: ['Material', 'Handles water', 'Good for'],
          rows: [
            ['Normal Paper', 'No', 'Dry packets, boxes, envelopes, price tags'],
            ['NT (Non-Tearable)', 'Yes', 'Bottles, jars, fridge items, oils, cosmetics'],
            ['Transparent', 'Yes', 'Glass and clear bottles where the product should show'],
            ['Silver Paper', 'No', 'Gift boxes and dry products that need shine'],
            ['Silver NT', 'Yes', 'Electronics, tools and premium bottles'],
          ],
        },
      },
      {
        h2: 'What lamination adds',
        p: [
          'Lamination is a thin clear film over the print. It protects the ink from rubbing, oil and wet hands. On paper it helps with light splashes, but the cut edges can still soak up water, so it does not turn paper into a waterproof sticker.',
        ],
      },
      {
        h2: 'A quick way to choose',
        list: [
          'Will it get wet? Choose NT.',
          'Should the bottle show through? Choose transparent.',
          'Will it be rubbed, washed or carried daily? Add lamination.',
          'Is it for a dry box or a one-day event? Normal paper is enough.',
        ],
      },
      { h2: 'Rates per sheet, without GST', table: rateTable, link: { href: '/instant-price', label: 'See the price for your size' } },
    ],
    faqs: [
      { q: 'Are NT stickers waterproof?', a: 'Yes. NT is a plastic-based material, so water does not soak in and it does not tear like paper.' },
      { q: 'Which sticker is best for a water bottle?', a: 'NT with lamination, or transparent if you want the bottle to show.' },
      { q: 'Can I test a sample first?', a: 'You can order a single sheet and try it on your product before a larger run.' },
    ],
  },
  {
    slug: 'types-of-labels-and-stickers',
    image: 'die-cut-stickers-1v3',
    imageAlt: 'Die-cut logo stickers for a cafe, gym, pet shop and riding club',
    topic: 'Stickers',
    date: DATE,
    intro:
      'Stickers differ in three ways: what they are printed on, how they are cut, and how they are finished. Decide those three and you know exactly what to order.',
    sections: [
      {
        h2: 'By material',
        list: [
          'Normal paper: lowest cost, for dry indoor use.',
          'NT (non-tearable): waterproof, for bottles and daily use.',
          'Transparent: clear film for glass and bottles.',
          'Silver: a metallic look for gifts, electronics and premium packs.',
        ],
      },
      {
        h2: 'By cutting',
        list: [
          'Straight cut: squares and rectangles, the simplest and quickest.',
          'Kiss cut: the sticker is cut but the backing sheet stays whole, so each one peels off easily.',
          'Die cut: cut right through along the outline of your design, giving separate stickers.',
        ],
      },
      {
        h2: 'By finish',
        list: [
          'Gloss: brighter colours and shine.',
          'Matte: soft look with no glare, easier to read under shop lights.',
          'No lamination: fine for short use on dry products.',
        ],
      },
      {
        h2: 'Which label suits which product',
        table: {
          head: ['Product', 'Start with'],
          rows: [
            ['Pickle, spice and honey jars', 'NT with lamination'],
            ['Water and juice bottles', 'NT or transparent'],
            ['Bakery and sweet boxes', 'Normal paper, round or square'],
            ['Soap and cosmetics', 'NT with matte lamination'],
            ['Courier and carton labels', 'Normal paper, straight cut'],
            ['Laptop and giveaway stickers', 'NT, die cut'],
          ],
        },
        link: { href: '/products/stickers-labels', label: 'Browse every sticker and label type' },
      },
    ],
    faqs: [
      { q: 'What is the difference between a sticker and a label?', a: 'They are made the same way. “Label” usually means it goes on a product and carries information, while “sticker” is used for decoration or promotion.' },
      { q: 'What is the difference between kiss cut and die cut?', a: 'Kiss cut leaves the backing sheet whole. Die cut goes through the backing too, so each sticker is separate.' },
    ],
  },
  {
    slug: 'how-to-prepare-artwork-for-printing',
    image: 'print-proof-v3',
    imageAlt: 'Garam masala label proof with crop marks, colour bars, ingredients and barcode',
    topic: 'Design files',
    date: DATE,
    intro:
      'A good print file has the right size, 300 DPI images, 3 mm of bleed and text turned into outlines. Here is how to check each one before you send it.',
    sections: [
      {
        h2: 'Start at the real size',
        p: [
          'Make the file the same size as the printed piece. A design made small and stretched later will look soft. For stickers, decide the width and height first, then design.',
        ],
      },
      {
        h2: 'Use 300 DPI for photos',
        p: ['DPI is how many dots of detail fit in one inch. Multiply the print size in inches by 300 to get the pixels you need.'],
        table: {
          head: ['Print size', 'Pixels needed'],
          rows: [
            ['2 × 2 inch', '600 × 600'],
            ['3.5 × 2 inch', '1050 × 600'],
            ['A5', '1748 × 2480'],
            ['A4', '2480 × 3508'],
          ],
        },
      },
      {
        h2: 'Add bleed and keep text inside',
        p: ['Extend the background 3 mm past the cutting line on every side. Keep text and logos at least 3 mm inside it.'],
      },
      {
        h2: 'Expect colours to shift a little',
        p: [
          'Screens make colour with light (RGB), and printers use ink (CMYK). Bright neon greens, blues and pinks cannot be printed exactly. Designing in CMYK shows you a closer match from the start.',
        ],
      },
      {
        h2: 'Before you send the file',
        list: [
          'Export a PDF for text and logos, or a full-size PNG or JPG.',
          'Convert fonts to curves or outlines.',
          'Send the original file as a document on WhatsApp. Sending it as a photo reduces the quality.',
          'Read the spelling, phone number and address one more time.',
        ],
        link: { href: '/how-it-works', label: 'See how we check and approve files' },
      },
    ],
    faqs: [
      { q: 'Can I send a design made in Canva?', a: 'Yes. Choose “PDF Print” when you download it, with crop marks and bleed switched on.' },
      { q: 'What if my file is not ready for print?', a: 'Send it anyway. We check every file for free and tell you what needs to change.' },
    ],
  },
  {
    slug: 'visiting-card-design-and-printing-guide',
    image: 'envelopes-2v3',
    imageAlt: 'Matching letterhead, envelope and visiting card for a property company',
    topic: 'Visiting cards',
    date: DATE,
    intro:
      'A good visiting card answers three questions at a glance: who you are, what you do and how to reach you. Everything else is optional.',
    sections: [
      {
        h2: 'What to put on the card',
        list: [
          'Your name and role',
          'Business name and logo',
          'One phone number, the one you answer',
          'WhatsApp, website or Instagram, whichever you use most',
          'Address, if customers visit you',
        ],
      },
      {
        h2: 'Design rules that help',
        list: [
          'Keep text at 7 points or larger.',
          'Use one or two fonts.',
          'Leave empty space around the phone number.',
          'Put services on the back instead of crowding the front.',
          'If you add a QR code, make it at least 2 × 2 cm and scan a printed copy to test it.',
        ],
      },
      {
        h2: 'Choosing paper and lamination',
        p: ['Standard cards are 300 GSM, which feels firm and does not bend easily.'],
        list: [
          'Matte: clean and easy to read.',
          'Gloss: bright colours, good for photos.',
          'Velvet: a soft touch that feels more expensive.',
        ],
      },
      {
        h2: 'From design to print',
        p: [
          'Send your design or just your details on WhatsApp. We share a proof, you check the spelling and numbers, and we print after you approve.',
        ],
        link: { href: '/guide/visiting-card-size', label: 'Check the exact visiting card size' },
      },
    ],
    faqs: [
      { q: 'How do I make a visiting card on my phone?', a: 'Use the Canva app with a custom size of 95 × 57 mm, keep text away from the edges and download it as “PDF Print”.' },
      { q: 'How many visiting cards should I print first?', a: 'Our minimum is 100, which is a sensible first order if your details may still change.' },
    ],
  },
  {
    slug: 'digital-vs-offset-printing',
    image: 'print-press-v3',
    imageAlt: 'Sheet of honey labels coming off a press',
    topic: 'Printing basics',
    date: DATE,
    intro:
      'Offset printing transfers ink from a metal plate to a rubber blanket and then to paper. Digital printing goes straight from your file to paper. Digital suits small and urgent jobs, and offset suits very large runs.',
    sections: [
      {
        h2: 'What is offset printing?',
        p: [
          'Each colour gets its own metal plate. The plate puts ink on a rubber blanket, and the blanket presses it onto the paper. Making plates and setting up the press takes time and money, but once it is running each extra copy is very cheap.',
        ],
      },
      {
        h2: 'What is digital printing?',
        p: [
          'There are no plates. The machine prints from the file, so one copy is as easy as a hundred, and every copy can be different. That is why it works for short runs, names and serial numbers, and quick proofs.',
        ],
      },
      {
        h2: 'Digital vs offset at a glance',
        table: {
          head: ['', 'Digital', 'Offset'],
          rows: [
            ['Set-up', 'None', 'Plates for each colour'],
            ['Best quantity', 'One to a few thousand', 'Several thousand and up'],
            ['Speed', 'Can be same-day', 'Usually several days'],
            ['Changing the design', 'Easy', 'Needs new plates'],
            ['Cost per copy', 'Stays about the same', 'Falls as quantity grows'],
          ],
        },
      },
      {
        h2: 'Which one should you choose?',
        p: [
          'For stickers, labels, visiting cards and flyers in small quantities, choose digital. For tens of thousands of identical copies, ask for an offset price as well and compare. If you are unsure, tell us the quantity and date and we will say honestly which one fits.',
        ],
        link: { href: '/digital-printing-vasai', label: 'Digital printing in Vasai' },
      },
    ],
    faqs: [
      { q: 'Is offset printing better quality than digital?', a: 'For most everyday work it is hard to tell them apart. Offset has the edge for exact brand colours and very large runs.' },
      { q: 'Why is it called offset printing?', a: 'Because the ink is first “offset” onto a rubber blanket and only then onto the paper.' },
    ],
  },
]

export const articleUrl = (a: Article) => `/guide/${a.slug}`
export const articleSeo = (a: Article) => getGuidePage(a.slug)!.seo
export const articleTitle = (a: Article) =>
  articleSeo(a).title.split('|')[0].trim()
export const getArticle = (slug: string) =>
  articles.find((a) => a.slug === slug)

/** Rough reading time at 200 words a minute */
export function readMinutes(a: Article) {
  const words = JSON.stringify([a.intro, a.sections, a.faqs]).split(/\s+/).length
  return Math.max(2, Math.round(words / 200))
}
