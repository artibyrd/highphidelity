export interface PressingDeck {
  currentIndex: () => number;
  nextIndex: () => number;
  order: () => readonly number[];
}

export function createPressingDeck(
  count: number,
  rng: () => number = Math.random,
  search: string = '',
): PressingDeck {
  const deck = Array.from({ length: count }, (_, idx) => idx);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }

  let position = 0;

  try {
    const raw = new URLSearchParams(search).get('pressing');
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= count) {
        const targetIdx = parsed - 1;
        const foundPos = deck.indexOf(targetIdx);
        if (foundPos !== -1) {
          position = foundPos;
        }
      }
    }
  } catch {
    // Ignore malformed query string
  }

  return {
    currentIndex: () => deck[position] ?? 0,
    nextIndex: () => {
      position = (position + 1) % deck.length;
      return deck[position] ?? 0;
    },
    order: () => deck.slice(),
  };
}

export function formatPressingCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}
