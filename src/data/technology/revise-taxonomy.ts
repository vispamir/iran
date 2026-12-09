import type { TechnologyEntry, TechnologySector } from './sectors';
import { brandKey } from './directory-updates';

type Placement = readonly [sector: TechnologySector, category: string];

const categories: Record<string, Placement> = {
  'Cloud, Data Centres & Hosting': ['infrastructure', 'Cloud, hosting & data centres'],
  'IaaS, PaaS & managed cloud': ['infrastructure', 'Cloud, hosting & data centres'],
  'Telecommunications & Connectivity': ['infrastructure', 'Telecom & connectivity'],
  'Telecom & connectivity': ['infrastructure', 'Telecom & connectivity'],
  'Cybersecurity, Identity & Trust': ['infrastructure', 'Cybersecurity & trust infrastructure'],
  'Cybersecurity / mobile and digital services': ['infrastructure', 'Cybersecurity & trust infrastructure'],
  'Cybersecurity / digital technology': ['infrastructure', 'Cybersecurity & trust infrastructure'],
  'E-government platforms & national digital infrastructure': ['infrastructure', 'Government & public digital services'],
  'Municipal super-apps & urban digital services': ['consumer', 'Super apps'],
  'Enterprise Software, ERP, CRM & Workflow': ['enterprise', 'ERP, accounting & business software'],
  'Enterprise / financial software': ['enterprise', 'ERP, accounting & business software'],
  'Banking, Open Finance & Digital Banking': ['fintech', 'Open banking & banking APIs'],
  'Banking & financial technology': ['fintech', 'Open banking & banking APIs'],
  'Payments, PSPs & Payment Infrastructure': ['fintech', 'Payments & PSPs'],
  'Payments & bill / top-up services': ['fintech', 'Payments & PSPs'],
  'HealthTech payments / FinTech': ['fintech', 'Payments & PSPs'],
  'Credit, Lending, BNPL & Personal Finance': ['fintech', 'Lending, credit & BNPL'],
  'Lending, BNPL & consumer credit (LendTech)': ['fintech', 'Lending, credit & BNPL'],
  'Insurance Technology': ['fintech', 'Digital insurance distribution'],
  'Capital Markets, Wealth & Investment Platforms': ['fintech', 'Investing & wealth platforms'],
  'Investment & financial services': ['fintech', 'Investing & wealth platforms'],
  'Crypto, Digital Assets & Blockchain': ['fintech', 'Blockchain & digital asset services'],
  'Online gold, precious metals & GoldTech': ['fintech', 'Digital gold & precious metals'],
  'FinTech / innovation': ['fintech', 'Financial services to verify'],
  'FinTech / financial services': ['fintech', 'Financial services to verify'],
  'Financial technology': ['fintech', 'Financial services to verify'],
  'Human Resources, Recruitment & Work Platforms': ['vertical', 'Recruitment & job marketplaces'],
  'Recruitment marketplaces and job discovery': ['vertical', 'Recruitment & job marketplaces'],
  'HRTech & recruitment': ['vertical', 'Recruitment & job marketplaces'],
  'HR software and talent services': ['vertical', 'HR software & talent tools'],
  'HealthTech & Digital Health': ['vertical', 'HealthTech'],
  'Education Technology': ['vertical', 'EdTech'],
  'PropTech, Construction & Property Services': ['vertical', 'Property & construction technology'],
  'E-commerce, Retail & Marketplaces': ['consumer', 'Online retail & marketplaces'],
  'Classifieds, Mobility & Automotive': ['consumer', 'Vehicle marketplaces & services'],
  'Vehicle commerce, inspection & transaction platforms': ['consumer', 'Vehicle marketplaces & services'],
  'Logistics, Delivery & Supply Chain': ['consumer', 'Logistics & parcel delivery'],
  'Travel, Hospitality & Tourism': ['consumer', 'Travel & accommodation'],
  'TravelTech & accommodation': ['consumer', 'Travel & accommodation'],
  'Media, Streaming, Publishing & Gaming': ['consumer', 'Streaming, media & gaming'],
  'Messaging platforms & super-apps': ['consumer', 'Messaging & communities'],
  'Social / community platform': ['consumer', 'Messaging & communities'],
  'Home repair, maintenance & local services': ['consumer', 'Home & local services'],
  'Digital media, technology publications & industry news': ['consumer', 'Publishers & creator platforms'],
  'Blogging, publishing & creator platforms': ['consumer', 'Publishers & creator platforms'],
  'App stores & software distribution platforms': ['consumer', 'App stores & distribution'],
  'Freelance marketplace': ['consumer', 'Freelance & project marketplaces'],
  'AI, Data, Analytics & Automation': ['deep-tech', 'AI, data & analytics'],
  'AgriTech, Industrial Tech & IoT': ['deep-tech', 'Industrial technology & IoT'],
  'Venture Capital, Accelerators & Innovation Infrastructure': ['capital', 'Venture capital & investment'],
};

const placements: [Placement, string[]][] = [
  [['enterprise', 'CRM & workflow'], ['Chargoon', 'Faragostar', 'Payam Gostar', 'Didar CRM']],
  [['enterprise', 'Core banking'], ['Behsazan Farda', 'Dadeh Pardazi Iran', 'Negin / enterprise solutions']],
  [['vertical', 'HR software & talent tools'], ['Didehban / HR systems', 'Ilia HR', 'Cando']],
  [['fintech', 'Digital banking'], ['Bankino', 'Vipaad', 'Bajet', 'Baam', 'Dima', 'Jibimo']],
  [['fintech', 'Lending, credit & BNPL'], ['AzkiVam']],
  [['consumer', 'Travel & accommodation'], ['Otaghak']],
  [['consumer', 'Logistics & parcel delivery'], ['Alopeyk', 'Miare']],
  [['consumer', 'Maps & navigation'], ['Balad', 'Neshan']],
  [['consumer', 'Super apps'], ['Rubika', 'MyDot']],
  [['vertical', 'Agricultural technology'], ['KeshavarzYar']],
  [['capital', 'Accelerators & venture builders'], ['Avatech', 'Diginext', 'Trigup', 'Hamava', 'ShariF Accelerator']],
  [['capital', 'Science & technology parks'], ['Park Technology Pardis']],
];
const byBrand = new Map(placements.flatMap(([placement, names]) => names.map(name => [brandKey(name), placement] as const)));

export function reviseTechnologyTaxonomy(entries: TechnologyEntry[]) {
  const unique = new Map<string, TechnologyEntry>();
  for (const entry of entries) {
    const brand = brandKey(entry.name);
    const [sector, category] = byBrand.get(brand) ?? categories[entry.category] ?? [entry.sector, entry.category];
    const key = [sector, category, brand || entry.name].join('/');
    const revised = { ...entry, sector, category };
    const existing = unique.get(key);
    if (!existing) {
      unique.set(key, revised);
      continue;
    }

    unique.set(key, {
      ...existing,
      name: revised.name.length > existing.name.length ? revised.name : existing.name,
      website: existing.website ?? revised.website,
      logo: existing.logo ?? revised.logo,
      notes: revised.notes.length > existing.notes.length ? revised.notes : existing.notes,
      financials: existing.financials ?? revised.financials,
    });
  }
  return [...unique.values()];
}
