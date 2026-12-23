# Read-only inspection and verification recipes (safe for humans and agents).

# Compact working-tree status
[group('vcs: safe')]
status:
    git status -s

# Short diff summary against HEAD
[group('vcs: safe')]
diff:
    git diff --stat

# Run static typecheck and linter (wired once Astro scaffold lands)
[group('qa: safe')]
lint:
    @if [ -f package.json ]; then npm run lint; else echo "Astro package not yet scaffolded; skipping lint."; fi

# Run automated unit and integration tests
[group('qa: safe')]
test:
    @if [ -f package.json ]; then npm test; else echo "Astro package not yet scaffolded; skipping test."; fi

# Run fast zero-dependency governance tests
[group('qa: safe')]
check-governance:
    python3 -m unittest discover -s tests/governance -v

# Build static production bundle
[group('qa: safe')]
build:
    @if [ -f package.json ]; then npm run build; else echo "Astro package not yet scaffolded; skipping build."; fi

# Run browser E2E suite against local preview
[group('qa: safe')]
test-e2e:
    @if [ -f package.json ]; then npm run test:e2e; else echo "Astro package not yet scaffolded; skipping E2E."; fi

# Full fast read-only local verification gate (build before tests so dist/ checks stay fresh)
[group('qa: safe')]
check: lint build test check-governance
