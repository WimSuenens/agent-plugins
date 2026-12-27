#!/bin/bash
# Runs every test file under tests/. Exit 0 when none fails; skips name a QA finding or a missing optional input.
# Usage: bash tests/run.sh     (bash 3.2 or later on macOS 26+ or Linux; needs git, jq, awk, sed, python3, ruby, and sha256sum or shasum)
# The tests use only forms that work with both the BSD and the GNU tools (lib.sh: sedi, filemode, revlines, sum4); no `sed -i`, `stat -f`, `tail -r` or `bc`.
# FACTORY_ROOT=<plugin root> tests another copy of the factory plugin.
dir="$(cd "$(dirname "$0")" && pwd)"
rc=0
for t in "$dir"/factory/test_*.sh; do
  echo "== ${t#$dir/}"
  bash "$t" || rc=1
done
[ $rc = 0 ] && echo "ALL PASSED" || echo "FAILURES"
exit $rc
