import type { CorporateMember } from './read-atlas';
import type { TechnologyEntry } from './sectors';
import { brandKey } from './directory-updates';

export type CorporateFamily = {
  name: string;
  website?: string;
  logo?: string;
  members: CorporateMember[];
};

type FamilyLayout = { name: string; sourceNames?: string[]; members?: string[] };

// The requested directory structure. Omitted member lists retain the research
// snapshot; explicit lists replace it without asserting legal ownership/control.
export const corporateFamilyLayout: FamilyLayout[] = [
  { name: 'Snapp Group' },
  { name: 'Harekat Aval — MCI Corporate Venture Capital' },
  { name: 'Hezardastan Technology Group' },
  { name: 'Golrang Industrial Group — Technology & Digital Businesses' },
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
  { name: 'Saman ecosystem', sourceNames: ['Saman Bank', 'Saman Bank ecosystem'],
    members: ['Saman Bank', 'Saman Insurance', 'Planet', 'Sep PSP & 724', 'Blu Bank'] },
  { name: 'Pasargad ecosystem', sourceNames: ['Pasargad Bank'],
    members: ['Pasargad Bank', 'Pasargad Insurance', 'PEC PSP', 'Padium', 'Wepod'] },
  { name: 'Bank Mellat', members: ['Behsazan', 'BehPardakht'] },
  { name: 'Bank Melli', members: ['Dadevarzi Sadad', 'ePayment Sadad'] },
  { name: 'Ertebat Farda', members: ['Otaghak', 'Vandar', 'Hamrah Card', 'Teamche', 'Payping', 'Lendo', 'Ghesta', 'Finnova', 'UID'] },
  { name: 'Bank Tejarat', members: ['Tafta', 'Iran Kish PSP', 'Simorgh', 'DATA'] },
  { name: 'Bank Sepah', members: ['Omid Boom', 'Omid Tech', 'Darik'] },
  { name: 'Shahr Bank', members: ['DigiShahr', 'Red Bank', 'Noavari Shahr'] },
  { name: 'Middle East Bank' },
  { name: 'Asan ecosystem', sourceNames: ['Asan Pardakht ecosystem'],
    members: ['Asan Pardakht PSP', 'AP (Super app)', 'Asan Bime', 'Hall', 'Aptel', 'Tally'] },
  { name: 'Karizma Financial Group' },
  { name: 'Mofid Financial Group' },
  { name: 'Agah Financial Group' },
  { name: 'Farabi Financial Group' },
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

export function reviseCorporateFamilies(
  source: CorporateFamily[],
  entries: TechnologyEntry[],
  logos: Record<string, { path: string }>,
): CorporateFamily[] {
  const brands = new Map(entries.filter(entry => entry.website).map(entry => [brandKey(entry.name), entry]));
  return corporateFamilyLayout.map(layout => {
    const keys = new Set([layout.name, ...layout.sourceNames ?? []].map(brandKey));
    const originals = source.filter(family => keys.has(brandKey(family.name)));
    const original = originals[0];
    const members = layout.members?.map(name => {
      const aliases = [name, ...memberAliases[name] ?? []].map(brandKey);
      const previous = originals.flatMap(family => family.members).find(member => aliases.includes(brandKey(member.name)));
      const brand = aliases.map(key => brands.get(key)).find(Boolean);
      return {
        name,
        sector: previous?.sector || brand?.category || '',
        website: brand?.website ?? previous?.website,
        logo: aliases.map(key => logos[key]?.path).find(Boolean) ?? brand?.logo ?? previous?.logo,
        relationship: previous?.relationship ?? (layout.name.startsWith('Shenasa') ? 'Portfolio investment' : 'Ecosystem member'),
        useWebsiteIcon: Boolean(brand?.website) || previous?.useWebsiteIcon || false,
      };
    }) ?? original?.members ?? [];
    return { name: layout.name, website: original?.website, logo: original?.logo, members };
  });
}
