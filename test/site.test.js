// Run with: npm test   (starts the site on a free port with a fake mailer; sends nothing real)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const mails = [];
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pepl-'));
let server; let base;

before(async () => {
  process.env.DATA_DIR = dataDir;
  const app = require('../server.js');
  app.set('mailer', { sendMail: async (m) => { mails.push(m); } });
  server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); fs.rmSync(dataDir, { recursive: true, force: true }); });

const good = { name: 'Test User', company: 'Test Co', designation: 'Buyer', email: 'test@example.com', mobile: '+91 98765 43210', location: 'Ahmedabad', tonnage: '120 MT', scope: 'Fabrication of 120 MT box girders.' };
async function post(fields, file) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  if (file) fd.append('drawing', new Blob([file.data]), file.name);
  const res = await fetch(`${base}/contact`, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
  return { status: res.status, json: await res.json() };
}

test('every page loads, and every image / document it links to exists', async () => {
  const pages = ['/', '/about', '/capabilities', '/industries', '/projects', '/facility', '/quality', '/technology', '/rdso-approval', '/contact', '/privacy', '/terms', '/credits'];
  const assets = new Set();
  for (const p of pages) {
    const res = await fetch(base + p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.ok(!/pending verification|to be confirmed|coming soon/i.test(html), `${p} still has placeholder text`);
    for (const m of html.matchAll(/(?:src|href|data-src)="(\/(?:images|documents|fonts|video)\/[^"?]+)/g)) assets.add(m[1]);
  }
  for (const a of assets) assert.equal((await fetch(base + a, { method: 'HEAD' })).status, 200, a);
});

test('unknown page returns 404', async () => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});

test('a valid quote request is saved and emailed with its drawing', async () => {
  const { status, json } = await post(good, { name: 'drawing.pdf', data: '%PDF-1.4 test' });
  assert.equal(status, 200); assert.equal(json.ok, true);
  const dirs = fs.readdirSync(path.join(dataDir, 'rfq'));
  assert.equal(dirs.length, 1);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dataDir, 'rfq', dirs[0], 'enquiry.json'), 'utf8')).company, 'Test Co');
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, 'info@parasmaniengineering.com');
  assert.equal(mails[0].replyTo, 'test@example.com');
  assert.match(mails[0].subject, /RFQ — Test Co \(Test User\)/);
  assert.match(mails[0].text, /Mobile: \+91 98765 43210[\s\S]*box girders/);
  assert.equal(mails[0].attachments[0].filename, 'drawing.pdf');
});

test('if the email fails the request is still saved and the visitor is not shown an error', async () => {
  const app = require('../server.js'); const real = app.get('mailer');
  app.set('mailer', { sendMail: async () => { throw new Error('smtp down'); } });
  const saved = fs.readdirSync(path.join(dataDir, 'rfq')).length;
  assert.equal((await post(good)).json.ok, true);
  assert.equal(fs.readdirSync(path.join(dataDir, 'rfq')).length, saved + 1);
  app.set('mailer', real);
});

test('bad input is rejected and sends no email', async () => {
  const before = mails.length;
  assert.deepEqual(Object.keys((await post({ ...good, name: '', scope: '' })).json.fields).sort(), ['name', 'scope']);
  assert.equal((await post({ ...good, email: 'nope' })).status, 422);
  assert.equal((await post({ ...good, mobile: 'abc' })).status, 422);
  assert.equal((await post(good, { name: 'x.exe', data: 'MZ' })).status, 422);
  assert.equal((await post(good, { name: 'big.pdf', data: 'a'.repeat(4.5 * 1024 * 1024) })).status, 422);
  assert.equal(mails.length, before);
});

test('honeypot looks successful but is not saved or emailed', async () => {
  const before = mails.length; const saved = fs.readdirSync(path.join(dataDir, 'rfq')).length;
  assert.equal((await post({ ...good, website: 'spam.example' })).json.ok, true);
  assert.equal(mails.length, before);
  assert.equal(fs.readdirSync(path.join(dataDir, 'rfq')).length, saved);
});

test('typos do not use up the limit; the sixth accepted request is blocked', async () => {
  for (let i = 0; i < 3; i++) await post({ ...good, email: 'bad' });
  const results = [];
  for (let i = 0; i < 5; i++) results.push((await post(good)).status); // two were accepted earlier
  assert.deepEqual(results, [200, 200, 200, 429, 429]);
});

test('SEO: titles, descriptions, canonical, share image and structured data on every indexed page', async () => {
  const seo = require('../src/seo');
  const site = require('../src/site');
  for (const route of seo.INDEXED) {
    const html = await (await fetch(base + route)).text();
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const desc = html.match(/name="description" content="(.*?)"/)[1];
    assert.ok(title.length <= 65, `${route} title is ${title.length} characters`);
    assert.ok(desc.length >= 100 && desc.length <= 175, `${route} description is ${desc.length} characters`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${route} needs exactly one h1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="[^"]+${route === '/' ? '/' : route}">`), route);
    const og = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.equal((await fetch(base + new URL(og).pathname)).status, 200, `${route} share image`);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1].replace(/\\u003c/g, '<'));
    const types = ld['@graph'].map((n) => [].concat(n['@type']).join('/'));
    assert.ok(types.includes('Organization/LocalBusiness') && types.includes('WebSite'), `${route} ${types}`);
    if (route !== '/') assert.ok(types.includes('BreadcrumbList'), route);
    // Every FAQ answer in the data must also be visible on the page (Google requires this).
    for (const [q, a] of site.faqs[route] || []) {
      assert.ok(html.includes(q.replace(/&/g, '&amp;')), `${route} FAQ question not visible: ${q}`);
      assert.ok(types.includes('FAQPage'), `${route} FAQPage data`);
    }
  }
});

test('SEO: robots, sitemap and llms.txt', async () => {
  const seo = require('../src/seo');
  assert.equal(seo.robots(false, 'https://x.test'), 'User-agent: *\nDisallow: /\n');
  const live = seo.robots(true, 'https://x.test');
  for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) assert.ok(live.includes(`User-agent: ${bot}`), bot);
  assert.ok(live.includes('Sitemap: https://x.test/sitemap.xml'));
  const sm = await (await fetch(base + '/sitemap.xml')).text();
  assert.ok(sm.includes('/capabilities') && !sm.includes('/privacy') && !sm.includes('/credits'));
  const llms = await (await fetch(base + '/llms.txt')).text();
  assert.ok(llms.startsWith('# Parasmani Engineering Pvt. Ltd.') && llms.includes('1,800 MT') && llms.includes('Vani'));
  const full = await (await fetch(base + '/llms-full.txt')).text();
  assert.ok(full.includes('How can I request a quote?'));
  const nf = await fetch(base + '/nope');
  assert.equal(nf.status, 404);
  assert.match(await nf.text(), /noindex/);
});
