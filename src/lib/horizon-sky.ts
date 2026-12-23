import type { Polarity } from './theme';

type Rgb = readonly [number, number, number];

export type SkyPlaybackMode = 'live' | 'play' | 'fast';

export interface HorizonCelestialPosition {
  /** Horizontal viewport percentage (0-100). */
  x: number;
  /** Vertical viewport percentage (low horizon band: ~84-106). */
  y: number;
  /** Layer visibility weight (0-1). */
  visibility: number;
}

export interface HorizonSkyTokens {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  celestialLayers: string;
  twilightFactor: number;
  isDay: boolean;
  sun: HorizonCelestialPosition;
  moon: HorizonCelestialPosition;
}

export interface SkyTransportMeta {
  icon: string;
  label: string;
  ariaLabel: string;
  ariaPressed: 'true' | 'false';
  title: string;
  mode: SkyPlaybackMode;
}

/** Simulated minutes per real second during Play (1x = ~30s full 24h cycle). */
export const SKY_SPEED_PLAY_MIN_PER_SEC = 48;

/** Simulated minutes per real second during Fast-Forward (4x = ~7.5s full 24h cycle). */
export const SKY_SPEED_FAST_MIN_PER_SEC = 192;

// High Phidelity Jazz Cream polarity base sky stops (RGB)
const CREAM_DAY: readonly [Rgb, Rgb, Rgb] = [
  [248, 244, 235], // #F8F4EB (locked Jazz Cream top)
  [247, 242, 232], // #F7F2E8
  [242, 233, 217], // #F2E9D9 (warm sunlit horizon)
];

const CREAM_TWILIGHT: readonly [Rgb, Rgb, Rgb] = [
  [245, 239, 242], // #F5EFF2
  [241, 229, 231], // #F1E5E7
  [238, 212, 200], // #EED4C8 (rose-apricot horizon bridge)
];

const CREAM_NIGHT: readonly [Rgb, Rgb, Rgb] = [
  [244, 242, 247], // #F4F2F7
  [237, 234, 244], // #EDEAF4
  [222, 218, 238], // #DEDAEF (cool lavender-indigo horizon)
];

// High Phidelity Midnight Obsidian polarity base sky stops (RGB)
const MIDNIGHT_NIGHT: readonly [Rgb, Rgb, Rgb] = [
  [9, 10, 16], // #090A10 (locked Midnight Obsidian top)
  [10, 12, 22], // #0A0C16
  [18, 22, 44], // #12162C (deep lunar horizon)
];

const MIDNIGHT_TWILIGHT: readonly [Rgb, Rgb, Rgb] = [
  [12, 10, 22], // #0C0A16
  [22, 16, 38], // #161026
  [44, 22, 36], // #2C1624 (deep plum-tangerine horizon)
];

const MIDNIGHT_DAY: readonly [Rgb, Rgb, Rgb] = [
  [10, 12, 20], // #0A0C14
  [15, 19, 34], // #0F1322
  [30, 25, 36], // #1E1924 (warm dusk-amber horizon under dark studio)
];

// Borrowed S1 Twilight Bridge solar ramp (Dawn rose-apricot -> Noon golden-amber -> Sunset tangerine)
const DAWN_PRIMARY: Rgb = [255, 114, 78];
const DAWN_SECONDARY: Rgb = [244, 114, 182];
const NOON_PRIMARY: Rgb = [255, 164, 58];
const NOON_SECONDARY: Rgb = [251, 194, 68];
const SUNSET_PRIMARY: Rgb = [249, 102, 28];
const SUNSET_SECONDARY: Rgb = [234, 88, 12];

// Borrowed BD-3 Moon palette (Indigo-Violet -> Periwinkle zenith)
const MOON_HORIZON_PRIMARY: Rgb = [112, 74, 232];
const MOON_ZENITH_PRIMARY: Rgb = [156, 174, 255];
const MOON_HORIZON_SECONDARY: Rgb = [67, 56, 202];
const MOON_ZENITH_SECONDARY: Rgb = [124, 58, 237];

const TWILIGHT_BASE_WINDOW_MIN = 150;
const OPPOSITION_OVERLAP_MIN = 95;

// Low-horizon geometry: stays anchored along the lower horizon band (83%..104%)
const HORIZON_BASELINE_Y = 103;
const HORIZON_ARC_HEIGHT = 19;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerpRgb(from: Rgb, to: Rgb, t: number): Rgb {
  const k = clamp01(t);
  return [
    Math.round(from[0] + (to[0] - from[0]) * k),
    Math.round(from[1] + (to[1] - from[1]) * k),
    Math.round(from[2] + (to[2] - from[2]) * k),
  ];
}

