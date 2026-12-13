import navigation from '@/data/taxonomy-navigation.json';

type Node = { title: string; slug: string; children: Node[] };
const guides: Record<string, { category: string; title: string }> = {
  nature: { category: 'nature', title: 'Nature' },
  economy: { category: 'economy', title: 'Economy' },
  'urban-life': { category: 'culture', title: 'Urban Life' },
  'four-season': { category: 'travel', title: 'Four Seasons' },
  governance: { category: 'governance', title: 'Governance' },
  ethos: { category: 'culture', title: 'Iranian Ethos' },
  fashion: { category: 'fashion', title: 'Fashion' },
  industries: { category: 'industry', title: 'Industries' },
  peoples: { category: 'people', title: 'Peoples' },
  technology: { category: 'technology', title: 'Technology' },
  visualizations: { category: 'visualizations', title: 'Visualizations' },
};

type AnalyticsContent = {
  content_id: string;
  content_type: string;
  content_group: string;
  content_category: string;
  content_subcategory?: string;
  content_topic?: string;
  content_depth?: number;
};

export function getAnalyticsContent(pathname: string): AnalyticsContent {
  const segments = pathname.split('/').filter(Boolean);
  const base = { content_id: `/${segments.join('/')}${segments.length ? '/' : ''}` };
  if (!segments.length) return { ...base, content_type: 'home', content_group: 'Home', content_category: 'home' };
  if (segments[0] === 'explore') {
    let nodes: Node[] = navigation;
    const trail: Node[] = [];
    for (const slug of segments.slice(1)) {
      const node = nodes.find(node => node.slug === slug);
      if (!node) return { ...base, content_type: 'other', content_group: 'Other', content_category: 'other' };
      trail.push(node);
      nodes = node.children;
    }
    return {
      ...base, content_type: trail.length ? 'taxonomy' : 'directory',
      content_group: trail[0]?.title ?? 'Explore',
      content_category: trail[0]?.slug ?? 'explore',
      content_subcategory: trail[1]?.slug ?? '',
      content_topic: trail[2]?.slug ?? '',
      content_depth: trail.length,
    };
  }
  const guide = guides[segments[0]];
  return { ...base, content_type: guide ? 'guide' : 'other', content_group: guide?.title ?? 'Other',
    content_category: guide?.category ?? 'other', content_subcategory: guide ? segments.slice(1).join('/') : '' };
}
