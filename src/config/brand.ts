/**
 * ============================================================
 * SHALOM PRINT — SINGLE SOURCE OF TRUTH
 * Swap brand name, tagline, logo, phone, address, and prices here.
 * ============================================================
 */

export const brand = {
  name: 'Shalom Print',
  shortName: 'Shalom',
  tagline: 'Printing • Designing • Advertising',
  positioning: 'Vasai ka pehla online printer',
  /** Live production origin — used for canonical, OG, sitemap, JSON-LD */
  siteUrl: 'https://shalomprint.in',
  /** Header logo */
  headerLogoPath: '/shalom-print-logo.svg',
  /** Square logo for Google (JSON-LD) */
  logoPath: '/shalom-print-logo.png',
  ogImagePath: '/shalom-print-share.jpg',
  city: 'Vasai',
  region: 'Vasai–Virar–Nallasopara',
  nearCity: 'Mumbai',

  /** Primary line for schema / single-number spots (Satyam — also WhatsApp) */
  phoneDisplay: '+91 96507 44197',
  phoneE164: '919650744197',
  /** All WhatsApp buttons + order deep links */
  whatsappE164: '919650744197',

  contacts: [
    {
      name: 'Kamlesh Gupta',
      phoneDisplay: '+91 72191 28867',
      phoneE164: '917219128867',
    },
    {
      name: 'Satyam Singh',
      phoneDisplay: '+91 96507 44197',
      phoneE164: '919650744197',
    },
  ],

  addressLines: [
    'Evershine City, Vasai East',
    'Palghar, Maharashtra, India 401208',
  ],
  /** Structured address for LocalBusiness JSON-LD */
  address: {
    streetAddress: 'Evershine City, Vasai East',
    addressLocality: 'Vasai',
    addressRegion: 'Maharashtra',
    postalCode: '401208',
    addressCountry: 'IN',
  },
  geo: {
    /** Approximate Evershine City, Vasai East */
    latitude: 19.4066,
    longitude: 72.8644,
  },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Evershine+City%2C+Vasai+East%2C+Palghar%2C+Maharashtra+401208',

  hours: [
    { days: 'Mon – Sat', time: '10:00 AM – 8:00 PM' },
    { days: 'Sunday', time: '11:00 AM – 5:00 PM' },
  ],
  openingHoursSpec: [
    {
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ],
      opens: '10:00',
      closes: '20:00',
    },
    { dayOfWeek: ['Sunday'], opens: '11:00', closes: '17:00' },
  ],

  promiseHours: 4,
  gstNote: 'Prices below include GST @ 18%',
  deliveryAreas: 'Vasai · Virar · Nallasopara',
  freeFileCheck: true,

  seo: {
    title:
      'Shalom Print | Digital Printing Vasai · Stickers · Visiting Cards',
    description:
      'Vasai ka pehla online printer. Instant sticker & visiting card prices, WhatsApp proof approval, same-day or next-day for most jobs. Pickup or Vasai–Virar–Nallasopara delivery. GST bill.',
    keywords: [
      'digital printing Vasai',
      'sticker printing Vasai',
      'visiting card Vasai',
      'die cut stickers Vasai',
      'online printer Vasai Virar',
      'chromo sticker printing Mumbai',
    ],
  },
} as const

/** CMYK-inspired palette from logo variant 1 */
export const colors = {
  cyan: '#00AEEF',
  magenta: '#EC008C',
  yellow: '#FFF200',
  black: '#231F20',
  charcoal: '#414042',
  white: '#FFFFFF',
  paper: '#F7F8FA',
  mist: '#E8F7FC',
  blush: '#FCE4F0',
} as const

export type ProductId =
  | 'sheet-sticker'
  | 'diecut-sticker'
  | 'product-label'
  | 'visiting-card'

export type MaterialId = 'chromo' | 'vinyl' | 'synthetic'
export type LaminationId = 'none' | 'matte' | 'gloss' | 'velvet'
export type ShapeId = 'rect' | 'circle' | 'diecut' | 'rounded'

export interface PriceBreak {
  minQty: number
  /** Unit rate in INR (before GST). Marked as PLACEHOLDER. */
  unitInr: number
}

