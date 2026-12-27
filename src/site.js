// Site-wide settings. Page text and layout are in views/pages/*.ejs.
const company = {
  name: 'Parasmani Engineering Pvt. Ltd.',
  phone: '+91 98797 95382',
  email: 'info@parasmaniengineering.com',
  // Add the plant film here (e.g. '/video/plant-film.mp4').
  plantFilm: '',
  address: { line: 'Village Vani, Taluka Viramgam, Dist. Ahmedabad, Gujarat 382150, India', street: 'Village Vani, Taluka Viramgam', locality: 'Viramgam, Ahmedabad', region: 'Gujarat', postalCode: '382150', country: 'IN' },
};

const industries = ['Power & Energy', 'Steel & Metals', 'Infrastructure', 'Cement', 'Industrial Manufacturing', 'Railways', 'EPC Projects', 'Defence & Strategic', 'Heavy Engineering', 'Oil & Gas', 'Solar', 'Food Processing'];

// Questions people (and AI assistants) ask, answered only from facts already on the site. Shown at the foot of each page and published as FAQPage data.
const faqs = {
  '/': [
    ['What does Parasmani Engineering do?', 'Parasmani Engineering Pvt. Ltd. (PEPL) does heavy structural steel fabrication. Engineering and detailing, CNC production, welding, surface treatment and inspection are done under one roof and one plan, including pre-engineered buildings.'],
    ['Where is the Parasmani Engineering plant?', 'The works and registered office are at Village Vani, Taluka Viramgam, Dist. Ahmedabad, Gujarat 382150, India.'],
    ['What is the monthly fabrication capacity?', '1,800 MT a month: 1,000 MT of heavy structures (plate 20 to 120 mm) and 800 MT of pre-engineered buildings (plate 4 to 20 mm). The maximum weight of a single job is 40 MT.'],
    ['How large is the plant?', 'The plant covers 55,000 m², of which 5,700 m² is covered, with cranes up to 30 MT.'],
    ['Which industries does Parasmani Engineering serve?', `Fabricated steel for ${industries.join(', ')}.`],
    ['Is Parasmani Engineering certified?', 'Yes. It holds ISO 9001:2015 (quality) and ISO 45001:2018 (occupational health and safety) certificates. RDSO vendor approval for Indian Railways is under process.'],
    ['How can I request a quote?', 'Send drawings or a BOQ through the Request for Quote form (PDF, DWG, DXF, XLS, XLSX or ZIP, up to 4 MB) or call +91 98797 95382. The engineering team replies within 48 hours.'],
  ],
  '/capabilities': [
    ['What plate thickness can Parasmani Engineering fabricate?', 'Heavy structures use plate from 20 to 120 mm and pre-engineered buildings use plate from 4 to 20 mm.'],
    ['What is the heaviest single job it can handle?', 'The maximum single job weight is 40 MT, in I-beam, H-beam and box beam sections.'],
    ['Does Parasmani Engineering offer design and detailing?', 'Yes. Shop drawings, fabrication drawings, CNC data and quantity take-off are prepared for each job. INSteel Engineering Services Pvt. Ltd., Mumbai, is its design and detailing partner for PEB design and Tekla-based drawings, using STAAD.Pro V8i, Tekla Structures and AutoCAD.'],
    ['How is a job controlled from drawing to delivery?', 'Nine stages, from engineering to dispatch. Each has a hold point, a document and a signature before the job moves on.'],
  ],
  '/facility': [
    ['What machines does the Vani works have?', 'CNC plasma and oxy-fuel cutting (KOIKE gantry), CNC beam-line drilling, edge milling, band saw, automatic H-beam assembling, an ESAB submerged arc welding line, a beam straightening machine, shot blasting, a gantry crane, drying ovens and a weigh bridge.'],
    ['How large a plate can the CNC plasma cutter cut?', 'The KOIKE gantry cuts up to 4,000 mm wide and 15,000 mm long. Oxy-fuel cutting goes up to 200 mm thick.'],
    ['How big a built-up beam can it assemble?', 'The automatic H-beam assembling machine takes webs 200 to 2,500 mm high and 6 to 63 mm thick, up to 15,000 mm long.'],
  ],
  '/quality': [
    ['Which certifications does Parasmani Engineering hold?', 'ISO 9001:2015 and ISO 45001:2018. A NABL-accredited testing laboratory certificate, welder training and qualification records, and the RDSO application acknowledgement are also on file and can be viewed on this page.'],
    ['Is Parasmani Engineering RDSO approved?', 'RDSO approval for Indian Railways is under process. The application acknowledgement and fabrication documents are on the RDSO Approval page.'],
    ['Can third-party or client inspectors visit during fabrication?', 'Yes. Third-party and client inspection are accommodated at any stage.'],
  ],
  '/contact': [
    ['How do I request a quote from Parasmani Engineering?', 'Fill in the form with your name, company, email, mobile number and scope of work. Project location, tonnage, material grade, delivery date, inspection agency and a drawing or BOQ are optional but speed up the quote.'],
    ['What file types can I upload?', 'PDF, DWG, DXF, XLS, XLSX or ZIP, one file of up to 4 MB.'],
    ['How quickly will I get a reply?', 'The engineering team replies with a detailed quote within 48 hours.'],
  ],
};

