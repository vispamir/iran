export type Festival = {
  id: string;
  name: string;
  region: string;
  image: string;
  alt: string;
  description: string;
  mapPoint: readonly [number, number];
  source: string;
};

// Approximate locations in the shared Peoples atlas outline's coordinate system.
// These orient the reader; they do not represent cultural or provincial borders.
export const festivals: readonly Festival[] = [
  {
    id: 'nowruz', name: 'Nowruz', region: 'Kurdistan',
    image: '/images/heritage/nowruz-circle-daf.avif',
    alt: 'Dancers face the Nowruz bonfire as three musicians play the daf and villagers watch from stone terraces.',
    mapPoint: [177, 220],
    description: 'An ancient new-year celebration takes a distinct local form in the Zagros, where communities welcome spring with fire, music and circle dances. Shared movement turns seasonal renewal into a gathering of neighbours and generations.',
    source: 'https://www.iranicaonline.org/articles/festivals-index/festivals-v-kurdish-sunni/',
  },
  {
    id: 'su-osti', name: 'Su Osti', region: 'Ardabil',
    image: '/images/heritage/su-osti.webp',
    alt: 'Women sweeping the surface of a river beside a historic stone bridge, with musicians and families nearby',
    mapPoint: [216, 127],
    description: 'Before the new year, families gather beside running water in a local spring-welcoming custom. Washing, sweeping the water and exchanging wishes express the hope that hardship will pass and the coming year will begin afresh.',
    source: 'https://www.tasnimnews.ir/fa/news/1395/12/25/1356137/',
  },
  {
    id: 'koocheh', name: 'Koocheh Music Festival', region: 'Bushehr',
    image: '/images/heritage/koocheh.webp',
    alt: 'Folk musicians performing to an audience in a warmly lit historic courtyard',
    mapPoint: [283, 394],
    description: 'A contemporary festival brings regional folk music into intimate courtyards and the old urban fabric. Musicians and listeners meet at close quarters, creating a new gathering around traditions carried through voices, rhythms and everyday life.',
    source: 'https://www.hamooniran.ir/item/14799',
  },
  {
    id: 'khajeh-ata', name: 'Khajeh Ata Festival', region: 'Hormozgan',
    image: '/images/heritage/khajeh-ata.webp',
    alt: 'A coastal procession with musicians and women in colourful local dress carrying decorated bundles',
    mapPoint: [423, 440],
    description: 'A coastal cultural gathering brings local music, dress and communal performance into public view. Rooted in the life of the shore, it offers a contemporary setting for sharing the region’s maritime culture and inherited forms of celebration.',
    source: 'https://www.iranintl.com/video/ott_afabf60b835e4f73b08cbe2ca6a24176',
  },
  {
    id: 'sadeh', name: 'Sadeh', region: 'Yazd',
    image: '/images/heritage/sadeh.webp',
    alt: 'People in white gathering around a communal fire at night, with an audience beyond',
    mapPoint: [356, 309],
    description: 'An ancient midwinter celebration gathers people around a communal fire. Kept alive by Zoroastrian communities and shared more widely today, it marks the passage towards spring through warmth, storytelling and the work of coming together.',
    source: 'https://ich.unesco.org/en/RL/sadeh-sada-celebration-01713',
  },
];
