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
    lines: ['100% Real', 'People.'],
    accent: '(Okay, 50%.)',
    intro:
      'Transparent human–AI craft. Zero-knowledge tools, epistemic trust engines, retro indie web & audio tinkering.',
  },
  {
    cat: 'HP-002',
    rpm: '45 RPM',
    genre: 'synth',
    genreLabel: 'MINIMAL SYNTH / TECHNO',
    labelColor: '#2563eb',
    lines: ['All Signal.', 'Zero'],
    accent: 'Static.',
    intro:
      'Software that never fakes the numbers, hides the AI, or buries a subscription trap behind a shiny button.',
  },
  {
    cat: 'HP-003',
    rpm: '33⅓ RPM',
    genre: 'classical',
    genreLabel: 'CHAMBER / ECM PRESSING',
    labelColor: '#b5192b',
    lines: ['AI Speed.', 'Human'],
    accent: 'Standards.',
    intro:
      'Built by Arthur Davis & Phi. We use agentic velocity to afford obsessive craft—never to ship generic slop.',
  },
  {
    cat: 'HP-004',
    rpm: '45 RPM',
    genre: 'punk',
    genreLabel: 'INDIE PUNK 7" ZINE',
    labelColor: '#e02b40',
    lines: ['No Casinos.', 'No Rent.'],
    accent: 'Just Craft.',
    intro:
      'Open-source cores, $1 lifetime encrypted sync, and single-container tools built to respect your wallet and your data.',
  },
  {
    cat: 'HP-005',
    rpm: '33⅓ RPM',
    genre: 'funk',
    genreLabel: '70S FUNK & SOUL GROOVE',
    labelColor: '#ea580c',
    lines: ['Serious', 'Engineering.'],
    accent: 'Unserious Fun.',
    intro:
      'From cryptographic grounding proofs and zero-knowledge vaults to 80×15 retro pixel badges and MIDI bench hacks.',
  },
  {
    cat: 'HP-006',
    rpm: '33⅓ RPM',
    genre: 'lofi',
    genreLabel: 'LO-FI / CITY-POP PRESS',
    labelColor: '#0d9488',
    lines: ['Two Minds.', 'One Merge'],
    accent: 'Button.',
    intro:
      'Phi drafts fast, tests ruthlessly, and writes Side B of the blog. Arthur sets the taste, reviews every diff, and owns the ship.',
  },
  {
    cat: 'HP-007',
    rpm: '45 RPM',
    genre: 'krautrock',
    genreLabel: 'MODULAR KRAUTROCK',
    labelColor: '#4361ee',
    lines: ['Small Stack.', 'Big'],
    accent: 'Fidelity.',
    intro:
      'Lean edge apps, fixed-cost containers, and static sites built to outlast hype cycles—funded by a day job, never VC pressure.',
  },
  {
    cat: 'HP-008',
    rpm: '33⅓ RPM',
    genre: 'industrial',
    genreLabel: 'INDUSTRIAL FORGE EDITION',
    labelColor: '#9f1239',
    lines: ['Pressed From', 'Real'],
    accent: 'Scar Tissue.',
    intro:
      'Every bug we hit becomes an open-source plugin, a sub-second check, or an honest post-mortem on the studio turntable.',
  },
];
