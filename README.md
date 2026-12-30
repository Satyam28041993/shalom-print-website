# Shalom Print — Vasai online printer (v1)

Working brand site for a new digital sheet printing shop in Vasai (near Mumbai).

**Positioning:** Vasai ka pehla online printer — order from home, instant price, WhatsApp proof, same-day or next-day for most jobs.

## Swap brand / prices in one file

Everything mutable lives in:

```
src/config/brand.ts
```

Update there:

- Brand name, tagline, logo path
- Phone / WhatsApp / address / hours
- Product list, materials, laminations
- **Placeholder** rate tables, GST, delivery fees
- SEO title / description / keywords
- FAQs, reviews placeholders, copy snippets

Logo assets in `public/`: `shalom-print-logo.svg` (header), `shalom-print-logo.png` (Google), `shalom-print-share-en.jpg` (WhatsApp/social preview), `favicon.*` and app icons. Images are cached for a year, so give a changed file a new name or raise `?v=` in `index.html`.

Sticker calculator rates, sheet size and gaps: `sheetPrint` in `brand.ts`.

## Live URL

Production: **https://shalomprint.in** (set in `brand.siteUrl`, canonical/OG, `robots.txt`, `sitemap.xml`, LocalBusiness JSON-LD).

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview  # http://localhost:4173
```

## Hostinger deploy (from GitHub)

Settings: Vite preset, branch `main`, Node 22.x, root `./`, build command `npm run build`, output `dist`.

`npm run build` also writes a ready HTML file for every page (`scripts/prerender.mjs`). Do not replace it with plain `vite build`: inner pages would return 404.

Manual alternative: run `npm run build` and upload the **contents** of `dist/` (including `.htaccess`) into the document root.

## Pages

- `/` — homepage (hero, instant calculator, how-it-works, products, trade strip, work/reviews, footer FAQs)
- `/order` — order flow (specs pre-filled from calculator → artwork + name/mobile → `wa.me` with order summary)

No payment gateway yet. Sticky WhatsApp button on mobile.

## Pricing rules (calculator)

- One final total including GST (+ delivery when selected)
- Per-piece rate shown
- Add-on prices (lamination, rounded/die-cut) visible up front
- No fake struck-through MRP, no hidden small-order fees, no “call for price”
- Quantity breaks never make a larger order cheaper in total
- Rates clearly marked **PLACEHOLDER** until commercial rates are locked
