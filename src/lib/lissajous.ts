export interface OrbitalPosition {
  xPct: number;
  yPct: number;
}

export interface LissajousSampleInput {
  fx: number;
  fy: number;
  phase: number;
  width: number;
  height: number;
  noise: boolean;
  steps?: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export function stepValueIndex(current: number, delta: number, count: number): number {
  if (count <= 0) return 0;
  return (((current + delta) % count) + count) % count;
}

export function computeOrbitalNodePosition(
  index: number,
  total: number,
  radiusPct = 41.5,
): OrbitalPosition {
  const angleDeg = -90 + (index * 360) / total;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    xPct: Number((50 + Math.cos(rad) * radiusPct).toFixed(2)),
    yPct: Number((50 + Math.sin(rad) * radiusPct).toFixed(2)),
  };
}

export function sampleLissajousCurve(input: LissajousSampleInput): Point2D[] {
  const { fx, fy, phase, width, height, noise, steps = 260 } = input;
  const cx = width / 2;
  const cy = height / 2;
  const rad = width * 0.37;
  const points: Point2D[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    let x = Math.sin(fx * t + phase) * rad;
    let y = Math.sin(fy * t + Math.PI / 2) * rad;
    if (noise) {
      x += Math.sin(i * 1.7 + phase * 22) * 22;
      y += Math.cos(i * 2.3 - phase * 25) * 22;
    }
    points.push({ x: cx + x, y: cy + y });
  }

  return points;
}