export interface ProductConfig {
  id: ProductId
  name: string
  shortName: string
  blurb: string
  fromPriceLabel: string
  photoPlaceholder: string
  unitLabel: string
  materials: MaterialId[]
  defaultMaterial: MaterialId
  laminations: LaminationId[]
  defaultLamination: LaminationId
  shapes?: ShapeId[]
  defaultShape?: ShapeId
  sizes: { id: string; label: string; widthIn: number; heightIn: number }[]
  defaultSizeId: string
  quantities: number[]
  defaultQty: number
  allowCustomQty: boolean
  minQty: number
  /**
   * PLACEHOLDER RATES — not confirmed commercial rates.
   * Ordered ascending by minQty. Totals must never drop when qty rises.
   */
  baseBreaks: Record<MaterialId, PriceBreak[]>
  /** Flat add-on per unit before GST (PLACEHOLDER) */
  laminationAddOn: Record<LaminationId, number>
  /** Multiplier on base for shape (e.g. rounded corners) */
  shapeMultiplier?: Partial<Record<ShapeId, number>>
  /** Delivery fee included in quote for local area (PLACEHOLDER) */
  localDeliveryInr: number
  /** Free delivery above this GST-inclusive total */
  freeDeliveryAboveInr: number
}

export const materials: Record<
  MaterialId,
  { label: string; hint: string }
> = {
  chromo: { label: 'Chromo paper', hint: 'Budget · indoor' },
  vinyl: { label: 'Vinyl', hint: 'Outdoor · tough' },
  synthetic: { label: 'Synthetic', hint: 'Durable · waterproof feel' },
}

export const laminations: Record<
  LaminationId,
  { label: string; hint: string; addOnNote?: string }
> = {
  none: { label: 'No lamination', hint: 'Print only' },
  matte: { label: 'Matte', hint: 'Soft, no glare', addOnNote: '+₹/pc' },
  gloss: { label: 'Gloss', hint: 'Shine & pop', addOnNote: '+₹/pc' },
  velvet: { label: 'Velvet', hint: 'Premium soft-touch', addOnNote: '+₹/pc' },
}

export const shapes: Record<ShapeId, { label: string; hint: string }> = {
  rect: { label: 'Square / Rect', hint: 'Straight corners · standard' },
  circle: { label: 'Circle / Oval', hint: 'Kiss-cut or die-cut' },
  diecut: { label: 'Custom die-cut', hint: 'Any contour · in-house' },
  rounded: { label: 'Rounded corners', hint: '+20% finishing' },
}

/**
 * PLACEHOLDER pricing — clearly marked in UI.
 * Sheet stickers ~₹15–17/sheet chromo at bulk for 12×18.
 * Visiting cards priced per 100 pack equivalent via unit rate.
 */
