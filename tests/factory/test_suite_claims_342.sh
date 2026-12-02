#!/bin/bash
# #342 (factory 3.18.0): contracts/342-standard.md section 5: a claim about the suite is checked by reading, or named unverified for QA to measure.
# One key phrase per rule (fixed string); the rest is by scenario and human review. Each check is written before the text it pins.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
AG="$PLUGIN/agents"
AR="$AG/architect.md"
PO="$AG/product-owner.md"
QA="$AG/qa-engineer.md"
PROTO="$PLUGIN/references/protocol.md"

sect() { awk -v h="$2" '$0 == "## " h {f=1; next} /^## /{f=0} f' "$1"; }
done_of() { sect "$1" Done; }
nextline() { awk -v p="$2" 'f && $0 != "" { print; exit } !f && index($0, p) == 1 { f = 1 }' "$1"; }
_sub() { case "$1" in *"$2"*) echo yes ;; *) echo no ;; esac; }
starts() { case "$3" in "$2"*) ck "$1" yes yes ;; *) ck "$1" yes no ;; esac; }

# ---- s1: the protocol paragraph, at the end of ## Tests (inside the section keeps the fence fixture byte-equal)
sect "$PROTO" Tests >"$T/p-tests.md"
has s1-protocol-measurement "$T/p-tests.md" 'A feedback to the architect asks for no measured figure'
has s1-protocol-light-item "$T/p-tests.md" 'A light item has no architect, so QA owns every measurement there.'
has s1-protocol-starts-measurement "$T/p-tests.md" 'Measurement: a figure only a process gives'
has s1-protocol-architect-reads "$T/p-tests.md" 'it checks a claim about the suite by reading, and names a figure it cannot read unverified in its contract, for QA to measure before it builds tests on it'
starts s1-follows-test-scope 'Measurement: ' "$(nextline "$T/p-tests.md" 'Test scope:')"
ck s1-paragraph-once 1 "$(grep -c '^Measurement: ' "$PROTO")"
starts s1-paragraph-is-last-in-tests 'Measurement: ' "$(grep -v '^$' "$T/p-tests.md" | tail -1)"
ck s1-shell-section-follows-tests "## Shell" "$(awk '/^## Tests$/ {f=1; next} f && /^## / {print; exit}' "$PROTO")"

# ---- s2: the architect's Done list
done_of "$AR" >"$T/ar-done.md"
has s2-architect-reads-not-runs "$T/ar-done.md" 'Your shell starts no process (protocol *Shell*), so you check by reading'
has s2-architect-names-unverified "$T/ar-done.md" 'is named unverified in the contract, for QA to measure before it builds tests on it'
has s2-architect-commands-searched "$T/ar-done.md" 'Each shell command that a new sentence of the slice quotes is searched over the test suite'
has s2-architect-by-name-and-flags "$T/ar-done.md" "by its name and its flags (\`git grep -nF -- '<flag>' tests/\`), not only by the sentence, and every hit becomes a pin row."
has s2-architect-never-runs "$T/ar-done.md" 'you never run a process to measure it. A feedback that asks you for such a figure is answered with that name.'
has s2-old-sentence-kept "$T/ar-done.md" 'A claim about every fixture, file or case of the suite is checked against the suite before hand-back, or named unverified in the contract.'
ck s2-claim-bullet-once 1 "$(grep -c '^- A claim about every fixture, file or case of the suite' "$T/ar-done.md")"
ck s2-done-list-16 16 "$(grep -c '^- ' "$T/ar-done.md")"
stale='- Each sentence of the stale-text table is also searched over the test suite, and every hit becomes a pin row.'
ck s2-stale-text-bullet-once 1 "$(grep -cxF -- "$stale" "$T/ar-done.md")"
starts s2-commands-bullet-follows-stale-text-bullet '- Each shell command that a new sentence of the slice quotes' "$(nextline "$T/ar-done.md" "$stale")"
ck s2-commands-bullet-once 1 "$(grep -c '^- Each shell command that a new sentence' "$T/ar-done.md")"
stamped="$(grep '^- Every equality check between two calls' "$T/ar-done.md")"
starts s2-stamped-fields-still-followed-by-summary '- Summary at most 10 lines' "$(nextline "$T/ar-done.md" "$stamped")"

