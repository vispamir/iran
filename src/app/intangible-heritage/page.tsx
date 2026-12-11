import type { Metadata } from 'next';
import { HeritageAtlas } from '@/components/heritage/HeritageAtlas';
import '@/components/heritage/heritage.css';

export const metadata: Metadata = {
  title: 'Intangible Heritage — Iran Unfolded',
  description: 'The songs, gestures and gatherings we inherit — and make our own. Explore living celebrations across Iran through their stories and an interactive map.',
  alternates: { canonical: '/intangible-heritage/' },
};

export default function IntangibleHeritagePage() {
  return <HeritageAtlas />;
}
