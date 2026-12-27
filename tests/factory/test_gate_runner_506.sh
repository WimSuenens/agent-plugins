#!/bin/bash
# #506: the merge gate says when a check that is not green never got a runner (no test ran). The verdict stays blocked; the notice is only text.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
QAF="$REPO/tests/factory/fixtures/slice5/qa-ok.md"
MG="$PLUGIN/scripts/merge-gate.sh"
cd "$T" || exit 1

# a fake gh: `pr view` answers from $PRJSON; `api .../check-runs/<id>/annotations` answers from $ANN (exit 99 when ANN is missing)
mkdir -p "$T/bin"
cat >"$T/bin/gh" <<'SH'
#!/bin/bash
[ "$1 $2" = "pr view" ] && { cat "$PRJSON"; exit 0; }
if [ "$1" = api ]; then case "$2" in */check-runs/*/annotations) [ -r "$ANN" ] || exit 99; cat "$ANN"; exit 0 ;; esac; fi
exit 99
SH
chmod +x "$T/bin/gh"; export PATH="$T/bin:$PATH"; export PRJSON="$T/pr.json" ANN="$T/ann.txt"
PROOF=$'## Summary\nx\n\n## Proof\n\n![home page](https://example.test/home.png)\n'
pr() { # pr <conclusion> <detailsUrl>: one green check and one not green
  jq -n --arg b "$PROOF" --arg k "$1" --arg u "$2" '{body:$b,statusCheckRollup:[{"name":"build","conclusion":"SUCCESS","detailsUrl":"https://example.test/runs/1/job/11"},{"name":"factory tests (macos)","conclusion":$k,"detailsUrl":$u}]}' >"$PRJSON"
}
run() { out="$(bash "$MG" check 7 --qa pass --qa-file "$QAF" --kind cli --security pass --paths "src/a.js" 2>&1)"; rc=$?; }
has_line() { printf '%s\n' "$out" | grep -qF -- "$1" && echo yes || echo no; }

pr FAILURE "https://example.test/runs/2/job/22"
printf '%s\n' 'The job was not acquired by Runner of type hosted even after multiple attempts' 'Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.' >"$ANN"
run
ck no-runner-still-blocked 11 "$rc"
ck no-runner-says-so "yes" "$(has_line 'runner not assigned, so no test ran, for: factory tests (macos)')"
ck no-runner-names-the-way-out "yes" "$(has_line 'record a local full run for the PR head')"
ck no-runner-keeps-checks-read-line "yes" "$(has_line 'checks read: build=SUCCESS, factory tests (macos)=FAILURE')"

printf '%s\n' 'Process completed with exit code 1.' >"$ANN"
run
ck other-failure-blocked 11 "$rc"
ck other-failure-old-line "yes" "$(has_line 'CI is not green (1 checks not passing)')"
ck other-failure-no-notice "no" "$(has_line 'runner not assigned')"

printf '%s\n' 'The run was canceled by @someone.' >"$ANN"
run
ck cancelled-by-person-no-notice "no" "$(has_line 'runner not assigned')"

rm -f "$ANN"   # the lookup fails (exit 99)
run
ck lookup-fails-still-blocked 11 "$rc"
ck lookup-fails-old-line "yes" "$(has_line 'CI is not green (1 checks not passing)')"
ck lookup-fails-no-notice "no" "$(has_line 'runner not assigned')"

printf '%s\n' 'The job was not acquired by Runner of type hosted even after multiple attempts' >"$ANN"
pr FAILURE ""   # no job id in the details URL: nothing to look up
run
ck no-job-id-old-line "no" "$(has_line 'runner not assigned')"

pr SUCCESS "https://example.test/runs/2/job/22"
run
ck all-green-pauses-for-the-person-not-blocked 10 "$rc"   # a standard item with every check green pauses for the merge question (exit 10); the notice is not involved
ck all-green-no-notice "no" "$(has_line 'runner not assigned')"
done_
