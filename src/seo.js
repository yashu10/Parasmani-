// Search (SEO), answer-engine (AEO) and AI-search (GEO) data: JSON-LD, robots.txt, llms.txt.
const site = require('./site');

const NAMES = { '/about': 'About', '/capabilities': 'Capabilities', '/industries': 'Industries', '/projects': 'Projects', '/facility': 'Facility', '/quality': 'Quality',
  '/technology': 'Technology', '/rdso-approval': 'RDSO Approval', '/contact': 'Contact & Request for Quote' };
const PAGE_TYPE = { '/about': 'AboutPage', '/contact': 'ContactPage' };
// Share image per page (1200x630, see public/images/og).
const OG = { '/': 'home', '/about': 'about', '/capabilities': 'capabilities', '/industries': 'industries', '/projects': 'projects', '/facility': 'facility', '/quality': 'quality',
  '/technology': 'technology', '/rdso-approval': 'rdso', '/contact': 'contact' };
// Pages worth indexing; legal and credits pages stay reachable but out of the sitemap.
const INDEXED = Object.keys(NAMES).concat('/');

const ogImage = (route, base) => `${base}/images/og/${OG[route] || 'default'}.jpg`;
const a = site.company.address;

function organization(base) {
  return {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${base}/#organization`,
    name: site.company.name,
    alternateName: ['PEPL', 'Parasmani Engineering'],
    url: base + '/',
    logo: { '@type': 'ImageObject', url: `${base}/favicon.png`, width: 256, height: 256 },
    image: `${base}/images/og/home.jpg`,
    description: 'Heavy structural steel fabrication, engineering and detailing, CNC production, welding, surface treatment and inspection at Vani, Viramgam, Ahmedabad, Gujarat, India.',
    telephone: site.company.phone,
    email: site.company.email,
    address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.locality, addressRegion: a.region, postalCode: a.postalCode, addressCountry: a.country },
    areaServed: { '@type': 'Country', name: 'India' },
    knowsAbout: ['Heavy structural steel fabrication', 'Pre-engineered buildings', 'Shop and fabrication drawings', 'CNC plasma cutting and drilling', 'Submerged arc welding', 'Non-destructive testing', 'Shot blasting and painting'],
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: site.company.phone, email: site.company.email, areaServed: 'IN' }],
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Steel fabrication services',
      itemListElement: ['Heavy structural steel fabrication', 'Pre-engineered buildings (PEB)', 'Shop and fabrication drawings', 'CNC plasma profile cutting and drilling', 'Submerged arc welding', 'NDT and inspection', 'Shot blasting and surface treatment']
        .map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, provider: { '@id': `${base}/#organization` }, areaServed: 'IN' } })),
    },
    sameAs: ['https://www.parasmaniengineering.com/'],
  };
}

function jsonLd({ route, title, description, siteUrl }) {
  const url = siteUrl + (route === '/' ? '/' : route);
  const graph = [
    organization(siteUrl),
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: siteUrl + '/', name: site.company.name, publisher: { '@id': `${siteUrl}/#organization` }, inLanguage: 'en-IN' },
    { '@type': PAGE_TYPE[route] || 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en-IN', isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` }, primaryImageOfPage: { '@type': 'ImageObject', url: ogImage(route, siteUrl), width: 1200, height: 630 },
      ...(route === '/' ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } }) },
  ];
  if (route !== '/') {
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
      { '@type': 'ListItem', position: 2, name: NAMES[route] || title, item: url }] });
  }
  const faqs = site.faqs[route];
  if (faqs) {
    graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];

function robots(live, base) {
  if (!live) return 'User-agent: *\nDisallow: /\n';
  const open = 'Allow: /\nDisallow: /message\n';
  return `User-agent: *\n${open}\n${AI_BOTS.map((b) => `User-agent: ${b}\n${open}`).join('\n')}\nSitemap: ${base}/sitemap.xml\n`;
}

function sitemap(base) {
  const urls = INDEXED.map((r) => `<url><loc>${base}${r === '/' ? '/' : r}</loc><changefreq>${r === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${r === '/' ? '1.0' : r === '/contact' ? '0.9' : '0.7'}</priority></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}

// llms.txt: a plain summary for AI assistants (llmstxt.org format). Every line comes from the site's own content.
function llms(base, full) {
  const c = site.company;
  const lines = [
    `# ${c.name}`, '',
    `> Heavy structural steel fabrication, engineering and detailing, CNC production, welding, surface treatment and inspection under one roof, at Vani, Viramgam, Ahmedabad, Gujarat, India.`, '',
    '## Key facts',
    `- Works and registered office: ${a.street}, ${a.locality}, ${a.region} ${a.postalCode}, India`,
    `- Phone: ${c.phone}`, `- Email: ${c.email}`,
    '- Plant: 55,000 m² total area, 5,700 m² covered, cranes up to 30 MT',
    '- Capacity: 1,800 MT a month (1,000 MT heavy structures, plate 20 to 120 mm; 800 MT pre-engineered buildings, plate 4 to 20 mm); maximum single job weight 40 MT',
    '- Certified: ISO 9001:2015 and ISO 45001:2018',
    '- RDSO vendor approval (Indian Railways): under process',
    `- Industries: ${site.industries.join(', ')}`,
    `- Selected clients and project partners: ${site.partners.map((p) => p.name).join(', ')}`,
    `- Board of directors: ${site.directors.map((d) => `${d.name} (${d.role})`).join(', ')}`, '',
    '## Pages',
    ...[['/', 'Home'], ['/about', 'About, values and board'], ['/capabilities', 'Capabilities, capacity and process'], ['/industries', 'Industries served'], ['/projects', 'Clients and projects'],
      ['/facility', 'Plant and machinery'], ['/quality', 'Certifications and documents'], ['/technology', 'Technology and data chain'], ['/rdso-approval', 'RDSO documents'], ['/contact', 'Request for quote']]
      .map(([p, t]) => `- [${t}](${base}${p === '/' ? '/' : p})`), '',
  ];
  if (full) {
    lines.push('## Frequently asked questions', '');
    for (const [route, items] of Object.entries(site.faqs)) {
      lines.push(`### ${NAMES[route] || 'Home'}`, '');
      for (const [q, ans] of items) lines.push(`**${q}**`, ans, '');
    }
  } else {
    lines.push('## Optional', `- [Full details and FAQ](${base}/llms-full.txt)`, '');
  }
  return lines.join('\n');
}

module.exports = { jsonLd, robots, sitemap, llms, ogImage, INDEXED };
