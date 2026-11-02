#!/usr/bin/env bash
# Usage: scripts/screenshot.sh <output.png> [path] [width] [height] [delay_ms]
set -euo pipefail
if [ $# -lt 1 ]; then
  echo "Usage: $0 <output.png> [path] [width] [height] [delay_ms]" >&2
  exit 1
fi
CALLER_DIR="$PWD"
case "$1" in /*) OUT="$1" ;; *) OUT="$CALLER_DIR/$1" ;; esac
PAGE="${2:-index.html}"
W="${3:-1152}"
H="${4:-648}"
DELAY="${5:-3000}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p "$(dirname "$OUT")"

PORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("",0)); print(s.getsockname()[1])')
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT

for _ in $(seq 1 50); do
  if curl -s -o /dev/null "http://localhost:$PORT/"; then break; fi
  sleep 0.1
done

google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --virtual-time-budget="$DELAY" --window-size="$W,$H" \
  --screenshot="$OUT" "http://localhost:$PORT/$PAGE"
echo "Saved: $OUT"
