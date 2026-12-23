export const ROOMS = ['releases', 'values', 'founders', 'journal'] as const;
export type RoomId = (typeof ROOMS)[number];
export type TurnDirection = 'forward' | 'backward' | 'none';

export interface InitialShellView {
  isOpen: boolean;
  activeRoom: RoomId;
}

export function isRoomId(value: string): value is RoomId {
  return (ROOMS as readonly string[]).includes(value);
}

export function resolveInitialShellView(search: string): InitialShellView {
  try {
    const view = new URLSearchParams(search).get('view')?.toLowerCase();
    if (view && isRoomId(view)) {
      return { isOpen: true, activeRoom: view };
    }
  } catch {
    // Ignore malformed query string
  }
  return { isOpen: false, activeRoom: 'releases' };
}

export function getTurnDirection(prevRoom: RoomId, nextRoom: RoomId): TurnDirection {
  const prevIdx = ROOMS.indexOf(prevRoom);
  const nextIdx = ROOMS.indexOf(nextRoom);
  if (prevIdx === nextIdx) return 'none';
  return nextIdx > prevIdx ? 'forward' : 'backward';
}

export function resolveRoomShortcut(key: string): RoomId | null {
  if (key === '1') return 'releases';
  if (key === '2') return 'values';
  if (key === '3') return 'founders';
  if (key === '4') return 'journal';
  return null;
}
