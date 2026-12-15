#!/usr/bin/env bash
set -euo pipefail
log=$(mktemp)
trap 'rm -f "$log"' EXIT
for attempt in 1 2 3; do
  if gradle "$@" 2>&1 | tee "$log"; then
    exit 0
  else
    rc=${PIPESTATUS[0]}
    if [ "$rc" -eq 0 ]; then exit 1; fi
  fi
  if [ "$attempt" -eq 3 ] || ! grep -Eq 'Received status code 429 from server|HTTP (Error )?429|HTTP/[0-9.]+ 429' "$log"; then
    exit "$rc"
  fi
  if grep -Eq '(^e: |There were failing tests|Lint found [1-9]|Compilation error)' "$log"; then
    exit "$rc"
  fi
  echo "::warning::HTTP 429 en Gradle; reintento $((attempt + 1))/3 después de $((attempt * 20)) segundos."
  sleep "$((attempt * 20))"
done