export const products: ProductConfig[] = [
  {
    id: 'sheet-sticker',
    name: 'Sheet stickers (12×18)',
    shortName: 'Sheet stickers',
    blurb: 'Full 12×18 chromo or vinyl sheets — cut yourself or we cut.',
    fromPriceLabel: 'from ₹17/sheet*',
    photoPlaceholder: 'Sheet sticker photo',
    unitLabel: 'sheet',
    materials: ['chromo', 'vinyl'],
    defaultMaterial: 'chromo',
    laminations: ['none', 'matte', 'gloss', 'velvet'],
    defaultLamination: 'none',
    sizes: [
      { id: '12x18', label: '12×18"', widthIn: 12, heightIn: 18 },
      { id: 'a4', label: 'A4 sheet', widthIn: 8.27, heightIn: 11.69 },
    ],
    defaultSizeId: '12x18',
    quantities: [1, 5, 10, 25, 50, 100],
    defaultQty: 10,
    allowCustomQty: true,
    minQty: 1,
    baseBreaks: {
      chromo: [
        { minQty: 1, unitInr: 28 },
        { minQty: 5, unitInr: 22 },
        { minQty: 10, unitInr: 19 },
        { minQty: 25, unitInr: 17 },
        { minQty: 50, unitInr: 16 },
        { minQty: 100, unitInr: 15 },
      ],
      vinyl: [
        { minQty: 1, unitInr: 55 },
        { minQty: 5, unitInr: 45 },
        { minQty: 10, unitInr: 38 },
        { minQty: 25, unitInr: 34 },
        { minQty: 50, unitInr: 32 },
        { minQty: 100, unitInr: 30 },
      ],
      synthetic: [],
    },
    laminationAddOn: { none: 0, matte: 4, gloss: 4, velvet: 8 },
    localDeliveryInr: 40,
    freeDeliveryAboveInr: 499,
  },
  {
    id: 'diecut-sticker',
    name: 'Die-cut stickers',
    shortName: 'Die-cut stickers',
    blurb: 'Kiss-cut or full die-cut — any shape, finished in-house.',
    fromPriceLabel: 'from ₹2.40/pc*',
    photoPlaceholder: 'Die-cut sticker photo',
    unitLabel: 'sticker',
    materials: ['chromo', 'vinyl', 'synthetic'],
    defaultMaterial: 'vinyl',
    laminations: ['none', 'matte', 'gloss', 'velvet'],
    defaultLamination: 'matte',
    shapes: ['rect', 'circle', 'diecut', 'rounded'],
    defaultShape: 'diecut',
    sizes: [
      { id: '1x1', label: '1×1"', widthIn: 1, heightIn: 1 },
      { id: '1.5x1.5', label: '1.5×1.5"', widthIn: 1.5, heightIn: 1.5 },
      { id: '2x2', label: '2×2"', widthIn: 2, heightIn: 2 },
      { id: '2x3', label: '2×3"', widthIn: 2, heightIn: 3 },
      { id: '3x3', label: '3×3"', widthIn: 3, heightIn: 3 },
      { id: '4x4', label: '4×4"', widthIn: 4, heightIn: 4 },
    ],
    defaultSizeId: '2x2',
    quantities: [20, 50, 100, 250, 500, 1000],
    defaultQty: 100,
    allowCustomQty: true,
    minQty: 20,
    baseBreaks: {
      chromo: [
        { minQty: 20, unitInr: 4.5 },
        { minQty: 50, unitInr: 3.6 },
        { minQty: 100, unitInr: 2.9 },
        { minQty: 250, unitInr: 2.5 },
        { minQty: 500, unitInr: 2.2 },
        { minQty: 1000, unitInr: 1.9 },
      ],
      vinyl: [
        { minQty: 20, unitInr: 6.5 },
        { minQty: 50, unitInr: 5.2 },
        { minQty: 100, unitInr: 4.2 },
        { minQty: 250, unitInr: 3.6 },
        { minQty: 500, unitInr: 3.2 },
        { minQty: 1000, unitInr: 2.9 },
      ],
      synthetic: [
        { minQty: 20, unitInr: 5.5 },
        { minQty: 50, unitInr: 4.4 },
        { minQty: 100, unitInr: 3.5 },
        { minQty: 250, unitInr: 3.0 },
        { minQty: 500, unitInr: 2.7 },
        { minQty: 1000, unitInr: 2.4 },
      ],
    },
    laminationAddOn: { none: 0, matte: 0.4, gloss: 0.4, velvet: 0.9 },
    shapeMultiplier: { rect: 1, circle: 1.05, diecut: 1.15, rounded: 1.2 },
    localDeliveryInr: 40,
    freeDeliveryAboveInr: 499,
  },
  {
    id: 'product-label',
    name: 'Product labels',
    shortName: 'Product labels',
    blurb: 'Bottle, jar & pack labels — waterproof options available.',
    fromPriceLabel: 'from ₹1.80/pc*',
    photoPlaceholder: 'Product label photo',
    unitLabel: 'label',
    materials: ['chromo', 'vinyl', 'synthetic'],
    defaultMaterial: 'synthetic',
    laminations: ['none', 'matte', 'gloss', 'velvet'],
    defaultLamination: 'gloss',
    shapes: ['rect', 'circle', 'rounded', 'diecut'],
    defaultShape: 'rect',
    sizes: [
      { id: '1x2', label: '1×2"', widthIn: 1, heightIn: 2 },
      { id: '2x2', label: '2×2"', widthIn: 2, heightIn: 2 },
      { id: '2x3', label: '2×3"', widthIn: 2, heightIn: 3 },
      { id: '3x4', label: '3×4"', widthIn: 3, heightIn: 4 },
    ],
    defaultSizeId: '2x3',
    quantities: [50, 100, 250, 500, 1000],
    defaultQty: 100,
    allowCustomQty: true,
    minQty: 50,
    baseBreaks: {
      chromo: [
        { minQty: 50, unitInr: 3.2 },
        { minQty: 100, unitInr: 2.6 },
        { minQty: 250, unitInr: 2.2 },
        { minQty: 500, unitInr: 1.9 },
        { minQty: 1000, unitInr: 1.6 },
      ],
      vinyl: [
        { minQty: 50, unitInr: 4.8 },
        { minQty: 100, unitInr: 3.9 },
        { minQty: 250, unitInr: 3.3 },
        { minQty: 500, unitInr: 2.9 },
        { minQty: 1000, unitInr: 2.5 },
      ],
      synthetic: [
        { minQty: 50, unitInr: 4.0 },
        { minQty: 100, unitInr: 3.2 },
        { minQty: 250, unitInr: 2.7 },
        { minQty: 500, unitInr: 2.3 },
        { minQty: 1000, unitInr: 1.8 },
      ],
    },
    laminationAddOn: { none: 0, matte: 0.35, gloss: 0.35, velvet: 0.75 },
    shapeMultiplier: { rect: 1, circle: 1.05, rounded: 1.2, diecut: 1.15 },
    localDeliveryInr: 40,
    freeDeliveryAboveInr: 499,
  },
  {
    id: 'visiting-card',
    name: 'Visiting cards',
    shortName: 'Visiting cards',
    blurb: '300 GSM · single or both sides · matte / gloss / velvet.',
    fromPriceLabel: 'from ₹180 / 100*',
    photoPlaceholder: 'Visiting card photo',
    unitLabel: 'card',
    materials: ['chromo'],
    defaultMaterial: 'chromo',
    laminations: ['matte', 'gloss', 'velvet'],
    defaultLamination: 'matte',
    sizes: [
      { id: 'std', label: 'Standard 3.5×2"', widthIn: 3.5, heightIn: 2 },
      { id: 'square', label: 'Square 2.5×2.5"', widthIn: 2.5, heightIn: 2.5 },
    ],
    defaultSizeId: 'std',
    quantities: [100, 200, 500, 1000],
    defaultQty: 100,
    allowCustomQty: true,
    minQty: 100,
    baseBreaks: {
      chromo: [
        { minQty: 100, unitInr: 1.8 },
        { minQty: 200, unitInr: 1.5 },
        { minQty: 500, unitInr: 1.2 },
        { minQty: 1000, unitInr: 1.0 },
      ],
      vinyl: [],
      synthetic: [],
    },
    laminationAddOn: { none: 0, matte: 0.2, gloss: 0.2, velvet: 0.55 },
    localDeliveryInr: 40,
    freeDeliveryAboveInr: 499,
  },
]

