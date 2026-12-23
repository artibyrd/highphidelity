export interface JournalVolumeMeta {
  id: string;
  short: string;
  cat: string;
  era: string;
  title: string;
  subtitle: string;
  accentA: string;
  accentB: string;
  coverSrc?: string;
}

export const JOURNAL_VOLUMES: readonly JournalVolumeMeta[] = [
  {
    id: 'vol-01',
    short: 'Vol. 01',
    cat: 'HP-LP-01',
    era: 'WINTER 2026',
    title: 'Studio Launch Pressing',
    subtitle: 'Human + AI Co-Craft & Anti-Predatory Software',
    accentA: '#1d4ed8',
    accentB: '#ff295b',
  },
  {
    id: 'vol-02',
    short: 'Vol. 02',
    cat: 'HP-LP-02',
    era: 'SUMMER 2026',
    title: 'Hardware & Audio Lab',
    subtitle: 'Soldering Bench Hacks, MIDI Routing & Precision Instruments',
    accentA: '#0284c7',
    accentB: '#ea580c',
  },
  {
    id: 'vol-03',
    short: 'Vol. 03',
    cat: 'HP-LP-03',
    era: 'SPRING 2026',
    title: 'Scar Tissue & Plugins',
    subtitle: 'Kintsugi Architecture & Antigravity Workflows',
    accentA: '#7c3aed',
    accentB: '#0d9488',
  },
];