function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function rgba(rgb: Rgb, alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

/**
 * Pure deterministic low-horizon day/night calculator adapted from Trycycle's
 * S1 Twilight Bridge engine. Sweeps the Sun & Moon across the bottom horizon
 * (y = 84%..103%) with smooth opposition handoffs at dawn and dusk.
 */
export function computeHorizonSkyForMinutes(
  polarity: Polarity,
  minuteOfDay: number,
  sunriseMinute = 360,
  sunsetMinute = 1080,
): HorizonSkyTokens {
  const min = ((minuteOfDay % 1440) + 1440) % 1440;
  const safeSunrise = Math.max(30, Math.min(700, sunriseMinute));
  const safeSunset = Math.max(safeSunrise + 60, Math.min(1410, sunsetMinute));
  const dayLen = safeSunset - safeSunrise;
  const nightLen = 1440 - dayLen;
  const isDay = min >= safeSunrise && min < safeSunset;

  let sunX = 50;
  let sunY = 112;
  let sunVis = 0;
  let sunDp = 0.5;

  let moonX = 50;
  let moonY = 112;
  let moonVis = 0;
  let moonNp = 0.5;

  let twilightFactor = 0;
  let dayBlend = 0;

  if (isDay) {
    sunDp = (min - safeSunrise) / dayLen;
    const elev = Math.sin(sunDp * Math.PI);
    sunX = 6 + sunDp * 88;
    sunY = HORIZON_BASELINE_Y - elev * HORIZON_ARC_HEIGHT;
    sunVis = 1;
    dayBlend = 0.5 + 0.5 * elev;

    const sinceSunrise = min - safeSunrise;
    const untilSunset = safeSunset - min;
    const distFromEdge = Math.min(sinceSunrise, untilSunset);
    twilightFactor = Math.pow(Math.max(0, 1 - distFromEdge / TWILIGHT_BASE_WINDOW_MIN), 1.35);

    if (sinceSunrise < OPPOSITION_OVERLAP_MIN) {
      const ratio = sinceSunrise / OPPOSITION_OVERLAP_MIN;
      moonVis = (1 - ratio) * 0.78;
      moonX = 94;
      moonY = HORIZON_BASELINE_Y - 1 + ratio * 7;
      moonNp = 0.96;
    } else if (untilSunset < OPPOSITION_OVERLAP_MIN) {
      const ratio = untilSunset / OPPOSITION_OVERLAP_MIN;
      moonVis = (1 - ratio) * 0.78;
      moonX = 6;
      moonY = HORIZON_BASELINE_Y - 1 + ratio * 7;
      moonNp = 0.04;
    }
  } else {
    const elapsedNight = min >= safeSunset ? min - safeSunset : min + (1440 - safeSunset);
    moonNp = elapsedNight / nightLen;
    const mElev = Math.sin(moonNp * Math.PI);
    moonX = 6 + moonNp * 88;
    moonY = HORIZON_BASELINE_Y - mElev * HORIZON_ARC_HEIGHT;
    moonVis = 1;
    dayBlend = 0.5 * (1 - mElev);

    const untilSunrise = nightLen - elapsedNight;
    const distFromEdge = Math.min(elapsedNight, untilSunrise);
    twilightFactor = Math.pow(Math.max(0, 1 - distFromEdge / TWILIGHT_BASE_WINDOW_MIN), 1.35);

    if (elapsedNight < OPPOSITION_OVERLAP_MIN) {
      const ratio = elapsedNight / OPPOSITION_OVERLAP_MIN;
      sunVis = (1 - ratio) * 0.85;
      sunX = 94;
      sunY = HORIZON_BASELINE_Y - 1 + ratio * 7;
      sunDp = 1;
    } else if (untilSunrise < OPPOSITION_OVERLAP_MIN) {
      const ratio = untilSunrise / OPPOSITION_OVERLAP_MIN;
      sunVis = (1 - ratio) * 0.85;
      sunX = 6;
      sunY = HORIZON_BASELINE_Y - 1 + ratio * 7;
      sunDp = 0;
    }
  }

  const dayStops = polarity === 'cream' ? CREAM_DAY : MIDNIGHT_DAY;
  const nightStops = polarity === 'cream' ? CREAM_NIGHT : MIDNIGHT_NIGHT;
  const twilightStops = polarity === 'cream' ? CREAM_TWILIGHT : MIDNIGHT_TWILIGHT;

  const baseTop = lerpRgb(lerpRgb(nightStops[0], dayStops[0], dayBlend), twilightStops[0], twilightFactor);
  const baseMid = lerpRgb(lerpRgb(nightStops[1], dayStops[1], dayBlend), twilightStops[1], twilightFactor);
  const baseBot = lerpRgb(lerpRgb(nightStops[2], dayStops[2], dayBlend), twilightStops[2], twilightFactor);

  const sx = Number(sunX.toFixed(1));
  const sy = Number(sunY.toFixed(1));
  const mx = Number(moonX.toFixed(1));
  const my = Number(moonY.toFixed(1));

  const sunPrimary =
    sunDp < 0.5
      ? lerpRgb(DAWN_PRIMARY, NOON_PRIMARY, sunDp * 2)
      : lerpRgb(NOON_PRIMARY, SUNSET_PRIMARY, (sunDp - 0.5) * 2);
  const sunSecondary =
    sunDp < 0.5
      ? lerpRgb(DAWN_SECONDARY, NOON_SECONDARY, sunDp * 2)
      : lerpRgb(NOON_SECONDARY, SUNSET_SECONDARY, (sunDp - 0.5) * 2);

  const moonPeak = Math.sin(moonNp * Math.PI);
  const moonPrimary = lerpRgb(MOON_HORIZON_PRIMARY, MOON_ZENITH_PRIMARY, moonPeak * 0.48);
  const moonSecondary = lerpRgb(MOON_HORIZON_SECONDARY, MOON_ZENITH_SECONDARY, moonPeak * 0.65);

  const layers: string[] = [];
  if (sunVis > 0.01) {
    const a1 = (polarity === 'cream' ? 0.44 : 0.36) * sunVis;
    const a2 = (polarity === 'cream' ? 0.28 : 0.24) * sunVis;
    layers.push(
      `radial-gradient(ellipse 46% 28% at ${sx}% ${sy}%, ${rgba(sunPrimary, a1)}, transparent 68%)`,
    );
    layers.push(
      `radial-gradient(ellipse 96% 42% at ${sx}% ${Math.min(108, sy + 6)}%, ${rgba(sunSecondary, a2)}, transparent 74%)`,
    );
  }
  if (moonVis > 0.01) {
    const a1 = (polarity === 'midnight' ? 0.42 : 0.32) * moonVis;
    const a2 = (polarity === 'midnight' ? 0.28 : 0.2) * moonVis;
    layers.push(
      `radial-gradient(ellipse 46% 28% at ${mx}% ${my}%, ${rgba(moonPrimary, a1)}, transparent 66%)`,
    );
    layers.push(
      `radial-gradient(ellipse 96% 42% at ${mx}% ${Math.min(108, my + 6)}%, ${rgba(moonSecondary, a2)}, transparent 74%)`,
    );
  }

  return {
    skyTop: rgbToHex(baseTop),
    skyMid: rgbToHex(baseMid),
    skyBot: rgbToHex(baseBot),
    celestialLayers: layers.join(', '),
    twilightFactor,
    isDay,
    sun: { x: sx, y: sy, visibility: sunVis },
    moon: { x: mx, y: my, visibility: moonVis },
  };
}

export function getCurrentLocalMinuteOfDay(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
}

export function formatClockMinutes(minuteOfDay: number): string {
  const total = Math.floor(((minuteOfDay % 1440) + 1440) % 1440);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function parseSkyMinuteFromSearch(search: string): number | null {
  try {
    const params = new URLSearchParams(search);
    const sky = params.get('sky');
    if (sky) {
      const match = /^(\d{1,2}):(\d{2})$/.exec(sky.trim());
      if (match) {
        const hh = Number(match[1]);
        const mm = Number(match[2]);
        if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
          return hh * 60 + mm;
        }
      }
    }
    const skyMin = params.get('skyMin');
    if (skyMin !== null && skyMin.trim() !== '') {
      const parsed = Number(skyMin);
      if (Number.isFinite(parsed)) {
        return ((parsed % 1440) + 1440) % 1440;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function computeNextSkyMode(current: SkyPlaybackMode): SkyPlaybackMode {
  if (current === 'live') return 'play';
  if (current === 'play') return 'fast';
  return 'live';
}

export function formatSkyTransportMeta(
  mode: SkyPlaybackMode,
  minuteOfDay: number,
): SkyTransportMeta {
  const clock = formatClockMinutes(minuteOfDay);
  if (mode === 'play') {
    return {
      icon: '▸▸',
      label: 'Fast',
      ariaLabel: `Fast-forward horizon cycle (playing at ${clock})`,
      ariaPressed: 'true',
      title: `Playing horizon cycle (${clock}) — click to fast-forward`,
      mode,
    };
  }
  if (mode === 'fast') {
    return {
      icon: '▸▸',
      label: '4×',
      ariaLabel: `Return horizon cycle to live local time (fast-forwarding at ${clock})`,
      ariaPressed: 'true',
      title: `Fast-forwarding horizon cycle (${clock}) — click to return to live time`,
      mode,
    };
  }
  return {
    icon: '▸',
    label: 'Play',
    ariaLabel: `Play day-night horizon cycle (live local time ${clock})`,
    ariaPressed: 'false',
    title: `Live horizon sky (${clock}) — click to animate, click again to fast-forward`,
    mode,
  };
}