/** GST rate applied to taxable print total (PLACEHOLDER commercial policy) */
export const gstRate = 0.18

export const faqs = [
  {
    q: 'Do you give a GST bill?',
    a: 'Yes. Every paid order gets a GST invoice. Business / trade customers can also opt for monthly billing.',
  },
  {
    q: 'Which file formats do you accept?',
    a: 'PDF, AI, CDR, PNG, JPG. Prefer print-ready PDF with 3mm bleed for die-cuts. Not sure? Send the file — free file check on every order.',
  },
  {
    q: 'Where do you deliver?',
    a: 'Pickup from our Vasai shop, or local delivery across Vasai–Virar–Nallasopara. Delivery fee is shown up front in the price (free above the threshold in the calculator).',
  },
  {
    q: 'What is the minimum quantity?',
    a: 'Sheet stickers from 1 sheet. Die-cut stickers from 20 pcs. Product labels from 50. Visiting cards from 100. No “500-piece trap”.',
  },
  {
    q: 'How fast is same-day?',
    a: 'Same-day or next-day for most jobs after you approve the WhatsApp proof and pay during working hours. Complex die-cuts may need a little longer — we tell you before you confirm.',
  },
  {
    q: 'Are these final prices?',
    a: 'Starting rates on this site help you plan. WhatsApp us for a firm GST-inclusive quote on your exact size, material and quantity — no hidden small-order fees.',
  },
] as const

