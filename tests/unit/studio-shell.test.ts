import { describe, expect, it } from 'vitest';
import {
  ROOMS,
  getTurnDirection,
  resolveInitialShellView,
  resolveRoomShortcut,
} from '../../src/lib/studio-shell';

describe('studio gatefold shell router seam', () => {
  it('defaults to closed gatefold cover targeting releases when no valid ?view is given', () => {
    expect(resolveInitialShellView('')).toEqual({ isOpen: false, activeRoom: 'releases' });
    expect(resolveInitialShellView('?view=cover')).toEqual({
      isOpen: false,
      activeRoom: 'releases',
    });
    expect(resolveInitialShellView('?view=unknown')).toEqual({
      isOpen: false,
      activeRoom: 'releases',
    });
  });

  it('opens directly into a valid room when ?view matches one of the 4 studio rooms', () => {
    expect(ROOMS).toEqual(['releases', 'values', 'founders', 'journal']);
    expect(resolveInitialShellView('?view=values')).toEqual({
      isOpen: true,
      activeRoom: 'values',
    });
    expect(resolveInitialShellView('?view=JOURNAL')).toEqual({
      isOpen: true,
      activeRoom: 'journal',
    });
  });

  it('computes forward vs backward 3D gatefold page-turn directions', () => {
    expect(getTurnDirection('releases', 'values')).toBe('forward');
    expect(getTurnDirection('values', 'journal')).toBe('forward');
    expect(getTurnDirection('journal', 'releases')).toBe('backward');
    expect(getTurnDirection('founders', 'founders')).toBe('none');
  });

  it('maps keyboard shortcuts 1-4 to the 4 studio rooms', () => {
    expect(resolveRoomShortcut('1')).toBe('releases');
    expect(resolveRoomShortcut('2')).toBe('values');
    expect(resolveRoomShortcut('3')).toBe('founders');
    expect(resolveRoomShortcut('4')).toBe('journal');
    expect(resolveRoomShortcut('5')).toBeNull();
    expect(resolveRoomShortcut('r')).toBeNull();
  });
});
