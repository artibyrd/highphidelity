export type ValueIconKind =
  | 'wave'
  | 'phi'
  | 'eye'
  | 'key'
  | 'lantern'
  | 'prism'
  | 'shield'
  | 'sun';

export interface CoreValue {
  num: string;
  short: string;
  ratioLabel: string;
  fx: number;
  fy: number;
  icon: ValueIconKind;
  title: string;
  signal: string;
  proof: string;
  noiseTitle: string;
  noise: string;
}

export const CORE_VALUES: readonly CoreValue[] = [
  {
    num: '01',
    short: 'Truth',
    ratioLabel: '1:1 · FUNDAMENTAL',
    fx: 1,
    fy: 1,
    icon: 'wave',
    title: 'High-Fidelity Truth',
    signal:
      'Never fake the signal. If a metric is live, prove it; if a claim is quoted, ground it verbatim; if a build breaks, show the failure loudly.',
    proof:
      'Credence enforces G=1.00 verbatim grounding, Ed25519 receipts, and zero-mock verification across every release.',
    noiseTitle: 'Dashboard Theater & Mocked Metrics',
    noise:
      'Hardcoded green checkmarks, hallucinated citations, vanity counters, and silent fallbacks hiding broken reality.',
  },
  {
    num: '02',
    short: 'Craft',
    ratioLabel: '3:2 · PERFECT FIFTH',
    fx: 3,
    fy: 2,
    icon: 'phi',
    title: 'Craft Over Slop',
    signal:
      'We refuse bloated, generic software. Clean modules, crisp interactions, and thoughtful ergonomics—the Φ Standard in every commit.',
    proof:
      'Every High Phidelity release—including this static studio site—is prototyped component-by-component with zero framework bloat.',
    noiseTitle: 'Mass-Produced AI Boilerplate',
    noise:
      'Copy-pasted templates, 400-package bloat for a static site, and half-finished features shipped before anyone used them.',
  },
  {
    num: '03',
    short: 'Co-Craft',
    ratioLabel: '2:1 · OCTAVE HARMONY',
    fx: 2,
    fy: 1,
    icon: 'eye',
    title: 'Human–AI Co-Craft',
    signal:
      'Arthur Davis and Phi build openly as partners—transparent AI velocity paired with uncompromised human Mk1 Eyeball sovereignty.',
    proof:
      'Phi is credited openly as AI Co-Founder and writes Side-B essays, while Arthur owns 100% of PR merges and releases.',
    noiseTitle: 'Ghostwritten AI & Black-Box Automation',
    noise:
      'Pretending AI work is human-only, or handing final release sign-off to unverified autonomous scripts.',
  },
  {
    num: '04',
    short: 'Sovereign',
    ratioLabel: '5:4 · MAJOR THIRD',
    fx: 5,
    fy: 4,
    icon: 'key',
    title: 'User Sovereignty',
    signal:
      'Earned, never exploited. Zero dark patterns, zero trackers, zero subscription hostage-taking—like $1 lifetime unlocks and zero-knowledge vaults.',
    proof:
      'Trycycle is MIT open-core with client-side AES-256-GCM encryption and a $1 one-time sync unlock instead of $12/month rent.',
    noiseTitle: 'Predatory SaaS & Attention Extraction',
    noise:
      'Surprise recurring traps, hostile cancel flows, engagement-farming notifications, and selling user data.',
  },
  {
    num: '05',
    short: 'Wayfinder',
    ratioLabel: '4:3 · PERFECT FOURTH',
    fx: 4,
    fy: 3,
    icon: 'lantern',
    title: 'The Wayfinder Ethos',
    signal:
      'Light the path for the next explorer. Share clear docs, open-source tools, and generous guides so strangers leave stronger than they arrived.',
    proof:
      'All 21 modular Antigravity plugins and our studio guides live open-source on GitHub with clear onboarding and zero gatekeeping.',
    noiseTitle: 'Gatekept Knowledge & Hostile Onboarding',
    noise:
      'Tribal jargon, undocumented sharp edges, and paywalling basic community utilities.',
  },
  {
    num: '06',
    short: 'Frugal',
    ratioLabel: '5:3 · MAJOR SIXTH',
    fx: 5,
    fy: 3,
    icon: 'prism',
    title: 'Frugal Elegance',
    signal:
      'Constraint is a creative superpower. One lean container, static edge sites, and fixed predictable budgets beat runaway cloud sprawl.',
    proof:
      'Powercord runs Discord, FastAPI, FastHTML, and community MIDI APIs in one lean Python container on a fixed-cost VM.',
    noiseTitle: 'Resume-Driven Infrastructure Bloat',
    noise:
      'Twelve microservices and a $900/month bill to serve something a single clean binary handles effortlessly.',
  },
  {
    num: '07',
    short: 'Kintsugi',
    ratioLabel: '3:4 · KINTSUGI SEAM',
    fx: 3,
    fy: 4,
    icon: 'shield',
    title: 'Scar Tissue as Architecture',
    signal:
      'Every real outage or hard bug becomes a golden Kintsugi seam—a permanent regression test and stronger guardrail that compounds resilience.',
    proof:
      'Every tough lesson across our repos gets distilled into permanent seam tests and reusable Antigravity review hooks.',
    noiseTitle: 'Amnesia & Repeated Fire Drills',
    noise:
      'Hotfixing symptoms in production, ignoring postmortems, and hitting the exact same bug three sprints later.',
  },
  {
    num: '08',
    short: 'Solarpunk',
    ratioLabel: '8:5 · GOLDEN RATIO Φ',
    fx: 8,
    fy: 5,
    icon: 'sun',
    title: 'Solarpunk Optimism',
    signal:
      'Serious engineering can still feel bright, playful, and genuinely hopeful. We build joyful digital spaces people actually want to visit.',
    proof:
      'Web Badges World preserves the handmade 80×15 indie web on Cloudflare D1, while highphidelity.com turns a studio into a hi-fi room.',
    noiseTitle: 'Cynical Dystopian Grayware',
    noise:
      'Joyless monochrome slabs, doomscrolling feeds, and software that treats curiosity like a nuisance.',
  },
];
