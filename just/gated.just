# Mutating or irreversible workflows — always protected by [confirm(...)].
# Non-interactive CI/agent invocations require explicit authorization (`just --yes <recipe>`).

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
