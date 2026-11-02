#!/usr/bin/env bash
# Render a pose sheet of one fighter to a PNG with headless Chrome.
# Usage: bash scripts/poses.sh <out.png> <fighterId> <anim1,anim2,...> [hand=1]
# Example: bash scripts/poses.sh /tmp/lili.png lili idle,walk,kick,kickB 1
set -euo pipefail
OUT="$1"; F="${2:-lili}"; A="${3:-idle,walk,punch,kick}"; HAND="${4:-}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
N=$(echo "$A" | tr ',' '\n' | wc -l)
# width: up to 12 frames per row at scale 2; height: 150 px per row at scale 2
bash scripts/screenshot.sh "$OUT" "scripts/poses.html?fighter=$F&anims=$A&scale=2&hand=$HAND" 3800 $((N * 300)) 2500
