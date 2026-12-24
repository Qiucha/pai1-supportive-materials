#!/usr/bin/env bash
# Run every tests/*.cjs: guide-badge first, because it opens four browsers itself, then the others four at a time.
# Several tests depend on timing, so one that fails is run again alone, and that result counts.
cd "$(dirname "$0")/.." || exit 1
out=$(mktemp -d); export out
trap 'rm -rf "$out"' EXIT
one() { if node "$1" >"$out/$(basename "$1").log" 2>&1; then echo "PASS $1"; else echo "$1" >>"$out/failed"; fi; }
export -f one
one tests/guide-badge.cjs
# scroll-boxes is the slowest of the others, so it starts first.
{ echo tests/scroll-boxes.cjs; ls -S tests/*.cjs | grep -v -e guide-badge -e scroll-boxes; } | xargs -P 4 -I{} bash -c 'one {}'
[ -f "$out/failed" ] || exit 0
bad=0
while read -r t; do
  echo "RETRY $t alone. It failed with:"; tail -15 "$out/$(basename "$t").log"
  if node "$t" </dev/null; then echo "PASS $t (alone)"; else echo "FAIL $t"; bad=1; fi
done <"$out/failed"
exit $bad
