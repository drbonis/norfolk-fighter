#!/usr/bin/env bash
# Syntax check of all JS files, then run Node tests.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
fail=0
count=0
while IFS= read -r f; do
  count=$((count + 1))
  if ! node --check "$f"; then
    echo "FAIL syntax: $f"
    fail=1
  fi
done < <(find js -type f -name '*.js' | sort)
echo "Syntax check: $count files"

if [ -d test ] && [ -n "$(find test -type f -name '*.js' | head -1)" ]; then
  if node --test test/; then
    echo "Tests: ok"
  else
    echo "Tests: failed"
    fail=1
  fi
else
  echo "Tests: none found, skipped"
fi

if [ "$fail" -eq 0 ]; then
  echo "PASS"
else
  echo "FAIL"
fi
exit "$fail"
