export type JackOwner = 'human' | 'ai';
export type JackRing = 'human' | 'ai' | 'gate';

export interface FounderStage {
  num: string;
  name: string;
  humanPct: number;
  aiPct: number;
  hHead: string;
  hRole: string;
  aHead: string;
  aRole: string;
}

export interface PatchSource {
  id: string;
  owner: JackOwner;
  ring: JackRing;
  label: string;
  badge: string;
  info: string;
}

export interface PatchTarget {
  id: string;
  stageIdx: number;
  label: string;
  accepts: 'human' | 'ai' | 'h-mk1';
  ring: JackRing;
  badge: string;
  info: string;
}

export const FOUNDER_STAGES: readonly FounderStage[] = [
  {
    num: '01',
    name: 'Idea',
    humanPct: 85,
    aiPct: 15,
    hHead: 'Picks Real Problems Worth Solving',
    hRole: 'Arthur brings the human curiosity, product taste, and our zero-dark-pattern promise.',
    aHead: 'Stress-Tests the Concept',
    aRole: 'Phi researches prior art, challenges blind spots, and checks whether an idea holds up.',
  },
  {
    num: '02',
    name: 'Plan',
    humanPct: 50,
    aiPct: 50,
    hHead: 'Steers Taste & Final Decisions',
    hRole: 'Arthur calls out boring layouts immediately, chooses the direction, and approves the plan.',
    aHead: 'Builds Playable Mockups Fast',
    aRole: 'Phi turns discussion into live interactive prototypes in minutes so we test ideas hands-on.',
  },
  {
    num: '03',
    name: 'Build',
    humanPct: 25,
    aiPct: 75,
    hHead: 'Hands-On Testing & Steering',
    hRole: 'Arthur tries every feature directly, keeps scope lean, and protects real user ergonomics.',
    aHead: 'Fast Clean Code & Automated Tests',
    aRole: 'Phi writes modular code and automated safety tests at 10× solo-evening speed.',
  },
  {
    num: '04',
    name: 'Review',
    humanPct: 30,
    aiPct: 70,
    hHead: 'Judges Real-World Risk',
    hRole: 'Arthur sets the quality bar and decides which findings genuinely improve the product.',
    aHead: 'Security & Honesty Checks',
    aRole: 'Phi audits for security bugs, sloppy shortcuts, and fake placeholder data before launch.',
  },
  {
    num: '05',
    name: 'Launch',
    humanPct: 95,
    aiPct: 5,
    hHead: '100% Human Final Sign-Off',
    hRole: 'Arthur inspects every release with his own eyes before pressing publish—no exceptions.',
    aHead: 'Release Notes & Prep Only',
    aRole: 'Phi prepares visual summaries and release notes, and is strictly blocked from self-publishing.',
  },
];

export const PATCH_SOURCES: readonly PatchSource[] = [
  {
    id: 'h-vision',
    owner: 'human',
    ring: 'human',
    label: 'Ideas & Ethics',
    badge: 'ARTHUR (HUMAN)',
    info: 'Chooses meaningful projects to build and guarantees honest, user-first pricing with transparent, respectful data practices.',
  },
  {
    id: 'h-craft',
    owner: 'human',
    ring: 'human',
    label: 'Design Taste',
    badge: 'ARTHUR (HUMAN)',
    info: 'Shapes how every app looks and feels—and rejects flat or generic designs on sight.',
  },
  {
    id: 'h-mk1',
    owner: 'human',
    ring: 'gate',
    label: 'Final Human OK',
    badge: 'ARTHUR · HUMAN GATE',
    info: 'Our "Mk1 Eyeball" rule: Arthur personally inspects and approves every single launch. AI never publishes alone.',
  },
  {
    id: 'a-proto',
    owner: 'ai',
    ring: 'ai',
    label: 'Live Mockups',
    badge: 'PHI (AI PARTNER)',
    info: 'Turns rough ideas into clickable prototypes in minutes so we can try them before writing final code.',
  },
  {
    id: 'a-tdd',
    owner: 'ai',
    ring: 'ai',
    label: 'Code & Tests',
    badge: 'PHI (AI PARTNER)',
    info: 'Writes clean, tested software in small verified steps—giving a tiny studio huge build speed.',
  },
  {
    id: 'a-audit',
    owner: 'ai',
    ring: 'ai',
    label: 'Safety Checks',
    badge: 'PHI (AI PARTNER)',
    info: 'Double-checks code for security holes, broken links, and sloppy shortcuts before Arthur reviews it.',
  },
];

export const PATCH_TARGETS: readonly PatchTarget[] = [
  {
    id: 't-spark',
    stageIdx: 0,
    label: 'Vision',
    accepts: 'human',
    ring: 'human',
    badge: 'STAGE 01 · IDEA',
    info: 'Every project starts with Arthur—real human curiosity instead of generic AI trend-chasing.',
  },
  {
    id: 't-spec-h',
    stageIdx: 1,
    label: 'Direction',
    accepts: 'human',
    ring: 'human',
    badge: 'STAGE 02 · PLAN (HUMAN)',
    info: 'Arthur sets the creative direction and approves the plan before full coding starts.',
  },
  {
    id: 't-spec-a',
    stageIdx: 1,
    label: 'Mockups',
    accepts: 'ai',
    ring: 'ai',
    badge: 'STAGE 02 · PLAN (AI)',
    info: 'Phi rapidly builds interactive mockups so both partners can test ideas live.',
  },
  {
    id: 't-build',
    stageIdx: 2,
    label: 'Build',
    accepts: 'ai',
    ring: 'ai',
    badge: 'STAGE 03 · BUILD',
    info: 'Phi handles heavy coding and automated testing while Arthur steers hands-on.',
  },
  {
    id: 't-audit',
    stageIdx: 3,
    label: 'QA Check',
    accepts: 'ai',
    ring: 'ai',
    badge: 'STAGE 04 · REVIEW',
    info: 'Phi runs thorough security and quality checks to catch mistakes early.',
  },
  {
    id: 't-ship',
    stageIdx: 4,
    label: 'Publish OK',
    accepts: 'h-mk1',
    ring: 'gate',
    badge: 'STAGE 05 · LAUNCH GATE',
    info: 'Requires Arthur’s red "Final Human OK" cable! Try plugging Phi here in Rewire Mode to see our safety rule.',
  },
];

export const CANONICAL_PATCH: Readonly<Record<string, string>> = {
  't-spark': 'h-vision',
  't-spec-h': 'h-craft',
  't-spec-a': 'a-proto',
  't-build': 'a-tdd',
  't-audit': 'a-audit',
  't-ship': 'h-mk1',
};
