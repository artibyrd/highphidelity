import { describe, expect, it } from 'vitest';
import { CORE_VALUES } from '../../src/data/values';
import {
  computeOrbitalNodePosition,
  sampleLissajousCurve,
  stepValueIndex,
} from '../../src/lib/lissajous';

describe('Core Values Lissajous Console (3F) seam', () => {
  it('defines all 8 locked Core Values from 1:1 Fundamental to 8:5 Golden Ratio Phi', () => {
    expect(CORE_VALUES).toHaveLength(8);
    expect(CORE_VALUES[0]).toMatchObject({ num: '01', fx: 1, fy: 1, title: 'High-Fidelity Truth' });
    expect(CORE_VALUES[7]).toMatchObject({
      num: '08',
      fx: 8,
      fy: 5,
      title: 'Serious Tools, Playful Heart',
    });
  });

  it('wraps 8-station navigation forward and backward', () => {
    expect(stepValueIndex(0, -1, 8)).toBe(7);
    expect(stepValueIndex(7, 1, 8)).toBe(0);
    expect(stepValueIndex(3, 2, 8)).toBe(5);
  });

  it('places 8 orbital bezel nodes symmetrically every 45 degrees starting at 12 o clock', () => {
    const top = computeOrbitalNodePosition(0, 8, 41.5);
    expect(top.xPct).toBeCloseTo(50, 2);
    expect(top.yPct).toBeCloseTo(8.5, 2);

    const right = computeOrbitalNodePosition(2, 8, 41.5);
    expect(right.xPct).toBeCloseTo(91.5, 2);
    expect(right.yPct).toBeCloseTo(50, 2);

    const bottom = computeOrbitalNodePosition(4, 8, 41.5);
    expect(bottom.xPct).toBeCloseTo(50, 2);
    expect(bottom.yPct).toBeCloseTo(91.5, 2);
  });

  it('samples deterministic XY Lissajous curves cleanly and injects distortion when noise is active', () => {
    const purePts = sampleLissajousCurve({
      fx: 3,
      fy: 2,
      phase: 0.5,
      width: 260,
      height: 260,
      noise: false,
      steps: 64,
    });
    const noisyPts = sampleLissajousCurve({
      fx: 3,
      fy: 2,
      phase: 0.5,
      width: 260,
      height: 260,
      noise: true,
      steps: 64,
    });

    expect(purePts).toHaveLength(65);
    expect(noisyPts).toHaveLength(65);

    const maxDelta = Math.max(
      ...purePts.map((pt, idx) => Math.hypot(pt.x - noisyPts[idx].x, pt.y - noisyPts[idx].y)),
    );
    expect(maxDelta).toBeGreaterThan(10);
  });
});
