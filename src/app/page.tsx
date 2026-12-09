import IranExperience from '@/components/IranExperience';
import { explorePages } from '@/lib/explore';

export default function Home() {
  const journeys = explorePages.map(({ slug, eyebrow, title, accent, heroAlt }) => ({ slug, eyebrow, title, accent, heroAlt }));
  return <IranExperience journeys={journeys} />;
}
