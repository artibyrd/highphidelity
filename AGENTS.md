# AGENTS.md — highphidelity

> Tier 0 always-on invariants (hard ceiling: <800 tokens). Keep each rule to one sentence.
> Demote mechanical checks to linters or `tests/governance/` and deep procedures to skills.

## Class α (P0 — Safety, Custody & Authority)
- Never commit secrets, tokens, or credentials; redact sensitive output as `<REDACTED>`.
- Never run destructive git or infrastructure commands (`git push --force`, `git reset --hard`, production deploys) without explicit human approval.
- Never fabricate mock data, placeholder telemetry, or unannounced private project references in public content (enforced by `tests/governance/`).
- Never use unsafe HTML injection sinks in client code; mutate the DOM only via safe node APIs or build-time Astro/MDX compilation.

## Class β (P1 — Execution & Delivery)
- Work on feature or fix branches (`feat/<slug>`, `fix/<slug>`) once a baseline exists on `main`, and merge via reviewed PRs after human Mk1 Eyeball sign-off.
- Run `just check` before reporting work complete so typecheck, lint, unit/integration tests, and governance checks all pass locally.
- Keep diffs focused on the agreed scope and keep individual source modules lean (~500 LOC soft ceiling).
- Keep mutating recipes behind explicit `[confirm(...)]` gates in `just/gated.just` rather than mixing them into `just/safe.just`.

## Class γ (P2 — Symmetry & Navigation)
- Read `GLOSSARY.md` for domain vocabulary and `docs/adr/` before re-litigating settled architecture decisions.
- Attribute the studio transparently to **Arthur Davis (`@artibyrd`)** (Human Founder) and **Phi (Φ, powered by Google Antigravity)** (AI Co-Founder).
- Record *why* a hard-to-reverse decision was made in an immutable ADR under `docs/adr/`; keep *what* must hold true today in tests, linters, or this file.
