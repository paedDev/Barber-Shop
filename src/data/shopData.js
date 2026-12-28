export const SHOP = {
  name: 'Barberya de Manila',
  subtitle: 'Gupitan',
  fullTitle: 'Barberya de Manila — Gupitan',
  address: '218 Escolta St., Binondo, Manila',
  hours: 'Tue – Sun · 10:00 AM – 9:00 PM',
  phone: '+63 (02) 8524-1904',
  instagram: '@barberyademanila',
  since: '2004',
};

export const STORY = {
  label: 'Our story',
  headlineLines: ['20 YEARS,', 'SET IN', 'BRASS.'],
  body: 'Since 2004, Barberya de Manila — Gupitan has been a sanctuary in Escolta for classic Filipino barbering — sharp fades, hot-towel straight-razor shaves, and unwavering attention to detail. Built on craft, community, and timeless tradition, we keep things simple: great service, properly done.',
  cta: 'BOOK NOW',
};

export const CUTS = [
  {
    id: 'slick-back',
    key: 'slickBack',
    title: 'Slick back',
    description: 'A clean, timeless finish.',
  },
  {
    id: 'buzz-cut',
    key: 'buzzCut',
    title: 'Buzz cut',
    description: 'A low-maintenance classic.',
  },
  {
    id: 'modern-mullet',
    key: 'modernMullet',
    title: 'Modern mullet',
    description: 'Texture and shape, with attitude.',
  },
  {
    id: 'curly-top',
    key: 'curlyTop',
    title: 'Curly top',
    description: 'Natural volume, defined and controlled.',
  },
];

export const TIERS = [
  {
    id: 'classic',
    name: 'Classic Barbero',
    shortLabel: 'CLASSIC BARBERO',
    scrollOffset: 0.0,
    services: [
      { id: 'classic-haircut', name: 'Haircut', price: 350, duration: 35 },
      { id: 'classic-skin-fade', name: 'Skin Fade', price: 400, duration: 40 },
      { id: 'classic-beard-trim', name: 'Beard Trim', price: 200, duration: 20 },
      { id: 'classic-hot-towel-shave', name: 'Hot Towel Shave', price: 250, duration: 25 },
      { id: 'classic-haircut-beard', name: 'Haircut + Beard', price: 500, duration: 55 },
    ],
  },
  {
    id: 'senior',
    name: 'Senior Barbero',
    shortLabel: 'SENIOR BARBERO',
    scrollOffset: 0.04,
    services: [
      { id: 'senior-haircut', name: 'Haircut', price: 450, duration: 40 },
      { id: 'senior-skin-fade', name: 'Skin Fade', price: 500, duration: 45 },
      { id: 'senior-beard-trim', name: 'Beard Trim', price: 250, duration: 20 },
      { id: 'senior-hot-towel-shave', name: 'Hot Towel Shave', price: 300, duration: 30 },
      { id: 'senior-haircut-beard', name: 'Haircut + Beard', price: 650, duration: 60 },
    ],
  },
  {
    id: 'master',
    name: 'Master Barbero',
    shortLabel: 'MASTER BARBERO',
    scrollOffset: 0.12,
    services: [
      { id: 'master-haircut', name: 'Haircut', price: 600, duration: 45 },
      { id: 'master-skin-fade', name: 'Skin Fade', price: 650, duration: 50 },
      { id: 'master-beard-trim', name: 'Beard Trim', price: 350, duration: 25 },
      { id: 'master-hot-towel-shave', name: 'Hot Towel Shave', price: 400, duration: 35 },
      { id: 'master-haircut-beard', name: 'Haircut + Beard', price: 850, duration: 70 },
    ],
  },
];

export const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '1:00 PM',
  '2:30 PM',
  '4:00 PM',
  '5:30 PM',
  '7:00 PM',
  '8:00 PM',
];

const phpFormatter = new Intl.NumberFormat('en-PH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPHP(amount) {
  const num = Number(amount);
  return `₱${phpFormatter.format(Number.isFinite(num) ? num : 0)}`;
}
