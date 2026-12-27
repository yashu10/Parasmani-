const path = require('node:path');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const os = require('node:os');
const express = require('express');
const compression = require('compression');
const multer = require('multer');
const nodemailer = require('nodemailer');
const site = require('./src/site');
const credits = require('./src/credits.json');
const seo = require('./src/seo');

const app = express();
const PORT = process.env.PORT || 3000;
const SITE_URL = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:${PORT}`)).replace(/\/$/, '');
// Search engines stay blocked until SITE_LIVE=1 (same as the current preview site).
const SITE_LIVE = process.env.SITE_LIVE === '1';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
if (process.env.TRUST_PROXY || process.env.VERCEL) app.set('trust proxy', Number(process.env.TRUST_PROXY || 1));

app.use(compression());
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});
// CSS and JS are revalidated on each visit so updates show at once; photos and fonts are cached.
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '7d',
  setHeaders: (res, file) => { if (/\.(css|js)$/.test(file)) res.setHeader('Cache-Control', 'no-cache'); },
}));

Object.assign(app.locals, site, { siteUrl: SITE_URL, siteLive: SITE_LIVE });

const pages = {
  '/': ['home', 'Heavy Steel Fabrication in Gujarat | Parasmani Engineering', 'Engineering, detailing, CNC production, welding, surface treatment and inspection under one roof and one plan — Parasmani Engineering, Viramgam, Gujarat.'],
  '/about': ['about', 'About — Values, Vision & Leadership | PEPL', 'Parasmani Engineering is a fabrication engineering organisation built on four values: integrity, ownership, excellence and care. Vision, mission, purpose and leadership.'],
  '/capabilities': ['capabilities', 'Capabilities — Heavy Steel Fabrication & Design | PEPL', 'Heavy structural steel, complex fabricated assemblies, shop and fabrication drawings, CNC data and a nine-stage controlled process from drawing to delivery.'],
  '/industries': ['industries', 'Industries — Power, Steel, Railways, Oil & Gas | PEPL', 'Fabricated steel for power & energy, steel & metals, infrastructure, cement, railways, EPC, defence, heavy engineering, oil & gas, solar and food processing.'],
  '/projects': ['projects', 'Projects — Structural Steel Packages | PEPL', 'Selected structural steel fabrication projects across power, infrastructure, steel, EPC and heavy engineering — engineering, fabrication, inspection, dispatch and site.'],
  '/facility': ['facility', 'Facility — Plant & Machinery | PEPL', '55,000 m² plant area, 5,700 m² covered, 1,800 MT a month and 30 MT cranes. CNC plasma cutting, drilling, SAW line, beam straightening and shot blasting.'],
  '/quality': ['quality', 'Quality — Certifications, Inspection & Downloads | PEPL', 'Welder qualifications, NDT, hold points and dispatch documentation controlled by procedure. Third-party and client inspection accommodated at any stage.'],
  '/technology': ['technology', 'Technology — One Data Chain from Model to Machine | PEPL', '3D modelling, CAD/CAM and CNC data flow directly into production, with digital planning, monitoring, quality traceability and documentation.'],
  '/rdso-approval': ['rdso', 'RDSO Approval — Vendor Documentation (Under Process) | PEPL', 'Parasmani Engineering\'s RDSO vendor approval for Indian Railways is under process. View the fabrication profile and the supporting documents on record.'],
  '/contact': ['contact', 'Contact & Request for Quote | PEPL', 'Share your project requirements, drawings or BOQ with Parasmani Engineering. Works: Village Vani, Taluka Viramgam, Dist. Ahmedabad, Gujarat 382150. +91 98797 95382.'],
  '/privacy': ['legal-privacy', 'Privacy Policy | PEPL', 'How Parasmani Engineering Pvt. Ltd. collects, uses and protects the information you share through this website, including quote requests and uploaded drawings.'],
  '/terms': ['legal-terms', 'Terms of Use | PEPL', 'Terms for using the Parasmani Engineering Pvt. Ltd. website, including the information, documents and quote request form published on it.'],
  '/credits': ['credits', 'Photo Credits | PEPL', 'Sources, authors and licences for the photographs used on the Parasmani Engineering Pvt. Ltd. website.'],
};

function render(res, route, extra = {}) {
  const [view, title, description] = pages[route];
  const noindex = Boolean(extra.noindex);
  const jsonLd = noindex ? null : seo.jsonLd({ route, title, description, siteUrl: SITE_URL });
  res.render(`pages/${view}`, { route, title, description, credits, noindex, jsonLd, ogImage: seo.ogImage(route, SITE_URL), ...extra });
}

app.get(Object.keys(pages), (req, res) => {
  render(res, req.path.length > 1 ? req.path.replace(/\/$/, '') : '/');
});

// ---------- Request for quote ----------
const FILE_TYPES = ['.pdf', '.dwg', '.dxf', '.xls', '.xlsx', '.zip'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 20, fieldSize: 10 * 1024 },
  fileFilter: (req, file, cb) => {
    if (FILE_TYPES.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    cb(new Error('Only PDF, DWG, XLS, XLSX or ZIP files are allowed.'));
  },
}).array('drawing', 1);

const FIELDS = { name: 'Name', company: 'Company', designation: 'Designation', email: 'Email', mobile: 'Mobile', location: 'Project location', tonnage: 'Required tonnage', grade: 'Material grade', delivery: 'Expected delivery', inspection: 'Inspection agency', scope: 'Scope of work' };
const REQUIRED = ['name', 'company', 'email', 'mobile', 'scope'];

// The page script asks for JSON; without JavaScript a plain page is returned.
function reply(req, res, status, message, fields) {
  if (req.accepts(['html', 'json']) === 'json') return res.status(status).json({ ok: status === 200, message, fields });
  res.status(status).render('pages/message', { route: '/contact', title: 'Request for Quote | PEPL', description: message, message, fields: fields || {}, noindex: true, jsonLd: null, ogImage: seo.ogImage('/contact', SITE_URL) });
}

// Small in-memory limits per visitor: 5 accepted requests and 25 attempts (typos included) per 15 minutes.
const WINDOW = 9e5;
const attempts = new Map();
const accepted = new Map();
const recent = (map, ip, now) => (map.get(ip) || []).filter((t) => now - t < WINDOW);
function rateLimit(req, res, next) {
  const now = Date.now();
  for (const map of [attempts, accepted]) for (const [ip, times] of map) if (times.every((t) => now - t > WINDOW)) map.delete(ip);
  const tries = recent(attempts, req.ip, now);
  if (tries.length >= 25 || recent(accepted, req.ip, now).length >= 5) {
    return reply(req, res, 429, `Too many requests. Please call ${site.company.phone}.`);
  }
  attempts.set(req.ip, [...tries, now]);
  next();
}

// Email goes out through SMTP when SMTP_HOST is set (tests replace it with app.set('mailer', ...)).
if (process.env.SMTP_HOST) {
  const port = Number(process.env.SMTP_PORT || 465);
  app.set('mailer', nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }));
}

// Every enquiry is saved to data/rfq first, so none is lost if email fails.
async function saveEnquiry(form, files) {
  const id = `${new Date().toISOString().replace(/[:.]/g, '-')}-${crypto.randomBytes(3).toString('hex')}`;
  // On Vercel the project folder is read-only; /tmp lasts only briefly, so there the email is the real record.
  const root = process.env.DATA_DIR || (process.env.VERCEL ? os.tmpdir() : path.join(__dirname, 'data'));
  const dir = path.join(root, 'rfq', id);
  await fs.mkdir(dir, { recursive: true });
  const saved = [];
  for (const [i, file] of files.entries()) {
    const safe = `${i + 1}-${path.basename(file.originalname).replace(/[^\w.\-]+/g, '_').slice(-80)}`;
    await fs.writeFile(path.join(dir, safe), file.buffer);
    saved.push(safe);
  }
  await fs.writeFile(path.join(dir, 'enquiry.json'), JSON.stringify({ ...form, files: saved }, null, 2));
  return id;
}

app.post('/contact', rateLimit, (req, res, next) => {
  upload(req, res, async (uploadError) => {
    try {
      const body = req.body || {};
      if (body.website) return reply(req, res, 200, 'Thank you. Your RFQ has been received. Our team will review the submitted information.'); // honeypot
      const form = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, String(body[k] || '').trim().slice(0, k === 'scope' ? 5000 : 200)]));
      const errors = {};
      for (const key of REQUIRED) if (!form[key]) errors[key] = `${FIELDS[key]} is required.`;
      if (form.email && !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(form.email)) errors.email = 'Enter a valid email address.';
      if (form.mobile && !/^\+?[\d\s\-()]{7,20}$/.test(form.mobile)) errors.mobile = 'Enter a valid mobile number.';
      if (uploadError) errors.drawing = uploadError.code === 'LIMIT_FILE_SIZE' ? 'Each file must be under 4 MB.' : uploadError.message;
      if (Object.keys(errors).length) {
        return reply(req, res, 422, 'Please check the highlighted fields and try again.', errors);
      }

      const files = req.files || [];
      // On Vercel nothing written to disk survives, so without email the request would be silently lost.
      if (process.env.VERCEL && !app.get('mailer')) return reply(req, res, 503, `The online form is temporarily unavailable. Please call ${site.company.phone} or email ${site.company.email}.`);
      let id = 'unsaved';
      try { id = await saveEnquiry(form, files); } catch (error) {
        // Saving can fail on a read-only host. That is only acceptable when the email below will carry the request.
        if (!app.get('mailer')) throw error;
        console.error('Could not save the enquiry to disk:', error.message);
      }
      accepted.set(req.ip, [...recent(accepted, req.ip, Date.now()), Date.now()]);
      // The enquiry is already saved, so an email failure never loses it; it is logged for the owner.
      const mailer = app.get('mailer');
      if (mailer) {
        try {
          await mailer.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: process.env.RFQ_TO || site.company.email,
            replyTo: form.email,
            subject: `RFQ — ${form.company} (${form.name})`.replace(/[\r\n]+/g, ' '),
            text: Object.entries(FIELDS).map(([k, label]) => `${label}: ${form[k] || '-'}`).join('\n'),
            attachments: files.map((f) => ({ filename: f.originalname, content: f.buffer })),
          });
        } catch (error) {
          console.error(`Enquiry ${id} saved, but email failed:`, error.message);
        }
      }
      reply(req, res, 200, 'Thank you. Your RFQ has been received. Our team will review the submitted information.');
    } catch (error) {
      next(error);
    }
  });
});

app.get('/robots.txt', (req, res) => res.type('text/plain').send(seo.robots(SITE_LIVE, SITE_URL)));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(seo.sitemap(SITE_URL)));
app.get('/llms.txt', (req, res) => res.type('text/plain; charset=utf-8').send(seo.llms(SITE_URL, false)));
app.get('/llms-full.txt', (req, res) => res.type('text/plain; charset=utf-8').send(seo.llms(SITE_URL, true)));

app.use((req, res) => {
  res.status(404).render('pages/404', { route: req.path, title: 'Page not found | PEPL', description: 'This page could not be found.', noindex: true, jsonLd: null, ogImage: seo.ogImage('/', SITE_URL) });
});
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send('Something went wrong. Please try again or call us.');
});

module.exports = app;
if (require.main === module) app.listen(PORT, () => {
  console.log(`Parasmani Engineering site: http://localhost:${PORT}`);
  if (!app.get('mailer')) console.log('SMTP not configured: quote requests are saved in data/rfq/ but no email is sent.');
});
