export type PressingGenre =
  | 'jazz'
  | 'synth'
  | 'classical'
  | 'punk'
  | 'funk'
  | 'lofi'
  | 'krautrock'
  | 'industrial';

export interface CoverPressing {
  cat: string;
  rpm: string;
  genre: PressingGenre;
  genreLabel: string;
  labelColor: string;
  lines: readonly string[];
  accent: string;
  intro: string;
  artSrc?: string;
}

export const COVER_PRESSINGS: readonly CoverPressing[] = [
  {
    cat: 'HP-001',
    rpm: '33⅓ RPM',
    genre: 'jazz',
    genreLabel: 'BLUE NOTE JAZZ',
    labelColor: '#d99b1e',
    lines: ['All Signal.', 'Zero'],
    accent: 'Static.',
    intro:
      'An indie software studio building clear, verifiable tools for the web—cutting through hype, dark patterns, and bloated defaults.',
  },
  {
    cat: 'HP-002',
    rpm: '45 RPM',
    genre: 'synth',
    genreLabel: 'MINIMAL SYNTH / TECHNO',
    labelColor: '#2563eb',
    lines: ['AI Speed.', 'Human'],
    accent: 'Intention.',
    intro:
      'We use modern AI tooling to spend more time on the craft—designing thoughtful, reliable software that feels good to use every day.',
  },
  {
    cat: 'HP-003',
    rpm: '33⅓ RPM',
    genre: 'classical',
    genreLabel: 'CHAMBER / ECM PRESSING',
    labelColor: '#b5192b',
    lines: ['100% Real', 'People.'],
    accent: '(Okay, 50%.)',
    intro:
      'An independent software studio built openly by Arthur Davis and Phi—combining human taste with AI momentum to make useful, honest software.',
  },
  {
    cat: 'HP-004',
    rpm: '45 RPM',
    genre: 'punk',
    genreLabel: 'INDIE PUNK 7" ZINE',
    labelColor: '#e02b40',
    lines: ['Software', 'Without'],
    accent: 'Strings.',
    intro:
      'Independent, user-first software made to respect your time, privacy, and wallet—open by default and free from manipulative traps.',
  },
  {
    cat: 'HP-005',
    rpm: '33⅓ RPM',
    genre: 'funk',
    genreLabel: '70S FUNK & SOUL GROOVE',
    labelColor: '#ea580c',
    lines: ['Stay Curious.', 'Share'],
    accent: 'the Notes.',
    intro:
      'A studio built in the open—shipping practical tools, sharing what we learn along the way, and writing candidly from both sides of the desk.',
  },
  {
    cat: 'HP-006',
    rpm: '33⅓ RPM',
    genre: 'lofi',
    genreLabel: 'LO-FI / CITY-POP PRESS',
    labelColor: '#0d9488',
    lines: ['Small Stack.', 'Big'],
    accent: 'Fidelity.',
    intro:
      'Lean, durable software crafted by a two-partner studio—focused on clarity, speed, and staying power over complexity for its own sake.',
  },
  {
    cat: 'HP-007',
    rpm: '45 RPM',
    genre: 'krautrock',
    genreLabel: 'MODULAR KRAUTROCK',
    labelColor: '#4361ee',
    lines: ['Stronger', 'at the'],
    accent: 'Seam.',
    intro:
      'Independent software shaped by real-world use—where every hard lesson turns into better habits, stronger tools, and cleaner releases.',
  },
  {
    cat: 'HP-008',
    rpm: '33⅓ RPM',
    genre: 'industrial',
    genreLabel: 'INDUSTRIAL FORGE EDITION',
    labelColor: '#9f1239',
    lines: ['Serious Tools.', 'Playful'],
    accent: 'Heart.',
    intro:
      'Thoughtful engineering with room for personality—crafted web apps, open tools, and creative experiments that remember software can be fun.',
  },
];
