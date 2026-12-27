# Parasmani Engineering website

Node.js (Express 5) + EJS. No build step.

```
npm install
npm start          # http://localhost:3000
npm run dev        # restarts on file changes
npm test           # 7 checks: every page, every image/document link, the quote form and its email
```

## Structure
```
server.js          routes, quote-request form, robots/sitemap
src/site.js        company details, menu, clients, directors, certifications, downloads
src/credits.json   photo credits shown on /credits
views/pages/       one file per page (text and layout)
views/partials/    header/footer (top, bottom), partner logos
public/            css, js, fonts, images, documents (RDSO PDFs, company profile), video (Home header)
test/              automated checks
data/rfq/          every quote request, saved as it arrives (created at run time)
```

## Quote requests (Contact page)
Each request is **saved first** in `data/rfq/<id>/enquiry.json` (plus the drawing), so nothing is lost if the email fails. It is then **emailed** to `RFQ_TO` (default info@parasmaniengineering.com) with the drawing attached and the customer's address as Reply-To. Without `SMTP_HOST` no email is sent, only the saved copy.

Hostinger mailbox: `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER` and `SMTP_FROM` = the mailbox address, `SMTP_PASS` = its password. A failed email is written to the server log with the request id.

After sending, the visitor also sees **Message on WhatsApp** and **Call now** buttons for +91 98797 95382 (no account needed).
Limits: 5 accepted requests and 25 attempts per visitor per 15 minutes; a hidden field catches simple bots; drawings are PDF, DWG, DXF, XLS, XLSX or ZIP, up to 4 MB.

## Environment variables
See `.env.example`. None are required to run the site.

## Edit content
- Page text and layout: `views/pages/*.ejs`
- Clients, directors, certifications, downloads, plant film: `src/site.js` (restart the server after editing)
- Photos: `public/images` (a photo kept under the same name replaces the old one; bump the `?v=` number on its links so browsers reload it)
- Documents: `public/documents`
- Home header video: `public/video/services.mp4` (27 s loop, 1280x720, about 4 MB). It plays unless the visitor has a data saver on, and has a pause button. To change the labels shown over it, edit `SERVICES` in `public/js/main.js`.

## Before going live
- Several RDSO PDFs show bank account, PAN, home address and price details. Redact them first.
- Many photos are licensed stock/Wikimedia pictures of the sector, not your own sites. See `/credits`. Replace with your own where you can.
- Set `SITE_URL`, `SITE_LIVE=1` (lets search engines in) and `TRUST_PROXY=1` behind a proxy.
- Keep `data/rfq/` on storage that survives restarts.

## Vercel
`vercel.json` makes sure the page templates ship with the function; `public/` is served from Vercel's CDN. Set the environment variables from `.env.example` in the project settings (at least `SMTP_*`, `SITE_URL`, `SITE_LIVE`). Vercel's disk is read-only, so the **email is the only record of a quote request there**: without `SMTP_*` the form returns an error instead of pretending it worked. A host with a normal disk (Render, Railway, Hostinger Node) also keeps `data/rfq/`.

## SEO, AEO and GEO
- `src/seo.js` builds the structured data (Organization/LocalBusiness, WebSite, WebPage, BreadcrumbList, FAQPage), `robots.txt`, `sitemap.xml`, `/llms.txt` and `/llms-full.txt`.
- Questions and answers live in `faqs` in `src/site.js`. They are shown on the page and published as FAQPage data, so keep them true; a test checks they match.
- Address, industries and phone are in `src/site.js` (`company`, `industries`) and flow into the structured data and `llms.txt`.
- Share images (1200x630) are in `public/images/og/`, one per page.
- Search engines and AI crawlers are blocked until `SITE_LIVE=1`. Set `SITE_URL` to the final domain at the same time.
