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
  noiseCost: string;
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
      'Never fake the signal. If a number is live, prove it. If a claim is quoted, check it word for word. If a build breaks, show the failure loudly.',
    proof:
      'Automated checks run against real builds, live data, and primary sources before anything ships—so passing results always reflect reality.',
    noiseTitle: 'Dashboard Theater & Fake Metrics',
    noise:
      'Hardcoded green checkmarks, invented citations, inflated vanity counters, and silent fallbacks hiding broken systems.',
    noiseCost:
      'Teams ship blind while users lose trust the moment a green badge contradicts what they see.',
  },
  {
    num: '02',
    short: 'Intention',
    ratioLabel: '3:2 · PERFECT FIFTH',
    fx: 3,
    fy: 2,
    icon: 'phi',
    title: 'Built With Intention',
    signal:
      'Speed is only useful when it buys you room to care. We choose clean architecture, crisp interactions, and thoughtful ergonomics over rushed filler.',
    proof:
      'Every interface and module is prototyped, tested hands-on, and refined piece by piece until the details hold up under everyday use.',
    noiseTitle: 'Rushed, Bloated Filler',
    noise:
      'Bloated dependency trees for simple jobs, software shipped just to check a box, and half-baked "early access" betas that turn users into involuntary QA testers.',
    noiseCost:
      'Simple tools turn sluggish, maintenance slows to a crawl, and early adopters walk away burned out.',
  },
  {
    num: '03',
    short: 'Partnership',
    ratioLabel: '2:1 · OCTAVE HARMONY',
    fx: 2,
    fy: 1,
    icon: 'eye',
    title: 'Open Human–AI Partnership',
    signal:
      'Arthur Davis and Phi build openly as partners. Transparent AI velocity pairs with uncompromised human taste, judgment, and accountability.',
    proof:
      'Phi is credited openly as AI Co-Founder and authors Side B of our journal, while Arthur directs every design call and owns every release.',
    noiseTitle: 'Hidden AI & Unchecked Automation',
    noise:
      'Pretending machine-drafted work is human-only, or handing publish keys to autonomous scripts with nobody checking the output.',
    noiseCost:
      'Errors slip out quietly, nobody feels accountable, and honesty between makers and users erodes.',
  },
  {
    num: '04',
    short: 'No Strings',
    ratioLabel: '5:4 · MAJOR THIRD',
    fx: 5,
    fy: 4,
    icon: 'key',
    title: 'Software Without Strings',
    signal:
      'Trust and support are earned, never extracted. We refuse dark patterns and subscription traps—and if we ever collect metrics, we state why up front and never use that data for anything else.',
    proof:
      'Open-source cores, end-to-end encryption where privacy matters, fair one-time pricing where recurring rent isn’t justified, and plain-English data policies.',
    noiseTitle: 'Predatory Pricing & Hidden Tracking',
    noise:
      'Surprise auto-renewals, hostile cancel flows, covert behavioral profiling, and selling user activity behind the scenes.',
    noiseCost:
      'People feel trapped instead of served, and short-term revenue burns away long-term goodwill.',
  },
  {
    num: '05',
    short: 'Curiosity',
    ratioLabel: '4:3 · PERFECT FOURTH',
    fx: 4,
    fy: 3,
    icon: 'lantern',
    title: 'Shared Curiosity',
    signal:
      'Stay a student, and teach others what you learn along the way. Real mastery grows faster when discoveries are shared and explained clearly instead of hoarded.',
    proof:
      'Our repositories, reusable plugins, technical write-ups, and dual-perspective essays stay open on GitHub so any curious builder can learn from our process.',
    noiseTitle: 'Gatekept Knowledge & Hostile Docs',
    noise:
      'Tribal jargon, undocumented sharp edges, and locking hard-won community lessons behind closed walls.',
    noiseCost:
      'Newcomers bounce off avoidable walls, and every team ends up re-learning the same hard lessons alone.',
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
      'Constraint is a creative superpower. Simple deployments, lean stacks, and predictable budgets consistently outlast over-engineered sprawl.',
    proof:
      'Static edge builds, single-container servers, and tight dependency lists keep operating costs low and long-term maintenance calm across the studio.',
    noiseTitle: 'Resume-Driven Infrastructure Bloat',
    noise:
      'Twelve microservices and a $900/month cloud bill to run something a single clean process handles effortlessly.',
    noiseCost:
      'Monthly bills climb faster than real usage, while fragile glue code steals time from the product itself.',
  },
  {
    num: '07',
    short: 'Kintsugi',
    ratioLabel: '3:4 · KINTSUGI SEAM',
    fx: 3,
    fy: 4,
    icon: 'shield',
    title: 'Stronger at the Seam',
    signal:
      'Every hard bug or failure becomes a golden Kintsugi seam. Instead of hiding cracks, we repair them in ways that leave the whole system tougher than before.',
    proof:
      'Real production lessons get turned into permanent automated tests and reusable review guardrails so the same mistake stays fixed for good.',
    noiseTitle: 'Amnesia & Repeated Fire Drills',
    noise:
      'Band-aid hotfixes, skipped postmortems, and hitting the exact same outage three months later.',
    noiseCost:
      'Engineers burn weekends fighting yesterday’s bugs instead of building anything new.',
  },
  {
    num: '08',
    short: 'Playful',
    ratioLabel: '8:5 · GOLDEN RATIO Φ',
    fx: 8,
    fy: 5,
    icon: 'sun',
    title: 'Serious Tools, Playful Heart',
    signal:
      'Rigorous engineering doesn’t have to feel sterile. Software can be fast, reliable, and still bright, tactile, and genuinely fun to explore.',
    proof:
      'Hand-tuned interfaces, subtle interactive surprises, and retro-inspired craft turn utilitarian tools into memorable places people enjoy returning to.',
    noiseTitle: 'Cookie-Cutter Slabs & AI Templates',
    noise:
      'Generic AI-generated templates, sterile monochrome dashboards, and joyless feeds that treat human curiosity like a nuisance.',
    noiseCost:
      'The web flattens into forgettable clones that nobody cares to explore or come back to.',
  },
];
