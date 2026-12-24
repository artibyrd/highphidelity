import { describe, expect, it } from 'vitest';
import { COVER_PRESSINGS } from '../../src/data/pressings';
import { createPressingDeck, formatPressingCounter } from '../../src/lib/pressings';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('8-pressing deck seam', () => {
  it('defines 8 distinct musical genres with HP-001 through HP-008 catalog numbers', () => {
    expect(COVER_PRESSINGS).toHaveLength(8);
    const genres = new Set(COVER_PRESSINGS.map((p) => p.genre));
    expect(genres.size).toBe(8);
    expect(COVER_PRESSINGS.map((p) => p.cat)).toEqual([
      'HP-001',
      'HP-002',
      'HP-003',
      'HP-004',
      'HP-005',
      'HP-006',
      'HP-007',
      'HP-008',
    ]);
  });

  it('starts from injected RNG and advances sequentially through all 8 pressings before wrapping', () => {
    const deck = createPressingDeck(COVER_PRESSINGS.length, makeSeededRng(42));
    const start = deck.currentIndex();
    const seen: number[] = [start];
    for (let i = 1; i < COVER_PRESSINGS.length; i++) {
      const next = deck.nextIndex();
      expect(next).toBe((start + i) % COVER_PRESSINGS.length);
      seen.push(next);
    }
    expect(new Set(seen).size).toBe(8);
    // Wraps cleanly back to start of deck on the 9th draw
    expect(deck.nextIndex()).toBe(seen[0]);
  });

  it('honors valid ?pressing=1..8 deep links sequentially and ignores out-of-range values', () => {
    const deck = createPressingDeck(COVER_PRESSINGS.length, makeSeededRng(7), '?pressing=5');
    expect(deck.currentIndex()).toBe(4);
    const nextSeven = Array.from({ length: 7 }, () => deck.nextIndex());
    expect(nextSeven).toEqual([5, 6, 7, 0, 1, 2, 3]);

    const invalidDeck = createPressingDeck(COVER_PRESSINGS.length, makeSeededRng(7), '?pressing=99');
    expect(invalidDeck.currentIndex()).toBeGreaterThanOrEqual(0);
    expect(invalidDeck.currentIndex()).toBeLessThan(8);
  });

  it('formats zero-padded pressing counters', () => {
    expect(formatPressingCounter(0, 8)).toBe('01 / 08');
    expect(formatPressingCounter(7, 8)).toBe('08 / 08');
  });
});
