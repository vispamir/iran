const clamp = (n: number) => Math.max(0, Math.min(n, 1));
export function timeline(position: number, reduced: boolean) {
  const step = Math.max(0, Math.min(4, Math.floor(position)));
  const t = clamp((position - step) / 0.6);
  const value = position < 0 ? 0 : step + (reduced ? 1 : t * t * (3 - 2 * t));
  return {
    step,
    progress: value / 5,
    boundary: clamp(value),
    quarters: clamp(value - 1),
    pool: clamp(value - 2),
    vegetation: clamp(value - 3),
    channels: clamp(value - 4),
  };
}
export type GardenState = ReturnType<typeof timeline> & { wind: number; water: number };
