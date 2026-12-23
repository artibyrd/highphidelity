# Mutating or irreversible workflows — always protected by [confirm(...)].
# Non-interactive CI/agent invocations require explicit authorization (`just --yes <recipe>`).

# --- Development Maintenance ---

# Install npm dependencies and Playwright Chromium browser
[group('dev: gated')]
[confirm('Install npm dependencies and Playwright Chromium browser? [y/N]')]
setup:
    npm install
    npx playwright install chromium

# Remove generated build, Astro cache, and Playwright report directories
[group('dev: gated')]
[confirm('Remove dist/, .astro/, playwright-report/, and test-results/? [y/N]')]
clean:
    rm -rf dist .astro playwright-report test-results

# Auto-fix ESLint issues across the repository
[group('dev: gated')]
[confirm('Run ESLint with --fix to modify files in place? [y/N]')]
lint-fix:
    npx eslint . --fix

# --- Version Control ---

# Commit already-staged changes after explicit confirmation
[group('vcs: gated')]
[confirm('Commit staged changes on the current branch? [y/N]')]
commit message:
    git commit -m {{quote(message)}}

# Push current branch to origin (non-force) after explicit confirmation
[group('vcs: gated')]
[confirm('Push current branch to origin? [y/N]')]
push:
    git push
