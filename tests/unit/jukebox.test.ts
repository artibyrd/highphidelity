import { describe, expect, it } from 'vitest';
import { RELEASES, RELEASE_FILTER_TAGS } from '../../src/data/releases';
import {
  computeJukeboxSlots,
  filterReleases,
  stepJukeboxIndex,
} from '../../src/lib/jukebox';

describe('Releases Jukebox (2D-1) seam', () => {
  it('defines the 6 locked Day-1 releases with valid HTTPS URLs', () => {
    expect(RELEASES).toHaveLength(6);
    expect(RELEASES.map((r) => r.id)).toEqual([
      'trycycle',
      'credence',
      'agy',
      'powercord',
      'badges',
      'highphidelity',
    ]);
    for (const rel of RELEASES) {
      expect(rel.liveUrl.startsWith('https://')).toBe(true);
      expect(rel.repoUrl.startsWith('https://')).toBe(true);
    }
    expect(RELEASE_FILTER_TAGS[0]).toBe('all');
  });

  it('wraps circular index stepping cleanly in both directions', () => {
    expect(stepJukeboxIndex(0, -1, 6)).toBe(5);
    expect(stepJukeboxIndex(5, 1, 6)).toBe(0);
    expect(stepJukeboxIndex(2, 2, 6)).toBe(4);
    expect(stepJukeboxIndex(1, -3, 6)).toBe(4);
  });

  it('computes shortest-arc 3D ring offsets with exactly one centered spotlight slot', () => {
    const slots = computeJukeboxSlots(6, 0);
    expect(slots).toHaveLength(6);
    expect(slots.filter((s) => s.isCenter)).toHaveLength(1);
    expect(slots[0]).toMatchObject({
      diff: 0,
      isCenter: true,
      tx: -38,
      tz: 0,
      ry: 0,
      scale: 1,
      zIndex: 10,
      opacity: 1,
      interactive: true,
    });
    // Slot 5 wraps around to diff = -1 (left neighbor of slot 0)
    expect(slots[5].diff).toBe(-1);
    expect(slots[5].interactive).toBe(true);
    // Slot 3 is on the far back of the 6-item ring (abs diff = 3 > 2 -> hidden)
    expect(slots[3].opacity).toBe(0);
    expect(slots[3].interactive).toBe(false);
  });

  it('filters All Releases catalog by shared tag or returns all releases', () => {
    expect(filterReleases(RELEASES, 'all')).toHaveLength(6);
    const python = filterReleases(RELEASES, 'Python');
    expect(python.map((r) => r.id)).toEqual(['credence', 'powercord']);
    expect(filterReleases(RELEASES, 'Nonexistent')).toEqual([]);
  });
});
