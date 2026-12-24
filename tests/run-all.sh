#!/usr/bin/env bash
# Run every tests/*.cjs: guide-badge first, because it opens four browsers itself, then the others four at a time.
# Several tests depend on timing, so one that did not pass is run again alone, and that result counts.
cd "$(dirname "$0")/.." || exit 1
ls tests/guide-badge.cjs >/dev/null || exit 1
out=$(mktemp -d) || exit 1
export out
trap 'rm -rf "$out"' EXIT
# Only a .pass file counts as a pass, so a test that never ran cannot look like one.
one() { if node "$1" >"$out/${1##*/}.log" 2>&1; then touch "$out/${1##*/}.pass" && echo "PASS $1"; fi; }
export -f one
one tests/guide-badge.cjs
for t in tests/*.cjs; do [ "$t" = tests/guide-badge.cjs ] || printf '%s\0' "$t"; done | xargs -0 -n 1 -P 4 bash -c 'one "$1"' _
bad=0
for t in tests/*.cjs; do
  [ -f "$out/${t##*/}.pass" ] && continue
  echo "RETRY $t alone. The first run ended with:"; tail -15 "$out/${t##*/}.log"
  if node "$t"; then echo "PASS $t (alone)"; else echo "FAIL $t"; bad=1; fi
done
exit $bad
