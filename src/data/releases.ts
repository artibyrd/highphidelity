export type ReleaseCategory =
  | 'Product'
  | 'Trust Engine'
  | 'Agent Tooling'
  | 'Audio & Bot'
  | 'Indie Web'
  | 'Meta Studio';

export type ReleaseSleeveStyle =
  | 'default'
  | 'ecm'
  | 'krautrock'
  | 'vangelis'
  | 'doom'
  | 'chiptune'
  | 'droste';

export interface StudioRelease {
  id: 'trycycle' | 'credence' | 'agy' | 'powercord' | 'badges' | 'highphidelity';
  num: string;
  cat: ReleaseCategory;
  status: string;
  name: string;
  short: string;
  acc: string;
  acc2: string;
  desc: string;
  liveUrl: string;
  liveLabel: string;
  repoUrl: string;
  repoLabel: string;
  coverSrc?: string;
  sleeveStyle?: ReleaseSleeveStyle;
  sleeveSub?: string;
}

export const RELEASE_CATEGORIES: readonly ('all' | ReleaseCategory)[] = [
  'all',
  'Product',
  'Trust Engine',
  'Agent Tooling',
  'Audio & Bot',
  'Indie Web',
  'Meta Studio',
];

export const RELEASES: readonly StudioRelease[] = [
  {
    id: 'trycycle',
    num: '01',
    cat: 'Product',
    status: 'LIVE · MIT OPEN CORE',
    name: 'Trycycle',
    short: 'Trycycle',
    acc: '#38bdf8',
    acc2: '#818cf8',
    desc: 'Zero-knowledge AES-256-GCM daily rhythm tracker built around a 24-hour concentric donut clock and 5-stat cognitive-fatigue engine. Open-source core with a $1 lifetime encrypted sync unlock.',
    liveUrl: 'https://trycycle.today',
    liveLabel: 'Visit trycycle.today ↗',
    repoUrl: 'https://github.com/artibyrd/trycycle',
    repoLabel: 'GitHub Source',
    sleeveStyle: 'ecm',
    sleeveSub: 'DAILY RHYTHM · ZK',
  },
  {
    id: 'credence',
    num: '02',
    cat: 'Trust Engine',
    status: 'LIVE · OPEN SOURCE',
    name: 'Credence',
    short: 'Credence',
    acc: '#10b981',
    acc2: '#00d4f5',
    desc: 'Epistemic verification & P2P trust engine enforcing G=1.00 verbatim grounding, Ed25519 cryptographic receipts, and a FastMCP 2.0 server with zero-npm static docs.',
    liveUrl: 'https://credence.run',
    liveLabel: 'Visit credence.run ↗',
    repoUrl: 'https://github.com/artibyrd/credence',
    repoLabel: 'GitHub Source',
    sleeveStyle: 'krautrock',
    sleeveSub: 'G=1.00 // P2P TRUST',
  },
  {
    id: 'agy',
    num: '03',
    cat: 'Agent Tooling',
    status: '21 MODULAR PLUGINS',
    name: 'Antigravity Customizations',
    short: 'AGY Plugins',
    acc: '#a855f7',
    acc2: '#00d4f5',
    desc: 'À la carte plugin suite (19 skills + 2 hooks) codifying real engineering scar tissue—vertical-slice TDD, three-axis code reviews, and zero-mock reality checks.',
    liveUrl: 'https://github.com/artibyrd/antigravity-customizations',
    liveLabel: 'Browse 21 Plugins ↗',
    repoUrl: 'https://github.com/artibyrd/antigravity-customizations',
    repoLabel: 'GitHub Repo',
    sleeveStyle: 'vangelis',
    sleeveSub: '21 MODULAR PLUGINS',
  },
  {
    id: 'powercord',
    num: '04',
    cat: 'Audio & Bot',
    status: 'SINGLE CONTAINER',
    name: 'Powercord',
    short: 'Powercord',
    acc: '#f59e0b',
    acc2: '#ff295b',
    desc: '100% Python Discord bot + FastAPI + FastHTML framework running in one lean Docker container on a fixed-cost VM, powering community MIDI Library and Lutebot APIs.',
    liveUrl: 'https://github.com/artibyrd/powercord',
    liveLabel: 'Explore Powercord ↗',
    repoUrl: 'https://github.com/artibyrd/powercord',
    repoLabel: 'GitHub Repo',
    sleeveStyle: 'doom',
    sleeveSub: 'LUTEBOT · MIDI · PYTHON',
  },
  {
    id: 'badges',
    num: '05',
    cat: 'Indie Web',
    status: 'CLOUDFLARE PAGES + D1',
    name: 'Web Badges World',
    short: 'Web Badges',
    acc: '#ff295b',
    acc2: '#fbbf24',
    desc: 'Modernized archival home for classic 80×15 retro pixel buttons running on Cloudflare Pages and D1—preserving the bright, handmade spirit of the early indie web.',
    liveUrl: 'https://github.com/artibyrd/web-badges-world',
    liveLabel: 'Explore Archive ↗',
    repoUrl: 'https://github.com/artibyrd/web-badges-world',
    repoLabel: 'GitHub Repo',
    sleeveStyle: 'chiptune',
    sleeveSub: '80×15 INDIE WEB ARCHIVE',
  },
  {
    id: 'highphidelity',
    num: '06',
    cat: 'Meta Studio',
    status: 'YOU ARE HERE',
    name: 'highphidelity.com',
    short: 'This Site',
    acc: '#00d4f5',
    acc2: '#ff295b',
    desc: 'Showcasing the showcase because engineers love recursive humor. Built openly by Arthur Davis & Phi as a tactile Hi-Fi static studio hub with zero trackers and zero ads.',
    liveUrl: 'https://github.com/artibyrd/highphidelity',
    liveLabel: 'Inspect Studio Repo ↗',
    repoUrl: 'https://github.com/artibyrd/highphidelity',
    repoLabel: 'Public Source',
    sleeveStyle: 'droste',
    sleeveSub: 'YOU ARE HERE · RECURSIVE EDITION',
  },
];
