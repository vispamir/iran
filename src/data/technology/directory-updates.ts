import type { TechnologyEntry, TechnologySector } from './sectors';

type Brand = [name: string, website?: string, notes?: string, ...aliases: string[]];
type Category = [sector: TechnologySector, name: string, brands: Brand[], additional?: boolean];

const categories: Category[] = [
  ['infrastructure', 'SMS & push notifications', [['Mediana (مدیانا)', 'https://mediana.ir/', 'Business SMS and messaging platform.']]],
  ['capital', 'Accelerators & venture builders', [
    ['Avatech', 'https://ir.linkedin.com/company/avatech-accelerator', 'Tehran-based startup accelerator.'],
  ]],
  ['fintech', 'Health insurance claims assessment software', [
    ['Bimani (بیمانی)', undefined, 'Digital insurance claims processing platform.'],
    ['SANAAP (سنآپ)', 'https://www.sanaap.com/', undefined, 'SanUp'],
  ]],
  ['vertical', 'HealthTech', [
    ['Roobera (روبرا)', 'https://roobera.com/', undefined, 'Rubra'], ['Hal (حال)', 'https://haal.ir/'],
    ['Snapp Doctor (اسنپ دکتر)', 'https://snapp.doctor/'],
  ]],
  ['enterprise', 'Stock brokerage software', [
    ['Rayan Hamafza (رایان هم افزار)', 'https://rayanhamafza.com/'],
    ['Tadbir Pardaz (تدبیر پرداز)', 'https://www.etadbir.com/'],
    ['Asa (آسا)', 'https://asax.ir/', 'Vista Samaneh Asa. Brokerage technology and trading software.'],
  ]],
  ['fintech', 'Digital banking', [
    ['BluBank (بلوبانک)', 'https://blubank.com/'],
    ['Ozone Card (اوزون کارت)', 'https://ozonecard.app/', 'Card product. Issuer and legal operator require verification.', 'Ozon Card'],
    ['Red Card (رد کارت)'],
  ]],
  ['fintech', 'Corporate banking services', [
    ['Toman (تومن)', 'https://toman.ir/'],
    ['OFOX (اوفاکس)', 'https://ofox.ir/', 'Corporate banking and embedded finance platform.'],
  ]],
  ['fintech', 'Crypto exchanges', [
    ['Sarmayex (سرمایکس)', 'https://sarmayex.com/'],
    ['Arzinja (ارزینجا)', 'https://arzinja.info/'],
    ['Exonyx (اکسونیکس)', 'https://exonyx.org/'],
    ['Tabdeal (تبدیل)', 'https://tabdeal.org/'],
    ['BitBank (بیت بانک)', 'https://bit3.ir/'],
  ]],
  ['consumer', 'Super apps', [
    ['780 (هفهشتاد)', 'https://780.ir/', undefined, '780 / Haft-o-Hashtad'],
    ['Asan Pardakht (آپ)', 'https://asanpardakht.ir/', undefined, 'Asan Pardakht (AP)'],
    ['TOP (تاپ)', 'https://top.ir/'],
    ['Hamrah Card (همراه کارت)', 'https://hamrahcard.ir/'],
    ['Sekeh (سکه)', 'https://behpardakht.com/', 'Payment app from Behpardakht Mellat.'],
    ['724 (۷۲۴)', 'https://724sep.ir/'],
    ['Owano (اوانو)', 'https://owano.app/'],
    ['Shahrzad (شهرزاد)', 'https://shahrzad-app.ir/', 'Municipal super app.'],
  ], true],
  ['fintech', 'International payments', [
    ['Iranicard (ایرانی کارت)', 'https://www.iranicard.ir/'],
    ['Zeepay (زی پی)', undefined, 'Exact operator and official site require verification.'],
    ['Tehran Payment (تهران پیمنت)', 'https://www.tehranpayment.com/'],
    ['Wall Gate (وال گیت)', undefined, 'Official site requires verification.'],
  ]],
  ['consumer', 'Cashback & discounts', [
    ['Takhfifan (تخفیفان)', 'https://takhfifan.com/'],
  ]],
  ['consumer', 'Mobility & ride-hailing (Cab)', [
    ['Snapp (اسنپ)', 'https://snapp.ir/'],
    ['DotOne Taxi (دات وان تاکسی)', undefined, 'Taxi service in the DotOne ecosystem.'],
    ['Shahrzad Electric Taxi (تاکسی برقی شهرزاد)', 'https://shahrzad-app.ir/', 'Electric taxi service in the Shahrzad ecosystem.'],
  ]],
  ['enterprise', 'Insurance core', [
    ['Fanavaran Etelaat Khebreh (فناوران اطلاعات خبره)', 'https://www.iraneit.com/'],
    ['Riton Pasargad (ریتون پاسارگاد)', undefined, 'Core insurance software.', 'Riton'],
  ]],
  ['enterprise', 'Core banking', [
    ['Tosan (توسن)', 'https://www.tosan.com/'],
    ['Dotin (داتین)', 'https://www.dotin.ir/', undefined, 'Datin'],
    ['Informatics Services Corporation (خدمات انفورماتیک)', 'https://www.isc.co.ir/', undefined, 'ISC'],
    ['Caspian (کاسپین)', 'https://www.caspco.com/'],
  ]],
  ['consumer', 'Food delivery', [
    ['SnappFood (اسنپ فود)', 'https://snappfood.ir/', undefined, 'Snapp Food'],
    ['Chilivery (چلیوری)', undefined, 'Historical food-ordering platform.'],
    ['Mamanpaz (مامان پز)', 'https://mamanpaz.ir/'],
    ['Reyhoon (ریحون)', undefined, 'Historical food-ordering platform.'],
  ]],
  ['consumer', 'Classifieds', [
    ['Istgah (ایستگاه)', 'https://www.istgah.com/'],
    ['Divar (دیوار)', 'https://divar.ir/'],
  ]],
  ['consumer', 'E-commerce, Retail & Marketplaces', [
    ['SnappShop (اسنپ شاپ)', 'https://snappshop.ir/', undefined, 'Snapp Shop'],
  ]],
  ['consumer', 'Travel, Hospitality & Tourism', [
    ['SnappTrip (اسنپ تریپ)', 'https://www.snapptrip.com/', undefined, 'Snapp Trip'],
    ['Jajiga (جاجیگا)', 'https://www.jajiga.com/'],
  ]],
];

