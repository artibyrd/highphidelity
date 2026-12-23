export type Polarity = 'cream' | 'midnight';
export type StoredScheme = 'light' | 'dark' | null;

export const THEME_STORAGE_KEY = 'hp-color-scheme';

export interface PolarityResolutionInput {
  search: string;
  stored: StoredScheme;
  prefersDark: boolean;
}

export interface PolarityToggleResult {
  nextPolarity: Polarity;
  nextStored: StoredScheme;
}

export interface PolarityToggleMeta {
  ariaPressed: string;
  icon: string;
  label: string;
  ariaLabel: string;
  colorScheme: 'light' | 'dark';
}

export function resolveInitialPolarity(input: PolarityResolutionInput): Polarity {
  try {
    const modeParam = new URLSearchParams(input.search).get('mode')?.toLowerCase();
    if (modeParam === 'midnight') return 'midnight';
    if (modeParam === 'cream') return 'cream';
  } catch {
    // Ignore malformed query strings
  }

  if (input.stored === 'dark') return 'midnight';
  if (input.stored === 'light') return 'cream';
  return input.prefersDark ? 'midnight' : 'cream';
}

export function computeNextPolarityToggle(
  currentRendered: Polarity,
  systemPrefersDark: boolean,
): PolarityToggleResult {
  const nextPolarity: Polarity = currentRendered === 'midnight' ? 'cream' : 'midnight';
  const systemPolarity: Polarity = systemPrefersDark ? 'midnight' : 'cream';
  const nextStored: StoredScheme =
    nextPolarity === systemPolarity ? null : nextPolarity === 'midnight' ? 'dark' : 'light';

  return { nextPolarity, nextStored };
}

export function formatPolarityToggleMeta(polarity: Polarity): PolarityToggleMeta {
  const isMidnight = polarity === 'midnight';
  return {
    ariaPressed: String(isMidnight),
    icon: isMidnight ? '☀' : '☾',
    label: isMidnight ? 'Light' : 'Dark',
    ariaLabel: isMidnight ? 'Switch to Jazz Cream light theme' : 'Switch to Midnight Dark theme',
    colorScheme: isMidnight ? 'dark' : 'light',
  };
}

export function readStoredScheme(): StoredScheme {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function writeStoredScheme(nextStored: StoredScheme): void {
  try {
    if (nextStored === null) {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextStored);
    }
  } catch {
    // Storage may be blocked in private browsing; apply live state anyway
  }
}
