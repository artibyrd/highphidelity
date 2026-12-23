# Read-only inspection, local development, and verification recipes (safe for humans and agents).

# --- Local Development ---

# Start local Astro dev server (default port 4321)
[group('dev: safe')]
dev port='4321':
    npx astro dev --host 127.0.0.1 --port {{port}}

# Start local Astro dev server and open in your default browser
[group('dev: safe')]
dev-open port='4321':
    npx astro dev --host 127.0.0.1 --port {{port}} --open

# Build production static bundle and preview locally
[group('dev: safe')]
preview port='4321': build
    npx astro preview --host 127.0.0.1 --port {{port}}

# Run Vitest unit & integration suites in interactive watch mode
[group('dev: safe')]
test-watch:
    npx vitest

# Open Playwright interactive UI test runner
[group('dev: safe')]
test-e2e-ui:
    npx playwright test --ui

# --- Quality Assurance ---

# Run Astro and strict TypeScript diagnostics
[group('qa: safe')]
typecheck:
    npm run check

# Run typecheck and ESLint
[group('qa: safe')]
lint:
    npm run lint

# Run automated unit and integration tests
[group('qa: safe')]
test:
    npm test

# Run fast zero-dependency governance tests
[group('qa: safe')]
check-governance:
    python3 -m unittest discover -s tests/governance -v

# Build static production bundle
[group('qa: safe')]
build:
    npm run build

# Run headless desktop + mobile Playwright E2E suite against local preview
[group('qa: safe')]
test-e2e:
    npm run test:e2e

# Inspect built JS, CSS, and WebP asset sizes in dist/_astro/
[group('qa: safe')]
bundle-size:
    @if [ -d dist/_astro ]; then ls -lhS dist/_astro; else echo "No dist/_astro/ found; run 'just build' first."; fi

# Full fast read-only local verification gate (build before tests so dist/ checks stay fresh)
[group('qa: safe')]
check: lint build test check-governance

# Complete pre-PR verification including headless browser E2E
[group('qa: safe')]
check-all: check test-e2e

# --- Version Control (Read-Only) ---

# Compact working-tree status
[group('vcs: safe')]
status:
    git status -s

# Short diff summary against HEAD
[group('vcs: safe')]
diff:
    git diff --stat