export function brandKey(name: string) {
  return name.replace(/\s*\([^)]*[\u0600-\u06ff][^)]*\)/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const existingCategories = new Map<string, string>([
  ...['Nobitex', 'Wallex', 'Aban Tether', 'Tetherland', 'OK Exchange', 'Bitpin', 'Bit24', 'Bitbarg',
    'Bidarz', 'Bitex', 'Ramzinex'].map(name => [brandKey(name), 'Crypto exchanges'] as const),
  ...['Tapsi', 'Maxim', 'Carpino'].map(name => [brandKey(name), 'Mobility & ride-hailing (Cab)'] as const),
  [brandKey('Sheypoor'), 'Classifieds'],
]);

const replacedBrands = new Set([
  'tadbir', 'tap30',
  ...categories.flatMap(([, , brands, additional]) => additional ? [] :
    brands.flatMap(([name, , , ...aliases]) => [name, ...aliases].map(brandKey))),
]);

export function isSupersededBrand(name: string) {
  return replacedBrands.has(brandKey(name));
}

export function applyDirectoryUpdates(entries: TechnologyEntry[]): TechnologyEntry[] {
  const updates = categories.flatMap(([sector, category, brands]) =>
    brands.map(([name, website, notes, ...aliases]) => {
      const keys = [name, ...aliases].map(brandKey);
      const original = entries.find(entry => keys.includes(brandKey(entry.name)) && entry.website);
      return {
        name, website: website ?? original?.website, sector, category,
        notes: notes ?? '',
        financials: original?.financials,
      };
    }),
  );
  const retained = entries.filter(entry => !isSupersededBrand(entry.name)).map(entry => {
    const category = existingCategories.get(brandKey(entry.name));
    return category ? { ...entry, category } : entry;
  });
  return [...retained, ...updates];
}
