#!/usr/bin/env bash
# Render one frame of every fighter side by side, zoomed, with headless Chrome.
# Usage: bash scripts/lineup.sh <out.png> [anim] [frame] [scale] [fighters]
# Example: bash scripts/lineup.sh /tmp/lineup.png idle 0 4 jax,nova
set -euo pipefail
OUT="$1"; ANIM="${2:-idle}"; FRAME="${3:-0}"; SCALE="${4:-4}"; F="${5:-}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
N=6; [ -n "$F" ] && N=$(echo "$F" | tr ',' '\n' | wc -l)
bash scripts/screenshot.sh "$OUT" "scripts/lineup.html?anim=$ANIM&frame=$FRAME&scale=$SCALE&fighters=$F" $((N * 150 * SCALE)) $((170 * SCALE)) 2500
