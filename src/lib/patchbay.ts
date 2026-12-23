import {
  FOUNDER_STAGES,
  PATCH_SOURCES,
  PATCH_TARGETS,
  type PatchSource,
  type PatchTarget,
} from '../data/founders';

export type PatchConnections = Record<string, string>;

export interface StageHealth {
  hPct: number;
  aPct: number;
  live: boolean;
}

export interface LedLevels {
  litHuman: number;
  litAi: number;
}

export type PatchAttemptResult =
  | {
      ok: true;
      connections: PatchConnections;
      stageIdx: number;
      patchedCount: number;
      isComplete: boolean;
      message: string;
    }
  | {
      ok: false;
      reason: 'not-found' | 'ship-gate-ai' | 'mismatch';
      message: string;
    };

export function isPatchCompatible(src: PatchSource, tgt: PatchTarget): boolean {
  if (tgt.accepts === 'h-mk1') {
    return src.id === 'h-mk1';
  }
  return src.owner === tgt.accepts;
}

export function applyPatchConnection(
  current: Readonly<PatchConnections>,
  sourceId: string,
  targetId: string,
): PatchAttemptResult {
  const src = PATCH_SOURCES.find((s) => s.id === sourceId);
  const tgt = PATCH_TARGETS.find((t) => t.id === targetId);
  if (!src || !tgt) {
    return { ok: false, reason: 'not-found', message: 'Unknown patch jack.' };
  }

  if (!isPatchCompatible(src, tgt)) {
    if (targetId === 't-ship' && src.owner === 'ai') {
      return {
        ok: false,
        reason: 'ship-gate-ai',
        message:
          'Blocked! Our #1 rule: Phi never publishes anything alone—connect Arthur’s red "Final Human OK" cable to Launch!',
      };
    }
    const needed =
      tgt.ring === 'gate'
        ? 'red Final Human OK'
        : tgt.accepts === 'human'
          ? 'blue Arthur'
          : 'gold Phi';
    return {
      ok: false,
      reason: 'mismatch',
      message: `Wrong match: "${tgt.label}" needs a ${needed} cable.`,
    };
  }

  const next: PatchConnections = { ...current };
  for (const key of Object.keys(next)) {
    if (next[key] === sourceId) {
      delete next[key];
    }
  }
  next[targetId] = sourceId;

  const patchedCount = Object.keys(next).length;
  const isComplete = patchedCount === PATCH_TARGETS.length;
  const stageName = FOUNDER_STAGES[tgt.stageIdx]?.name ?? 'Stage';

  return {
    ok: true,
    connections: next,
    stageIdx: tgt.stageIdx,
    patchedCount,
    isComplete,
    message: isComplete
      ? 'All 6 studio cables connected! Click any stage to inspect the Human / AI balance below.'
      : `Connected ${src.label} → ${stageName} (${patchedCount} of ${PATCH_TARGETS.length} wired).`,
  };
}

export function computeStageHealth(
  stageIdx: number,
  connections: Readonly<PatchConnections>,
): StageHealth {
  const stage = FOUNDER_STAGES[stageIdx];
  if (!stage) return { hPct: 0, aPct: 0, live: false };

  const stageTargets = PATCH_TARGETS.filter((t) => t.stageIdx === stageIdx);
  const patched = stageTargets.filter((t) => Boolean(connections[t.id]));

  if (patched.length === 0) {
    return { hPct: 0, aPct: 0, live: false };
  }
  if (patched.length === stageTargets.length) {
    return { hPct: stage.humanPct, aPct: stage.aiPct, live: true };
  }

  const hasHuman = patched.some((t) => t.accepts === 'human' || t.accepts === 'h-mk1');
  return {
    hPct: hasHuman ? 100 : 0,
    aPct: hasHuman ? 0 : 100,
    live: true,
  };
}

export function computeLedLevels(health: StageHealth, shimmer: number): LedLevels {
  if (!health.live) {
    return { litHuman: 0, litAi: 0 };
  }
  return {
    litHuman: Math.max(1, Math.min(12, Math.round((health.hPct / 100) * 12 + shimmer))),
    litAi: Math.max(1, Math.min(12, Math.round((health.aPct / 100) * 12 - shimmer))),
  };
}
