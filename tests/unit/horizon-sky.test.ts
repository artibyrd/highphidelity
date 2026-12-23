import { describe, expect, it } from 'vitest';
import {
  computeHorizonSkyForMinutes,
  computeNextSkyMode,
  formatClockMinutes,
  formatSkyTransportMeta,
  parseSkyMinuteFromSearch,
} from '../../src/lib/horizon-sky';

describe('horizon-sky (low-horizon day/night cycle)', () => {
  it('keeps both sun and moon anchored low along the horizon across the full 24h cycle', () => {
    for (const polarity of ['cream', 'midnight'] as const) {
      for (let minute = 0; minute < 1440; minute += 60) {
        const sky = computeHorizonSkyForMinutes(polarity, minute);
        expect(sky.skyTop).toMatch(/^#[0-9A-F]{6}$/);
        expect(sky.skyMid).toMatch(/^#[0-9A-F]{6}$/);
        expect(sky.skyBot).toMatch(/^#[0-9A-F]{6}$/);
        expect(sky.celestialLayers).toContain('radial-gradient');
        if (sky.sun.visibility > 0) {
          expect(sky.sun.y).toBeGreaterThanOrEqual(83);
          expect(sky.sun.y).toBeLessThanOrEqual(112);
        }
        if (sky.moon.visibility > 0) {
          expect(sky.moon.y).toBeGreaterThanOrEqual(83);
          expect(sky.moon.y).toBeLessThanOrEqual(112);
        }
      }
    }
  });

  it('produces an opposition handoff where both sun and moon glow near dawn and dusk', () => {
    const dawn = computeHorizonSkyForMinutes('cream', 375); // 06:15
    expect(dawn.isDay).toBe(true);
    expect(dawn.sun.visibility).toBe(1);
    expect(dawn.moon.visibility).toBeGreaterThan(0.4);
    expect(dawn.twilightFactor).toBeGreaterThan(0.7);

    const dusk = computeHorizonSkyForMinutes('midnight', 1095); // 18:15
    expect(dusk.isDay).toBe(false);
    expect(dusk.moon.visibility).toBe(1);
    expect(dusk.sun.visibility).toBeGreaterThan(0.4);
    expect(dusk.twilightFactor).toBeGreaterThan(0.7);
  });

  it('cycles transport state from live Play -> Fast-Forward -> 4x -> live Play', () => {
    expect(computeNextSkyMode('live')).toBe('play');
    expect(computeNextSkyMode('play')).toBe('fast');
    expect(computeNextSkyMode('fast')).toBe('live');

    const liveMeta = formatSkyTransportMeta('live', 900);
    expect(liveMeta.icon).toBe('▸');
    expect(liveMeta.label).toBe('Play');
    expect(liveMeta.ariaPressed).toBe('false');

    const playMeta = formatSkyTransportMeta('play', 900);
    expect(playMeta.icon).toBe('▸▸');
    expect(playMeta.label).toBe('Fast');
    expect(playMeta.ariaPressed).toBe('true');

    const fastMeta = formatSkyTransportMeta('fast', 900);
    expect(fastMeta.icon).toBe('▸▸');
    expect(fastMeta.label).toBe('4×');
    expect(fastMeta.ariaPressed).toBe('true');
  });

  it('parses ?sky=HH:MM and ?skyMin=N overrides and formats wrapped minutes cleanly', () => {
    expect(parseSkyMinuteFromSearch('?sky=06:30')).toBe(390);
    expect(parseSkyMinuteFromSearch('?sky=18:45')).toBe(1125);
    expect(parseSkyMinuteFromSearch('?skyMin=720')).toBe(720);
    expect(parseSkyMinuteFromSearch('?sky=99:99')).toBeNull();
    expect(parseSkyMinuteFromSearch('')).toBeNull();
    expect(formatClockMinutes(390)).toBe('06:30');
    expect(formatClockMinutes(-60)).toBe('23:00');
  });
});
