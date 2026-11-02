#!/usr/bin/env bash
# Serve the repository root with a simple static web server.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
PORT="${PORT:-8080}"
echo "Norfolk Fighter is running at: http://localhost:${PORT}/"
echo "On a phone in the same network, open: http://<pc-ip>:${PORT}/"
echo "Press Ctrl+C to stop."
exec python3 -m http.server "$PORT" --bind 0.0.0.0
