export type ReleaseTag =
  | 'Live'
  | 'Web App'
  | 'AI & Agents'
  | 'Python'
  | 'Framework & Tools'
  | 'Indie Web'
  | 'Open Core'
  | 'Open Source';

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
  tags: readonly ReleaseTag[];
  name: string;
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

export const RELEASE_FILTER_TAGS: readonly ('all' | ReleaseTag)[] = [
  'all',
  'Live',
  'Web App',
  'AI & Agents',
  'Python',
  'Framework & Tools',
  'Indie Web',
];

export const RELEASES: readonly StudioRelease[] = [
  {
    id: 'trycycle',
    num: '01',
    tags: ['Live', 'Web App', 'Open Core'],
    name: 'Trycycle',
    acc: '#38bdf8',
    acc2: '#818cf8',
    desc: 'A private daily planner built around a 24-hour visual clock that tracks your energy alongside your schedule. Free and open-source locally, with a $1 one-time unlock for lifetime access across all your devices—always encrypted end-to-end, and never a monthly subscription.',
    liveUrl: 'https://trycycle.today',
    liveLabel: 'Visit trycycle.today ↗',
    repoUrl: 'https://github.com/artibyrd/trycycle',
    repoLabel: 'GitHub Source',
    sleeveStyle: 'ecm',
    sleeveSub: '24-HOUR DAILY RHYTHM',
  },
  {
    id: 'credence',
    num: '02',
    tags: ['Live', 'Web App', 'AI & Agents', 'Python'],
    name: 'Credence',
    acc: '#10b981',
    acc2: '#00d4f5',
    desc: 'A verification engine for AI and web claims that checks quotes word-for-word against their sources and seals the proof with a tamper-evident receipt—so you can focus on facts backed by evidence.',
    liveUrl: 'https://credence.run',
    liveLabel: 'Visit credence.run ↗',
    repoUrl: 'https://github.com/stars/artibyrd/lists/credence-ecosystem',
    repoLabel: 'GitHub Ecosystem',
    sleeveStyle: 'krautrock',
    sleeveSub: 'TRUTH ENGINE // SIGNED PROOF',
  },
  {
    id: 'agy',
    num: '03',
    tags: ['AI & Agents', 'Framework & Tools', 'Open Source'],
    name: 'Antigravity Customizations',
    acc: '#a855f7',
    acc2: '#00d4f5',
    desc: 'A pick-and-choose collection of plugins and guardrails for AI coding agents—turning hard-won engineering habits like test-first workflows, multi-angle code reviews, and reality checks into reusable tools.',
    liveUrl: 'https://github.com/artibyrd/antigravity-customizations',
    liveLabel: 'Browse Plugins ↗',
    repoUrl: 'https://github.com/artibyrd/antigravity-customizations',
    repoLabel: 'GitHub Repo',
    sleeveStyle: 'vangelis',
    sleeveSub: 'MODULAR AGENT PLUGINS',
  },
  {
    id: 'powercord',
    num: '04',
    tags: ['Live', 'Python', 'Framework & Tools'],
    name: 'Powercord',
    acc: '#f59e0b',
    acc2: '#ff295b',
    desc: 'A full-stack Python framework for building Discord bots with a built-in web dashboard, API, and modular extensions—paired with a cross-platform companion app framework for desktop and mobile.',
    liveUrl: 'https://powercord.rocks',
    liveLabel: 'Visit powercord.rocks ↗',
    repoUrl: 'https://github.com/stars/artibyrd/lists/powercord-ecosystem',
    repoLabel: 'GitHub Ecosystem',
    sleeveStyle: 'doom',
    sleeveSub: 'DISCORD BOT & CLIENT FRAMEWORK',
  },
  {
    id: 'badges',
    num: '05',
    tags: ['Live', 'Web App', 'Indie Web'],
    name: 'Web Badges World',
    acc: '#ff295b',
    acc2: '#fbbf24',
    desc: 'A searchable, living archive for the tiny 80×15 pixel buttons that decorated personal websites in the early 2000s—built to preserve the playful, handmade spirit of the indie web.',
    liveUrl: 'https://web.badges.world',
    liveLabel: 'Visit web.badges.world ↗',
    repoUrl: 'https://github.com/artibyrd/web-badges-world',
    repoLabel: 'GitHub Repo',
    sleeveStyle: 'chiptune',
    sleeveSub: '80×15 PIXEL ARCHIVE',
  },
  {
    id: 'highphidelity',
    num: '06',
    tags: ['Live', 'Web App', 'Indie Web', 'AI & Agents'],
    name: 'highphidelity.com',
    acc: '#00d4f5',
    acc2: '#ff295b',
    desc: 'Our studio home, pressed like a vintage vinyl gatefold—complete with an oscilloscope, patch panel, and turntable. Built openly by Arthur Davis & Phi as a fast, zero-tracker static site.',
    liveUrl: 'https://github.com/artibyrd/highphidelity',
    liveLabel: 'Inspect Studio Repo ↗',
    repoUrl: 'https://github.com/artibyrd/highphidelity',
    repoLabel: 'Public Source',
    sleeveStyle: 'droste',
    sleeveSub: 'YOU ARE HERE · RECURSIVE EDITION',
  },
];