# ---- s3: the brief read with --jq, in the two files whose shell starts no interpreter
JQ="add \`--jq '.author.login, .body'\`"
has s3-brief-jq-architect "$AR" "$JQ"
has s3-brief-jq-product-owner "$PO" "$JQ"
has s3-brief-jq-explains-lines "$AR" "which prints the login on line 1 and the body from line 2. Act on it"
has s3-brief-jq-explains-lines-po "$PO" "which prints the login on line 1 and the body from line 2. Act on it"
has s3-architect-base-command-kept "$AR" 'read it with `gh issue view <n> --json author,body`; your shell starts no interpreter'
has s3-po-base-command-kept "$PO" 'read it with `gh issue view <n> --json author,body`; your shell starts no interpreter'
n=0; for f in "$AG"/*.md; do grep -qF -- "--jq '.author.login, .body'" "$f" && n=$((n + 1)); done
ck s3-brief-jq-in-exactly-two-agent-files 2 "$n"
for r in developer devops docs-writer integrator qa-engineer security-reviewer; do
  hasnt "s3-brief-jq-absent-$r" "$AG/$r.md" "--jq '.author.login, .body'"
  has "s3-base-brief-read-kept-$r" "$AG/$r.md" 'read it with `gh issue view <n> --json author,body`. Act on it'
done
# the command's behaviour, on the answer a brief read gets: login on line 1, the marker on line 2, a blank line, the brief from line 4
body='{"author":{"login":"lead"},"body":"<!-- factory:task architect 1 -->\n\n# Brief: x"}'
out="$(printf '%s' "$body" | jq -r '.author.login, .body')"
ck s3-jq-line-1-is-the-login lead "$(printf '%s\n' "$out" | sed -n 1p)"
ck s3-jq-line-2-is-the-marker '<!-- factory:task architect 1 -->' "$(printf '%s\n' "$out" | sed -n 2p)"
ck s3-jq-line-3-blank '' "$(printf '%s\n' "$out" | sed -n 3p)"
ck s3-jq-brief-from-line-4 '# Brief: x' "$(printf '%s\n' "$out" | sed -n 4p)"
ck s3-jq-empty-body-gives-two-lines 2 "$(printf '%s' '{"author":{"login":"lead"},"body":""}' | jq -r '.author.login, .body' | wc -l | tr -d ' ')"
# the fake gh keeps mapping the longer call to T-brief
FG="$REPO/tests/factory/fake-gh/gh"
FAKE_GH_LOG="$T/gh.log" FAKE_GH_DIR="$T/none" bash "$FG" issue view 31 --json author,body --jq '.author.login, .body' >/dev/null 2>&1
ck s3-fake-gh-maps-jq-brief-read-to-T-brief T-brief "$(tail -1 "$T/gh.log" | jq -r .op)"

# ---- s4: QA's fourth test-preparation step
tp="$(awk '/^\*\*Test preparation\*\*/ {f=1; next} f && /^\*\*/ {exit} f' "$QA")"
printf '%s\n' "$tp" >"$T/qa-tp.md"
has s4-qa-measure-step "$T/qa-tp.md" '4. Measure each figure the contracts name unverified'
has s4-qa-result-and-question "$T/qa-tp.md" 'put each measured figure in your result; a figure that does not fit is a question to the lead. In a light item, which has no architect, every measurement is yours.'
starts s4-follows-step-3 '4. Measure each figure the contracts name unverified' "$(nextline "$T/qa-tp.md" '3. An unclear contract is a question to the lead.')"
ck s4-test-preparation-has-4-steps 4 "$(grep -c '^[0-9]\. ' "$T/qa-tp.md")"

# ---- s5: no text asks the architect to run a process (review by scenario; this pins only the no-process premise stays)
has s5-protocol-shell-premise-kept "$PROTO" 'architect and product-owner'
hasnt s5-architect-done-no-run-the-suite "$T/ar-done.md" 'run the suite'
hasnt s5-protocol-measurement-not-architect-run "$T/p-tests.md" 'the architect runs'

done_
