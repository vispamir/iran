import { Square, Grid2X2, Octagon, TreePine, Waves, type LucideIcon } from 'lucide-react';
type Step = {
  id: string;
  label: string;
  icon: LucideIcon;
  heading: string;
  instruction: string;
  meaning: string;
};
export const steps: Step[] = [
  {
    id: 'boundary',
    label: 'Boundary',
    icon: Square,
    heading: 'Draw the boundary.',
    instruction: 'Start with a simple rectangle. This is the space for your garden.',
    meaning: 'Give yourself a space to grow.',
  },
  {
    id: 'quarters',
    label: 'Four Quarters',
    icon: Grid2X2,
    heading: 'Create four quarters.',
    instruction: 'Draw two intersecting paths to divide your garden into four connected spaces.',
    meaning: 'A meaningful life grows through balance.',
  },
  {
    id: 'pool',
    label: 'Central Pool',
    icon: Octagon,
    heading: 'Add the heart.',
    instruction: 'Draw a small geometric pool or fountain at the center of your garden.',
    meaning: 'Make room for reflection and connection.',
  },
  {
    id: 'vegetation',
    label: 'Vegetation',
    icon: TreePine,
    heading: 'Bring in life.',
    instruction: 'Draw a few cypress trees, small shrubs, and flowers in your garden.',
    meaning: 'Every small act of care creates room for growth.',
  },
  {
    id: 'water',
    label: 'Flowing Water',
    icon: Waves,
    heading: 'Let the water flow.',
    instruction: 'Connect the central pool to the four quarters with simple water channels.',
    meaning: 'Let your values flow into everyday life.',
  },
];
export const quarters = [
  ['Self', 'Resilience and Regeneration'],
  ['Others', 'Compassion and Hospitality'],
  ['Society', 'Tolerance and Conviviality'],
  ['Future', 'Freedom and Innovation'],
];
