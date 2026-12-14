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

Logo asset: `public/logo.jpg` (also referenced by `brand.logoPath`).

## Live URL

Production: **https://shalomprint.printsahaj.com** (set in `brand.siteUrl`, canonical/OG, `robots.txt`, `sitemap.xml`, LocalBusiness JSON-LD).

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview  # http://localhost:4173
```

## Hostinger deploy (static)

1. `npm run build`
2. Upload **contents** of `dist/` into the subdomain document root (includes `.htaccess`, `robots.txt`, `sitemap.xml`).
3. Ensure the subdomain has SSL (Let's Encrypt) so the HTTPS redirect works.
4. `mod_rewrite` must be enabled (default on Hostinger Apache/LiteSpeed).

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
