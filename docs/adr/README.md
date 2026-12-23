# Architecture Decision Records (ADRs)

Historical, immutable point-in-time records explaining **why** a significant decision was made.

## When to Write an ADR (All 3 Criteria Required)

Create `docs/adr/NNNN-short-kebab-title.md` only when a decision is:
1. **Hard to reverse** once built or deployed,
2. **Surprising without context** to a future contributor or agent, and
3. **The result of a real trade-off** where credible alternatives were weighed.

> **ADRs vs. Living Invariants:** ADRs are immutable history (*why* we chose X at time *t*); supersede them with a newer ADR rather than rewriting history. Enforceable current rules (*what* must hold true today) live in tests, linters, skills, or `AGENTS.md`.

## Template (`NNNN-short-title.md`)

```markdown
# ADR-NNNN: <Short Decision Title>

- **Status:** Accepted | Superseded by ADR-XXXX
- **Date:** YYYY-MM-DD

## Context
What problem, constraint, or force made this decision necessary?

## Decision
What did we choose?

## Alternatives Considered
What credible options were rejected and why?

## Consequences
What trade-offs, risks, or follow-on constraints does this decision create?
```
