// Site-wide settings. Page text and layout are in views/pages/*.ejs.
const company = {
  name: 'Parasmani Engineering Pvt. Ltd.',
  phone: '+91 98797 95382',
  email: 'info@parasmaniengineering.com',
  // Add the plant film here (e.g. '/video/plant-film.mp4').
  plantFilm: '',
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

module.exports = { company, clients, partners, directors, mainLinks, aboutLinks, about, certifications, downloads };
