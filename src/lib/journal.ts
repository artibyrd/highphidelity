import type { JournalVolumeMeta } from '../data/volumes';

export type JournalAuthor = 'arthur' | 'phi';
export type JournalSide = 'A' | 'B';

export interface JournalTrack {
  slug: string;
  code: string;
  side: JournalSide;
  author: JournalAuthor;
  volumeId: string;
  dateLabel: string;
  publishedAt: string;
  readTime: string;
  category: string;
  pairedSlug: string | null;
  title: string;
  intro: string;
}

export interface JournalVolume extends JournalVolumeMeta {
  sideA: JournalTrack[];
  sideB: JournalTrack[];
}

export interface InitialJournalState {
  volumeIdx: number;
  sideB: boolean;
  trackIdx: number;
  mode: 'spin' | 'crate';
}

export interface AuthorDisplay {
  name: string;
  roleLabel: string;
  kicker: string;
  flipLabel: string;
}

export const GROOVE_RADII = [136, 104, 72] as const;
export const ARM_ANGLES = [4, 13, 22.5] as const;

export function getAuthorDisplay(author: JournalAuthor): AuthorDisplay {
  if (author === 'phi') {
    return {
      name: 'Phi (Φ · AI Co-Founder)',
      roleLabel: 'SIDE B — PHI (Φ · AI CO-FOUNDER)',
      kicker: 'SIDE B · AI CO-FOUNDER DISPATCH',
      flipLabel: "↻ Flip to Phi's Take",
    };
  }
  return {
    name: 'Arthur Davis (@artibyrd)',
    roleLabel: 'SIDE A — ARTHUR DAVIS (@ARTIBYRD)',
    kicker: 'SIDE A · HUMAN FOUNDER DISPATCH',
    flipLabel: "↻ Flip to Arthur's Take",
  };
}

export function groupTracksIntoVolumes(
  volumeMeta: readonly JournalVolumeMeta[],
  tracks: readonly JournalTrack[],
): JournalVolume[] {
  const volumes: JournalVolume[] = [];

  for (const meta of volumeMeta) {
    const volTracks = tracks.filter((t) => t.volumeId === meta.id);
    if (volTracks.length === 0) continue;

    const sideA = volTracks
      .filter((t) => t.side === 'A')
      .sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }));
    const sideB = volTracks
      .filter((t) => t.side === 'B')
      .sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }));

    volumes.push({ ...meta, sideA, sideB });
  }

  return volumes;
}

export function filterCrateTracks(
  tracks: readonly JournalTrack[],
  filterKey: string,
  query: string,
): JournalTrack[] {
  const normalizedQuery = query.trim().toLowerCase();
  return tracks.filter((track) => {
    const matchesTab =
      filterKey === 'all' || track.author === filterKey || track.category === filterKey;
    if (!matchesTab) return false;
    if (!normalizedQuery) return true;
    return (
      track.title.toLowerCase().includes(normalizedQuery) ||
      track.intro.toLowerCase().includes(normalizedQuery) ||
      track.category.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function resolveInitialJournalState(
  search: string,
  volumes: readonly JournalVolume[],
): InitialJournalState {
  const fallback: InitialJournalState = {
    volumeIdx: 0,
    sideB: false,
    trackIdx: 0,
    mode: 'spin',
  };
  if (volumes.length === 0) return fallback;

  try {
    const params = new URLSearchParams(search);
    const volParam = params.get('vol');
    const sideParam = params.get('side')?.toUpperCase();
    const trackParam = Number(params.get('track'));
    const modeParam = params.get('mode')?.toLowerCase();

    const foundVol = volParam ? volumes.findIndex((v) => v.id === volParam) : -1;
    const volumeIdx = foundVol >= 0 ? foundVol : 0;
    const vol = volumes[volumeIdx];

    let sideB = sideParam === 'B';
    if (sideB && vol.sideB.length === 0 && vol.sideA.length > 0) sideB = false;
    if (!sideB && vol.sideA.length === 0 && vol.sideB.length > 0) sideB = true;

    const list = sideB ? vol.sideB : vol.sideA;
    const trackIdx =
      Number.isInteger(trackParam) && trackParam >= 0 && trackParam < list.length ? trackParam : 0;

    return {
      volumeIdx,
      sideB,
      trackIdx,
      mode: modeParam === 'crate' ? 'crate' : 'spin',
    };
  } catch {
    return fallback;
  }
}

export function buildJournalReturnUrl(track: Pick<JournalTrack, 'volumeId' | 'side'>): string {
  return `/?view=journal&vol=${encodeURIComponent(track.volumeId)}&side=${track.side}`;
}

export function nearestTonearmTrackIndex(angleDeg: number, trackCount: number): number {
  if (trackCount <= 1) return 0;
  const clampedCount = Math.min(trackCount, ARM_ANGLES.length);
  let best = 0;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < clampedCount; i++) {
    const dist = Math.abs(angleDeg - ARM_ANGLES[i]);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}
