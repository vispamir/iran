import type { CorporateMember } from './read-atlas';
import type { TechnologyEntry } from './sectors';
import corporateBrandManifest from './corporate-brands.json';
import { brandKey } from './directory-updates';

export type CorporateFamily = {
  name: string;
  website?: string;
  logo?: string;
  logoBackground?: 'light' | 'dark';
  members: CorporateMember[];
};

type FamilyLayout = { name: string; sourceNames?: string[]; members?: string[]; additionalMembers?: string[] };

// The requested directory structure. Omitted member lists retain the research
// snapshot; explicit lists replace it without asserting legal ownership/control.
export const corporateFamilyLayout: FamilyLayout[] = [
  { name: 'Snapp Group' },
  { name: 'Harekat Aval — MCI Corporate Venture Capital' },
  { name: 'Hezardastan Technology Group', additionalMembers: ['Karnameh'] },
  { name: 'Golrang Industrial Group — Technology & Digital Businesses', additionalMembers: ['Ozone'] },
  { name: 'SHASTA — Social Security Investment Company' },
  { name: 'Mammut Group' },
  { name: 'DotOne / Avan Group' },
  { name: 'Shenasa / Pasargad Innovation Investment', sourceNames: ['Shenasa — Pasargad Innovation Investment'],
    members: ['Chainova', 'Pioneer (UAE)', 'Pedasys', 'Podro', 'Smilino', 'iTol', 'Medrick'] },
  { name: 'FANAP / Pasargad Technology Ecosystem', members: ['Dotin', 'ArvanCloud', 'Fanap Zirsakht', 'Fanap Telecom'] },
  { name: 'Saba Idea / Saba Media Ecosystem' },
  { name: 'Digikala Group' },
  { name: 'Alibaba Travels Group' },
  { name: 'Yektanet Group' },
  { name: 'Firouzeh Financial Group', members: ['Sheypoor', 'Ponisha', 'Tazeh Bar'] },
  { name: 'Hasin Group', members: ['Taaghche', 'Myket', 'Magnet', 'GooshiShop', 'TarabarNet', 'Allin', 'Radin', 'Fakhim', 'Hasin Gostar'] },
  { name: 'Saman ecosystem', sourceNames: ['Saman Bank', 'Saman Bank ecosystem'],
    members: ['Saman Bank', 'Saman Insurance', 'Planet', 'Sep PSP & 724', 'Blu Bank'] },
  { name: 'Pasargad ecosystem', sourceNames: ['Pasargad Bank'],
    members: ['Pasargad Bank', 'Pasargad Insurance', 'PEC PSP', 'Padium', 'Wepod', 'FANAP', 'Shenasa'] },
  { name: 'Bank Mellat', members: ['Behsazan', 'BehPardakht'] },
  { name: 'Bank Melli', members: ['Dadevarzi Sadad', 'ePayment Sadad', 'Bale'] },
  { name: 'Ertebat Farda', members: ['Otaghak', 'Vandar', 'Hamrah Card', 'Teamche', 'Payping', 'Lendo', 'Ghesta', 'Finnova', 'UID'] },
  { name: 'Bank Tejarat', members: ['Tafta', 'Iran Kish PSP', 'Simorgh', 'DATA', 'PayBar'] },
  { name: 'Bank Sepah', members: ['Omid Boom', 'Omid Tech', 'Darik', 'OmidPay'] },
  { name: 'Shahr Bank', members: ['DigiShahr', 'Red Bank', 'Noavari Shahr'] },
  { name: 'Middle East Bank' },
  { name: 'Asan ecosystem', sourceNames: ['Asan Pardakht ecosystem'],
    members: ['Asan Pardakht PSP', 'AP (Super app)', 'Asan Bime', 'Hall', 'Aptel', 'Tally'] },
  { name: 'Karizma Financial Group', members: ["Karizma Capital Market Services", "Karizma Brokerage", "Karizma Portfolio Management", "Karizma Insurance Brokerage", "Karizma Life Insurance", "Karizma Investment Advisory", "Karizma Financial Information & Software", "Karizma Investment", "Karizma Crowd", "Fardaye Kariz Financial Group", "Poshtvane Zendegi Kariz"] },
  { name: 'Mofid Financial Group', members: ["Mofid Brokerage", "Mofid Asset Management", "Mofid Idea Investment Advisory", "Pouya Financial Information Processing"] },
  { name: 'Agah Financial Group', members: ["Agah Brokerage", "Agah Portfolio Management", "Ava Agah Investment Advisory", "Asa / Vista Samaneh Asa", "Narvan Ventures", "Agah Life Insurance", "Agah Online Insurance Brokerage", "Agah Crowd", "Agah Ventures", "Invex"] },
  { name: 'Farabi Financial Group', members: ["Farabi Brokerage", "Farabi Portfolio Management", "Soshyant", "Bourse24", "Hamvest", "Jibimo", "Pinvest", "Farabi Crowd"] },
];

