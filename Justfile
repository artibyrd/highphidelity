# highphidelity task runner — lean root orchestrator.
# Safe read-only recipes live in just/safe.just; mutating recipes live in just/gated.just.

set shell := ["bash", "-euo", "pipefail", "-c"]

export ASTRO_TELEMETRY_DISABLED := "1"

import 'just/safe.just'
import 'just/gated.just'

# Show available recipes grouped by safety level
[default]
[group('meta: safe')]
default:
    @just --list
