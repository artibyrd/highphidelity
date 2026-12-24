import type { StudioRelease } from '../data/releases';

export interface JukeboxSlotLayout {
  index: number;
  diff: number;
  isCenter: boolean;
  tx: number;
  tz: number;
  ry: number;
  scale: number;
  zIndex: number;
  opacity: number;
  interactive: boolean;
}

export function stepJukeboxIndex(current: number, delta: number, count: number): number {
  if (count <= 0) return 0;
  return (((current + delta) % count) + count) % count;
}

export function computeJukeboxSlots(count: number, activeIndex: number): JukeboxSlotLayout[] {
  const slots: JukeboxSlotLayout[] = [];
  for (let idx = 0; idx < count; idx++) {
    let diff = idx - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    const abs = Math.abs(diff);

    const tx = diff === 0 ? -38 : diff * 228 + (diff > 0 ? 44 : -36);
    const tz = abs === 0 ? 0 : -abs * 135;
    const ry = diff === 0 ? 0 : -diff * 28;
    const scale = Math.max(0.65, Number((1 - abs * 0.14).toFixed(4)));
    const zIndex = 10 - abs;
    const opacity = abs > 2 ? 0 : Math.max(0.45, Number((1 - abs * 0.24).toFixed(4)));

    slots.push({
      index: idx,
      diff,
      isCenter: diff === 0,
      tx,
      tz,
      ry,
      scale,
      zIndex,
      opacity,
      interactive: abs <= 2,
    });
  }
  return slots;
}

export function filterReleases(
  releases: readonly StudioRelease[],
  tag: string,
): StudioRelease[] {
  if (tag === 'all') return releases.slice();
  return releases.filter((item) => item.tags.some((t) => t === tag));
}
