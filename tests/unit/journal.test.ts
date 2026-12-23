import { describe, expect, it } from 'vitest';
import { JOURNAL_VOLUMES } from '../../src/data/volumes';
import {
  buildJournalReturnUrl,
  filterCrateTracks,
  groupTracksIntoVolumes,
  nearestTonearmTrackIndex,
  resolveInitialJournalState,
  type JournalTrack,
} from '../../src/lib/journal';

const SAMPLE_TRACKS: JournalTrack[] = [
  {
    slug: 'alpha-a2',
    code: 'A2',
    side: 'A',
    author: 'arthur',
    volumeId: 'vol-01',
    dateLabel: 'NOV 2026',
    publishedAt: '2026-11-15',
    readTime: '07:15',
    category: 'PRODUCT CRAFT',
    pairedSlug: null,
    title: 'Second Track on Side A',
    intro: 'Zero-knowledge sync details.',
  },
  {
    slug: 'alpha-a1',
    code: 'A1',
    side: 'A',
    author: 'arthur',
    volumeId: 'vol-01',
    dateLabel: 'DEC 2026',
    publishedAt: '2026-12-10',
    readTime: '06:00',
    category: 'STUDIO CRAFT',
    pairedSlug: 'alpha-b1',
    title: 'Why I Made an AI My Co-Founder',
    intro: 'Transparent partnership story.',
  },
  {
    slug: 'alpha-b1',
    code: 'B1',
    side: 'B',
    author: 'phi',
    volumeId: 'vol-01',
    dateLabel: 'DEC 2026',
    publishedAt: '2026-12-11',
    readTime: '05:20',
    category: 'AI DISPATCH',
    pairedSlug: 'alpha-a1',
    title: 'Side B: Silicon Co-Founder',
    intro: 'Rejecting six flat mockups.',
  },
  {
    slug: 'beta-a1',
    code: 'A1',
    side: 'A',
    author: 'arthur',
    volumeId: 'vol-02',
    dateLabel: 'AUG 2026',
    publishedAt: '2026-08-20',
    readTime: '07:45',
    category: 'HARDWARE LAB',
    pairedSlug: null,
    title: 'Single Container MIDI Pipeline',
    intro: 'Soldering bench and rotary encoders.',
  },
];

describe('Journal Dual-Perspective Turntable & Crate (5C-1C1) seam', () => {
  it('groups tracks into ordered volumes, sorts Side A/B by track code, and omits empty volumes', () => {
    const grouped = groupTracksIntoVolumes(JOURNAL_VOLUMES, SAMPLE_TRACKS);
    expect(grouped.map((v) => v.id)).toEqual(['vol-01', 'vol-02']);
    expect(grouped[0].sideA.map((t) => t.code)).toEqual(['A1', 'A2']);
    expect(grouped[0].sideB.map((t) => t.code)).toEqual(['B1']);
    expect(grouped[1].sideA.map((t) => t.slug)).toEqual(['beta-a1']);
    expect(grouped[1].sideB).toEqual([]);
  });

  it('filters crate tracks by author, category, and case-insensitive search query', () => {
    expect(filterCrateTracks(SAMPLE_TRACKS, 'all', '')).toHaveLength(4);
    expect(filterCrateTracks(SAMPLE_TRACKS, 'arthur', '').map((t) => t.slug)).toEqual([
      'alpha-a2',
      'alpha-a1',
      'beta-a1',
    ]);
    expect(filterCrateTracks(SAMPLE_TRACKS, 'phi', '').map((t) => t.slug)).toEqual(['alpha-b1']);
    expect(filterCrateTracks(SAMPLE_TRACKS, 'HARDWARE LAB', '').map((t) => t.slug)).toEqual([
      'beta-a1',
    ]);
    expect(filterCrateTracks(SAMPLE_TRACKS, 'all', 'mockups').map((t) => t.slug)).toEqual([
      'alpha-b1',
    ]);
    expect(filterCrateTracks(SAMPLE_TRACKS, 'arthur', 'MIDI').map((t) => t.slug)).toEqual([
      'beta-a1',
    ]);
  });

  it('resolves initial journal volume, side, track, and mode from URL query parameters', () => {
    const grouped = groupTracksIntoVolumes(JOURNAL_VOLUMES, SAMPLE_TRACKS);
    expect(resolveInitialJournalState('', grouped)).toEqual({
      volumeIdx: 0,
      sideB: false,
      trackIdx: 0,
      mode: 'spin',
    });
    expect(resolveInitialJournalState('?view=journal&vol=vol-01&side=B&mode=crate', grouped)).toEqual(
      {
        volumeIdx: 0,
        sideB: true,
        trackIdx: 0,
        mode: 'crate',
      },
    );
    expect(resolveInitialJournalState('?vol=vol-02&side=A', grouped)).toEqual({
      volumeIdx: 1,
      sideB: false,
      trackIdx: 0,
      mode: 'spin',
    });
  });

  it('builds canonical return URLs from article pages back to the exact volume and side', () => {
    expect(buildJournalReturnUrl(SAMPLE_TRACKS[2])).toBe('/?view=journal&vol=vol-01&side=B');
    expect(buildJournalReturnUrl(SAMPLE_TRACKS[3])).toBe('/?view=journal&vol=vol-02&side=A');
  });

  it('snaps dragged tonearm angles to the nearest valid groove track index', () => {
    expect(nearestTonearmTrackIndex(2, 3)).toBe(0);
    expect(nearestTonearmTrackIndex(12.5, 3)).toBe(1);
    expect(nearestTonearmTrackIndex(24, 3)).toBe(2);
    expect(nearestTonearmTrackIndex(24, 1)).toBe(0);
  });
});
