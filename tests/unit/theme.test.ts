import { describe, expect, it } from 'vitest';
import {
  computeNextPolarityToggle,
  formatPolarityToggleMeta,
  resolveInitialPolarity,
} from '../../src/lib/theme';

describe('theme polarity seam', () => {
  it('follows precedence: URL ?mode -> stored override -> system prefersDark -> cream default', () => {
    expect(
      resolveInitialPolarity({ search: '?mode=midnight', stored: 'light', prefersDark: false }),
    ).toBe('midnight');
    expect(
      resolveInitialPolarity({ search: '?mode=cream', stored: 'dark', prefersDark: true }),
    ).toBe('cream');
    expect(
      resolveInitialPolarity({ search: '?mode=invalid', stored: 'dark', prefersDark: false }),
    ).toBe('midnight');
    expect(
      resolveInitialPolarity({ search: '', stored: 'light', prefersDark: true }),
    ).toBe('cream');
    expect(
      resolveInitialPolarity({ search: '', stored: null, prefersDark: true }),
    ).toBe('midnight');
    expect(
      resolveInitialPolarity({ search: '', stored: null, prefersDark: false }),
    ).toBe('cream');
  });

  it('stores override when diverging from OS preference and clears override when returning to OS', () => {
    // OS is light; toggling from cream -> midnight stores 'dark'
    expect(computeNextPolarityToggle('cream', false)).toEqual({
      nextPolarity: 'midnight',
      nextStored: 'dark',
    });

    // OS is light; toggling from midnight -> cream clears storage (follows OS again)
    expect(computeNextPolarityToggle('midnight', false)).toEqual({
      nextPolarity: 'cream',
      nextStored: null,
    });

    // OS is dark; toggling from midnight -> cream stores 'light'
    expect(computeNextPolarityToggle('midnight', true)).toEqual({
      nextPolarity: 'cream',
      nextStored: 'light',
    });

    // OS is dark; toggling from cream -> midnight clears storage
    expect(computeNextPolarityToggle('cream', true)).toEqual({
      nextPolarity: 'midnight',
      nextStored: null,
    });
  });

  it('formats synchronized button metadata for Cover and Spine toggles', () => {
    expect(formatPolarityToggleMeta('cream')).toEqual({
      ariaPressed: 'false',
      icon: '☾',
      label: 'Dark',
      ariaLabel: 'Switch to Midnight Dark theme',
      colorScheme: 'light',
    });
    expect(formatPolarityToggleMeta('midnight')).toEqual({
      ariaPressed: 'true',
      icon: '☀',
      label: 'Light',
      ariaLabel: 'Switch to Jazz Cream light theme',
      colorScheme: 'dark',
    });
  });
});
