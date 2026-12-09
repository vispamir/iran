'use client';

import { useState } from 'react';
import { Mermaid } from '@/components/visualizations/Mermaid';

export function ResearchDiagram({ source }: { source: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <details onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary>View taxonomy diagram</summary>
      {expanded && <Mermaid source={source} />}
    </details>
  );
}
