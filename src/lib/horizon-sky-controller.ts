import {
  SKY_SPEED_FAST_MIN_PER_SEC,
  SKY_SPEED_PLAY_MIN_PER_SEC,
  computeHorizonSkyForMinutes,
  computeNextSkyMode,
  formatSkyTransportMeta,
  getCurrentLocalMinuteOfDay,
  parseSkyMinuteFromSearch,
  type SkyPlaybackMode,
} from './horizon-sky';
import type { Polarity } from './theme';

export interface SkyButtonBinding {
  button: HTMLElement | null;
  icon: HTMLElement | null;
  label: HTMLElement | null;
}

export interface HorizonSkyController {
  setPolarity: (polarity: Polarity) => void;
  cycleMode: () => SkyPlaybackMode;
  getMode: () => SkyPlaybackMode;
  getMinuteOfDay: () => number;
}

export function initHorizonSky(
  initialPolarity: Polarity,
  bindings: readonly SkyButtonBinding[],
): HorizonSkyController {
  let polarity: Polarity = initialPolarity;
  let mode: SkyPlaybackMode = 'live';

  const pinnedMinute = parseSkyMinuteFromSearch(window.location.search);
  let minuteOfDay = pinnedMinute ?? getCurrentLocalMinuteOfDay();

  let rafId: number | null = null;
  let lastTs: number | null = null;
  let liveTimer: ReturnType<typeof setInterval> | null = null;

  function applySkyTokens(): void {
    const tokens = computeHorizonSkyForMinutes(polarity, minuteOfDay);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--sky-top', tokens.skyTop);
    rootStyle.setProperty('--sky-mid', tokens.skyMid);
    rootStyle.setProperty('--sky-bot', tokens.skyBot);
    rootStyle.setProperty('--celestial-layers', tokens.celestialLayers);
  }

  function syncButtons(): void {
    const meta = formatSkyTransportMeta(mode, minuteOfDay);
    document.documentElement.dataset.skyMode = mode;
    for (const b of bindings) {
      if (b.button) {
        b.button.dataset.skyMode = meta.mode;
        b.button.setAttribute('aria-pressed', meta.ariaPressed);
        b.button.setAttribute('aria-label', meta.ariaLabel);
        b.button.setAttribute('title', meta.title);
      }
      if (b.icon) b.icon.textContent = meta.icon;
      if (b.label) b.label.textContent = meta.label;
    }
  }

  function stopAnimationLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTs = null;
  }

  function stepAnimation(ts: number): void {
    if (mode === 'live') {
      stopAnimationLoop();
      return;
    }
    if (lastTs !== null) {
      const dtSec = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
      const speed = mode === 'fast' ? SKY_SPEED_FAST_MIN_PER_SEC : SKY_SPEED_PLAY_MIN_PER_SEC;
      minuteOfDay = (minuteOfDay + dtSec * speed) % 1440;
      applySkyTokens();
    }
    lastTs = ts;
    rafId = window.requestAnimationFrame(stepAnimation);
  }

  function startLiveClock(): void {
    if (liveTimer !== null) return;
    liveTimer = setInterval(() => {
      if (mode !== 'live' || pinnedMinute !== null) return;
      minuteOfDay = getCurrentLocalMinuteOfDay();
      applySkyTokens();
      syncButtons();
    }, 30_000);
  }

  function cycleMode(): SkyPlaybackMode {
    mode = computeNextSkyMode(mode);
    if (mode === 'live') {
      stopAnimationLoop();
      minuteOfDay = pinnedMinute ?? getCurrentLocalMinuteOfDay();
      applySkyTokens();
      syncButtons();
    } else {
      syncButtons();
      if (rafId === null) {
        lastTs = null;
        rafId = window.requestAnimationFrame(stepAnimation);
      }
    }
    return mode;
  }

  for (const b of bindings) {
    b.button?.addEventListener('click', () => {
      cycleMode();
    });
  }

  applySkyTokens();
  syncButtons();
  startLiveClock();

  return {
    setPolarity(next: Polarity): void {
      polarity = next;
      applySkyTokens();
    },
    cycleMode,
    getMode: () => mode,
    getMinuteOfDay: () => minuteOfDay,
  };
}
