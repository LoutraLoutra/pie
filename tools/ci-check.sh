#!/usr/bin/env bash
# Runs one audit command and fails if any game crashed, did not finish,
# or reported a "bad" line. "fortune #m" lines are informational only.
# Usage: tools/ci-check.sh "<label>" <command...>
set -uo pipefail
label="$1"; shift
out="$("$@" 2>&1)"; code=$?
echo "$out"
fail=0
[ $code -ne 0 ] && { echo "::error::$label: command exited with $code"; fail=1; }
summary="$(echo "$out" | grep -E '^games [0-9]+ / [0-9]+ errors [0-9]+' | tail -1)"
if [ -z "$summary" ]; then
  echo "::error::$label: no 'games N / N errors 0' summary line"; fail=1
else
  read -r _ done _ total _ errs <<<"$summary"
  [ "$done" != "$total" ] && { echo "::error::$label: only $done of $total games finished"; fail=1; }
  [ "$errs" != "0" ] && { echo "::error::$label: $errs script errors"; fail=1; }
fi
bad="$(echo "$out" | grep -E '^[0-9]+ x ' | grep -v 'fortune #m' || true)"
if [ -n "$bad" ]; then
  while IFS= read -r l; do echo "::error::$label: $l"; done <<<"$bad"; fail=1
fi
[ $fail -eq 0 ] && echo "$label: clean"
exit $fail
