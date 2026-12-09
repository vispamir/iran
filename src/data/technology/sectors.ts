export const technologySectors = [
  { id: 'infrastructure', name: 'Infrastructure', description: 'Cloud, connectivity and digital trust' },
  { id: 'enterprise', name: 'Enterprise software', description: 'Business software and financial systems' },
  { id: 'fintech', name: 'Fintech', description: 'Banking, payments, insurance and investing' },
  { id: 'consumer', name: 'Consumer platforms', description: 'Commerce, mobility and media' },
  { id: 'vertical', name: 'Vertical technology', description: 'Health, education and agriculture' },
  { id: 'deep-tech', name: 'Deep tech & industry', description: 'AI, data and industrial systems' },
  { id: 'capital', name: 'Capital & innovation', description: 'Investors, accelerators and science parks' },
] as const;

export type TechnologySector = typeof technologySectors[number]['id'];

export type TechnologyEntry = {
  name: string;
  website?: string;
  logo?: string;
  sector: TechnologySector;
  category: string;
  notes: string;
  financials?: string;
};