export const whyDifferent = [
  {
    title: 'Same-day or next-day',
    body: 'Approve on WhatsApp → print → same-day or next-day for most jobs. No long shop wait.',
  },
  {
    title: 'Full die-cut in-house',
    body: 'Contour cut, kiss-cut, rounded corners — we finish it here.',
  },
  {
    title: 'File check + proof every order',
    body: 'We check your artwork and send a proof before we print. No silent “as-is” surprises.',
  },
  {
    title: 'Live order status',
    body: 'Know when your job is in proof, printing, finishing, or ready for pickup.',
  },
  {
    title: 'A real person on WhatsApp',
    body: 'Not a bot maze. Chat with the print team who will actually run your job.',
  },
] as const

export const howItWorks = [
  {
    step: 1,
    title: 'Upload or pick a design',
    body: 'Use the calculator, then send your file — or ask us to tweak a simple layout.',
  },
  {
    step: 2,
    title: 'Proof on WhatsApp',
    body: 'We check the file and send a clear proof on WhatsApp for your OK.',
  },
  {
    step: 3,
    title: 'Approve & pay',
    body: 'Confirm the proof, then pay via UPI or bank transfer.',
  },
  {
    step: 4,
    title: 'Pickup or delivery',
    body: `Same-day or next-day for most jobs. Pickup in Vasai or delivery across ${brand.deliveryAreas}.`,
  },
] as const

export const workPlaceholders = [
  { title: 'Café packaging labels', tag: 'Product labels' },
  { title: 'Event die-cut stickers', tag: 'Die-cut' },
  { title: 'Real-estate visiting cards', tag: 'Visiting cards' },
  { title: '12×18 promo sheets', tag: 'Sheet stickers' },
] as const

/**
 * Sheet sticker calculator: price = sheets needed × rate per sheet.
 * Change rates, sheet size and gaps here only.
 */
export type SheetMaterialId =
  | 'paper'
  | 'nt'
  | 'transparent'
  | 'silver-paper'
  | 'silver-nt'
  | 'board'

export interface SheetMaterial {
  id: SheetMaterialId
  name: string
  hint: string
  /** ₹ per sheet, print only */
  rate: number
  /** ₹ per sheet with lamination; null when lamination is not offered */
  laminatedRate: number | null
}

export const sheetPrint = {
  sheetLabel: '12 × 18 inch',
  sheetWidthMm: 304.8,
  sheetHeightMm: 457.2,
  /** Blank edge on all four sides, for cutting */
  marginMm: 10,
  /** Space between two stickers */
  gapMm: 3,
  minSideMm: 10,
  materials: [
    { id: 'paper', name: 'Normal Paper', hint: 'Sookhi jagah ke liye, sabse sasta', rate: 15, laminatedRate: 17 },
    { id: 'nt', name: 'NT (Non-Tearable)', hint: 'Paani se kharab nahi, fatega nahi', rate: 20, laminatedRate: 22 },
    { id: 'transparent', name: 'Transparent', hint: 'Aar-paar dikhega, bottle aur glass par', rate: 20, laminatedRate: 22 },
    { id: 'silver-paper', name: 'Silver Paper', hint: 'Chamakdar silver look', rate: 30, laminatedRate: 32 },
    { id: 'silver-nt', name: 'Silver NT', hint: 'Silver look, paani se kharab nahi', rate: 25, laminatedRate: 27 },
    { id: 'board', name: 'Board Paper', hint: 'Mota paper, bina gum ke (chipkega nahi)', rate: 20, laminatedRate: null },
  ] satisfies SheetMaterial[] as SheetMaterial[],
}