// Header menu. "about" pages sit under the About dropdown.
const mainLinks = [['/', 'HOME'], ['/about', 'ABOUT'], ['/industries', 'INDUSTRIES'], ['/projects', 'PROJECTS'], ['/rdso-approval', 'RDSO'], ['/contact', 'CONTACT']];
const aboutLinks = [['/capabilities', 'CAPABILITIES'], ['/facility', 'FACILITY'], ['/quality', 'QUALITY'], ['/technology', 'TECHNOLOGY']];
const about = aboutLinks.map(([href]) => href);

// Quality page: [name, status, evidence, action]
const certifications = [
  ['ISO 9001:2015', 'Certified', 'Quality management system', 'iso-9001-2015'],
  ['ISO 45001:2018', 'Certified', 'Occupational health & safety', 'iso-9001-2015'],
  ['RDSO', 'Approval under process', 'Application acknowledgement', 'rdso-registration'],
  ['Welding qualifications', 'On record', 'Welder training & qualification records', 'welder-training'],
  ['Testing & NDT', 'NABL accredited lab', 'Testing laboratory certificate', 'testing-ndt-reports'],
];
const downloads = [['Company Profile', 'PDF', 'company-profile'], ['Quality Certificates', 'PDF', 'iso-9001-2015']];

// Clients shown on Home and Projects (names from the vendor submission form).
// Photos are sector photos, not their sites: swap the image file to change one.
const clients = [
  { name: 'L&T-AMNS', image: 'steel-mill', alt: 'Steel plant interior with overhead crane' },
  { name: 'JSSL', image: 'peb-aerial', alt: 'Pre-engineered steel building, aerial view' },
  { name: 'Adani Solar', image: 'solar-park', alt: 'Solar park' },
  { name: 'KEC International', image: 'erection', alt: 'Workers erecting structural steel' },
  { name: 'L&T-HZL', image: 'pipe-rack', alt: 'Steel pipe rack in an industrial plant' },
  { name: 'BHEL', image: 'power-plant', alt: 'Thermal power station' },
];

// Partner logos (from the Company Profile brochure), shown on Home and About.
const partners = [
  { name: 'Adani', logo: 'adani' },
  { name: 'AM/NS India', logo: 'amns' },
  { name: 'Larsen & Toubro', logo: 'larsen-toubro' },
  { name: 'JSW Severfield Structures (JSSL)', logo: 'jssl' },
  { name: 'Bharat Heavy Electricals (BHEL)', logo: 'bhel' },
  { name: 'KEC International', logo: 'kec' },
  { name: 'Micron', logo: 'micron' },
  { name: 'Goldi Solar', logo: 'goldi-solar' },
  { name: 'De Nora', logo: 'de-nora' },
  { name: 'CINDA (CTCI Group)', logo: 'cinda' },
];

// Board of directors (names and roles from the company profile brochure).
const directors = [
  { name: 'Dakshesh Manharlal Soni', role: 'Chairman & Managing Director', photo: 'dakshesh-soni' },
  { name: 'Kunal Manharlal Soni', role: 'Managing Director', photo: 'kunal-soni' },
  { name: 'Nirav Manharlal Soni', role: 'Director', photo: 'nirav-soni' },
  { name: 'Harsh Daxeshkumar Soni', role: 'Director', photo: 'harsh-soni' },
];

module.exports = { company, industries, faqs, clients, partners, directors, mainLinks, aboutLinks, about, certifications, downloads };
