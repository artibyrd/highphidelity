import { describe, expect, it } from 'vitest';
import {
  CANONICAL_PATCH,
  FOUNDER_STAGES,
  PATCH_SOURCES,
  PATCH_TARGETS,
} from '../../src/data/founders';
import {
  applyPatchConnection,
  computeLedLevels,
  computeStageHealth,
  isPatchCompatible,
} from '../../src/lib/patchbay';

describe('Co-Founders Patchbay (4C-1B) seam', () => {
  it('defines 5 stages, 6 sources, 6 targets, and a valid 6/6 canonical patch', () => {
    expect(FOUNDER_STAGES).toHaveLength(5);
    expect(PATCH_SOURCES).toHaveLength(6);
    expect(PATCH_TARGETS).toHaveLength(6);
    expect(Object.keys(CANONICAL_PATCH)).toHaveLength(6);

    for (const stage of FOUNDER_STAGES) {
      expect(stage.humanPct + stage.aiPct).toBe(100);
    }

    for (const [targetId, sourceId] of Object.entries(CANONICAL_PATCH)) {
      const src = PATCH_SOURCES.find((s) => s.id === sourceId)!;
      const tgt = PATCH_TARGETS.find((t) => t.id === targetId)!;
      expect(isPatchCompatible(src, tgt)).toBe(true);
    }
  });

  it('enforces Core Value #3: rejects all AI jacks on Publish OK and accepts only Arthur h-mk1', () => {
    const shipTarget = PATCH_TARGETS.find((t) => t.id === 't-ship')!;
    const aiSources = PATCH_SOURCES.filter((s) => s.owner === 'ai');
    const mk1Source = PATCH_SOURCES.find((s) => s.id === 'h-mk1')!;
    const visionSource = PATCH_SOURCES.find((s) => s.id === 'h-vision')!;

    for (const aiSrc of aiSources) {
      expect(isPatchCompatible(aiSrc, shipTarget)).toBe(false);
      const attempt = applyPatchConnection({}, aiSrc.id, 't-ship');
      expect(attempt.ok).toBe(false);
      if (!attempt.ok) {
        expect(attempt.reason).toBe('ship-gate-ai');
        expect(attempt.message).toContain('Final Human OK');
      }
    }

    expect(isPatchCompatible(visionSource, shipTarget)).toBe(false);
    expect(isPatchCompatible(mk1Source, shipTarget)).toBe(true);

    const allowed = applyPatchConnection({}, 'h-mk1', 't-ship');
    expect(allowed.ok).toBe(true);
    if (allowed.ok) {
      expect(allowed.connections['t-ship']).toBe('h-mk1');
      expect(allowed.patchedCount).toBe(1);
    }
  });

  it('reassigns cables 1-to-1 when re-patching an already used source jack', () => {
    const initial = { 't-spark': 'h-vision' };
    const result = applyPatchConnection(initial, 'h-vision', 't-spec-h');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.connections['t-spark']).toBeUndefined();
      expect(result.connections['t-spec-h']).toBe('h-vision');
      expect(result.patchedCount).toBe(1);
    }
  });

  it('computes stage stereo balance health for unpatched, partial, and full stages', () => {
    // Stage 02 (Plan) has two targets: t-spec-h (human) and t-spec-a (ai), canonical 50/50
    expect(computeStageHealth(1, {})).toEqual({ hPct: 0, aPct: 0, live: false });
    expect(computeStageHealth(1, { 't-spec-h': 'h-craft' })).toEqual({
      hPct: 100,
      aPct: 0,
      live: true,
    });
    expect(computeStageHealth(1, { 't-spec-a': 'a-proto' })).toEqual({
      hPct: 0,
      aPct: 100,
      live: true,
    });
    expect(computeStageHealth(1, CANONICAL_PATCH)).toEqual({
      hPct: 50,
      aPct: 50,
      live: true,
    });
    // Stage 05 (Launch) is 95% Human / 5% AI
    expect(computeStageHealth(4, CANONICAL_PATCH)).toEqual({
      hPct: 95,
      aPct: 5,
      live: true,
    });
  });

  it('maps stereo balance health and analog shimmer onto 12-segment SSL LED levels', () => {
    expect(computeLedLevels({ hPct: 0, aPct: 0, live: false }, 1)).toEqual({
      litHuman: 0,
      litAi: 0,
    });
    expect(computeLedLevels({ hPct: 50, aPct: 50, live: true }, 0)).toEqual({
      litHuman: 6,
      litAi: 6,
    });
    expect(computeLedLevels({ hPct: 95, aPct: 5, live: true }, 1.2)).toEqual({
      litHuman: 12,
      litAi: 1,
    });
  });
});