const memberAliases: Record<string, string[]> = {
  'Fanap Zirsakht': ['FANAP Infrastructure'],
  'Sep PSP & 724': ['SEP / 724', 'Saman Electronic Payment (SEP)'],
  'Blu Bank': ['BluBank'],
  'Behsazan': ['Behsazan Farda'],
  'BehPardakht': ['Behpardakht Mellat'],
  'ePayment Sadad': ['Sadad'],
  'Iran Kish PSP': ['Iran Kish'],
  'Padium': ['Podium'],
  'Asan Pardakht PSP': ['Asan Pardakht'],
};

type CorporateBrand = {
  name: string;
  website?: string;
  sector?: string;
  source?: string;
  relationship?: string;
  logo?: string;
  logoBackground?: 'light' | 'dark';
};
const corporateBrands = corporateBrandManifest as Record<string, CorporateBrand>;

export function reviseCorporateFamilies(
  source: CorporateFamily[],
  entries: TechnologyEntry[],
  logos: Record<string, { path: string }>,
): CorporateFamily[] {
  const brands = new Map(entries.filter(entry => entry.website).map(entry => [brandKey(entry.name), entry]));
  return corporateFamilyLayout.map(layout => {
    const keys = new Set([layout.name, ...(layout.sourceNames ?? [])].map(brandKey));
    const originals = source.filter(family => keys.has(brandKey(family.name)));
    const original = originals[0];
    const details = corporateBrands[brandKey(layout.name)];
    const names = layout.members ?? original?.members.map(member => member.name) ?? [];
    const members = [...new Set([...names, ...(layout.additionalMembers ?? [])])].map(name => {
      const aliases = [name, ...(memberAliases[name] ?? [])].map(brandKey);
      const previous = originals.flatMap(family => family.members).find(member => aliases.includes(brandKey(member.name)));
      const brand = aliases.map(key => brands.get(key)).find(Boolean);
      const details = corporateBrands[brandKey(name)];
      return {
        name,
        sector: details?.sector ?? previous?.sector ?? brand?.category ?? '',
        website: details?.website ?? brand?.website ?? previous?.website,
        logo: details?.logo ?? aliases.map(key => logos[key]?.path).find(Boolean) ?? (brand?.logo?.startsWith('/') ? brand.logo : undefined) ?? (previous?.logo?.startsWith('/') ? previous.logo : undefined),
        logoBackground: details?.logoBackground,
        relationship: details?.relationship ?? previous?.relationship ?? (layout.name.startsWith('Shenasa') ? 'Portfolio investment' : 'Ecosystem member'),
        useWebsiteIcon: Boolean(details?.website || brand?.website) || previous?.useWebsiteIcon || false,
      };
    });
    return {
      name: layout.name,
      website: details?.website ?? original?.website,
      logo: details?.logo ?? logos[brandKey(layout.name)]?.path ?? original?.logo,
      logoBackground: details?.logoBackground,
      members,
    };
  });
}
