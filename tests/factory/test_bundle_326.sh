#!/bin/bash
# #313 to #323 (factory 3.13.0, slice #326): the text pins of contracts/326-standard.md (sections 1 to 8) and 326-release.md (section 2).
# The behaviour checks sit beside the old cases of the script they test: ci-steps.sh in test_bundle_a_ci_steps.sh (#319),
# integrator.sh in test_integrator.sh (#320), merge-train.sh in test_merge_train.sh (#323), the gemba view in test_gemba.sh (#318).
# Every pinned line is word for word from the contract (section 0: "QA may pin it"); each is written before the text it pins.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
AR="$PLUGIN/agents/architect.md"
QA="$PLUGIN/agents/qa-engineer.md"
SR="$PLUGIN/agents/security-reviewer.md"
IA="$PLUGIN/agents/integrator.md"
PROTO="$PLUGIN/references/protocol.md"
HA="$PLUGIN/references/hansei.md"
RP="$PLUGIN/references/run-parallel.md"
RR="$PLUGIN/references/run-roles.md"
ROUTER="$RUN_ROUTER"
CL="$REPO/CHANGELOG.md"

# the expected lines, one per line, word for word from the contract (E <n> prints line n)
cat >"$T/exp.txt" <<'EXP'
- A name or rule that two sections of one contract both state is checked for contradiction before hand-back.
- When a contract adds a package to a project, it names every referencing project whose generated lockfile changes, and the ownership table allows that lockfile.
- Every equality check between two calls (pass-through, parity, before and after) names the response fields stamped per call (times, generated ids, counters) and either leaves them out of the comparison or pins them in the request; a check that names none states that the operation has none.
When another role may work in the same worktree, commit with an explicit path list, staged and committed in one step (`git add -- <your paths> && git commit -m "<message>" -- <your paths>`), never a plain `git commit` of whatever is staged: a worktree has one index, so a plain commit also takes the files another role staged.
- Before you start a long-running process (a local stack, a dev server), check that you may run the command that stops it, which the brief names. When you may not, do not start the process, and say so in your result.
A script you save in your skills folder is checked with the repository's own lint for its file type before you hand back; when the repository has no lint for that file type, nothing more is needed. The architect and the product-owner start no process (*Shell*), so they save no script there.
**A CI dependency.** At the start gate, ask whether this item's CI proof needs a fix from another item in flight; when it does, give it `depends_on` on that item in the board snapshot: read `references/run-parallel.md` (*A CI dependency*).
**A long-running process in a brief.** A brief that asks a role to start a long-running process (a local stack, a dev server) names the command that stops it.
Before you create a role task, read `references/run-roles.md` (*Fresh or resumed*): a role's first task in a new item gets a fresh agent, and a resume has a context limit. The same file holds the brief rules (a test command, a long-running process, a conflict with `main`).
After the architect's result is read (the path comparison), when another item could start (the start gate), when you brief QA or security (the diff against the list) and after each merge (the resurvey pause): read `references/run-parallel.md` (*Parallel slices*: path lists, overlap, the start gate, the ADR number, the resurvey pause).
check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/qa-<id>- --ignore reviews/security-<id>.md --ignore reviews/security-<id>- --ignore docs/requirements/<id>- contracts/<id>-*.md
           | if .type == "tool_use" then "CALL " + .name + " " + (if .name == "Bash" then (.input | tojson) else ((.input | tojson) | .[0:300]) end)
The view keeps each tool call (its name, the whole input of a shell call (`Bash`), and the first 300 characters of the input of any other call), each result (its first line, 200 characters) and the final reply (1,500 characters, as a claim).
## Briefs take test commands from the CI steps
Before you brief QA, and before any brief that names a test command, run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/ci-steps.sh"` in the item worktree: it reads the workflow the project's `ci:` line names and prints the `run:` steps of the jobs a pull request runs, each with its working directory when the workflow gives it one (`[working-directory: <dir>] <command>`), or `none`.
A brief that names a test command takes the command and its working directory from that output, never from memory or another file; a step printed without a working directory runs from the repository root. When the output is `none`, the brief says so beside the test command it names.
Read this when the architect's result is read, another slice could start, you brief QA or security, or a merge has happened.
**A CI dependency.** At slice start, ask whether the slice's CI proof needs a fix from another slice in flight. When it does, give it `"depends_on": ["<that slice's id>"]` in every board snapshot until that slice is `Done`, and say so on the slice ticket: the integrator then pauses it until that slice is done and merges it only after that slice.
**A conflict with main.** An item branch that conflicts with `main` during the item is rebased onto `origin/main`, never merged with it, by the owner of the conflicting file, so the merge train's rebase replays cleanly. Brief that role for it while no other role of the item is running (one worktree, one index). An owner whose shell runs no rebase (architect, product-owner: protocol *Shell*) resolves and stages its file while you run `git rebase origin/main` and `git rebase --continue`. Then scan each file the rebase resolved (`post-text.sh scan`) and push the branch with `git push --force-with-lease`: a plain push is refused after a rebase.
- A `merge` line comes after the `merge` line of every slice its `depends_on` names. An approved slice whose dependency is neither `Done` nor merging before it gets a `pause` line in place of its `merge` line (`waits for <id> (dependency not done)`), and still holds its paths.
- `start` and `pause` lines: one per Ready slice, plus the `pause` of an approved slice held by a dependency (above).
check --own-role-files --ignore work/<id>/ --ignore reviews/qa-<id>.md --ignore reviews/security-<id>.md --ignore docs/requirements/<id>- contracts/<id>-*.md
           | if .type == "tool_use" then "CALL " + .name + " " + ((.input | tojson) | .[0:300])
The view keeps each tool call (name and the first 300 characters of its input), each result (its first line, 200 characters) and the final reply (1,500 characters, as a claim).
## The QA brief carries the CI steps
After the architect's result is read (the path comparison), when another slice could start (the start gate), when you brief QA or security (the diff against the list) and after each merge (the resurvey pause): read `references/run-parallel.md` (*Parallel slices*: path lists, overlap, the start gate, the ADR number, the resurvey pause).
Before you create a role task, read `references/run-roles.md` (*Fresh or resumed*): a role's first task in a new slice gets a fresh agent, and a resume has a context limit.
## Brief rules
EXP
E() { sed -n "${1}p" "$T/exp.txt"; }
ck exp-file-has-28-lines 28 "$(grep -c . "$T/exp.txt")"

# nextline <file> <prefix>: the first non-blank line after the first line that starts with <prefix> (fixed string)
nextline() { awk -v p="$2" 'f && $0 != "" { print; exit } !f && index($0, p) == 1 { f = 1 }' "$1"; }
# once <name> <file> <line>: the file holds the line, whole, exactly once
once() { ck "$1" 1 "$(grep -cxF -- "$3" "$2")"; }
# starts <name> <prefix> <text>: the text starts with the prefix
_pfx() { case "$1" in "$2"*) echo yes ;; *) echo no ;; esac; }
_sub() { case "$1" in *"$2"*) echo yes ;; *) echo no ;; esac; }
starts() { ck "$1" yes "$(_pfx "$3" "$2")"; }
# sect <file> <heading>: a "## " section of a file, to the next "## " heading
sect() { awk -v h="$2" '$0 == "## " h {f=1; next} /^## /{f=0} f' "$1"; }

# ============================================================ #313, #314, #321: three items of the architect's Done list (326-standard section 1)
done_of() { awk '/^## Done$/ {f=1; next} f && /^## / {f=0} f' "$1"; }
done_of "$AR" >"$T/ar-done.md"
once a313-done-item-contradiction "$T/ar-done.md" "$(E 1)"
once a314-done-item-lockfile "$T/ar-done.md" "$(E 2)"
once a321-done-item-stamped-fields "$T/ar-done.md" "$(E 3)"
ck a313-follows-the-network-operations-item "$(E 1)" "$(nextline "$T/ar-done.md" '- Where the contract defines network operations')"
ck a314-follows-a313 "$(E 2)" "$(nextline "$T/ar-done.md" "$(E 1)")"
ck a321-follows-a314 "$(E 3)" "$(nextline "$T/ar-done.md" "$(E 2)")"
starts a321-then-the-summary-item '- Summary at most 10 lines' "$(nextline "$T/ar-done.md" "$(E 3)")"
ck a-done-list-has-16-items 16 "$(grep -c '^- ' "$T/ar-done.md")"   # 12 in 3.13.0, plus three (#326), plus one (#342: the commands-searched item)

# ============================================================ #322, #316, #315: the protocol (section 2)
sect "$PROTO" "Your place" >"$T/p-place.md"
once a322-commit-rule-in-your-place "$T/p-place.md" "$(E 4)"
ck a322-commit-rule-after-commit-only-paths "$(E 4)" "$(nextline "$T/p-place.md" 'Commit only paths you own.')"
starts a322-then-checkpoint-line 'Commit at every **checkpoint**' "$(nextline "$T/p-place.md" "$(E 4)")"
once a322-commit-rule-once-in-protocol "$PROTO" "$(E 4)"
sect "$PROTO" "Processes and ports" >"$T/p-pp.md"
once a316-stop-command-bullet-in-processes-and-ports "$T/p-pp.md" "$(E 5)"
ck a316-bullet-after-stop-only-processes "$(E 5)" "$(nextline "$T/p-pp.md" '- Stop only processes you started.')"
ck a316-section-has-four-bullets 4 "$(grep -c '^- ' "$T/p-pp.md")"
sect "$PROTO" "Role knowledge" >"$T/p-rk.md"
once a315-lint-rule-in-role-knowledge "$T/p-rk.md" "$(E 6)"
ck a315-after-the-role-file-line "$(E 6)" "$(nextline "$T/p-rk.md" 'Each role has, in the project under version control, a role file')"
starts a315-then-the-changed-paths-line 'The changed-paths check and the overlap check allow' "$(nextline "$T/p-rk.md" "$(E 6)")"
once a315-once-in-protocol "$PROTO" "$(E 6)"

# ============================================================ #320, #319: the router (contracts/326-standard.md section 3, after rework #329)
_run_sect_awk "5. Start the item" "$ROUTER" >"$T/r5.md"
ck r-step-5-found yes "$([ -s "$T/r5.md" ] && echo yes || echo no)"
once a320-ci-dependency-question-in-step-5 "$T/r5.md" "$(E 7)"
ck a320-after-list-item-4 "$(E 7)" "$(nextline "$T/r5.md" '4. Write `work/<id>/00-lead-state.md`')"
starts a320-then-worktrees-at-the-old-location '**Worktrees at the old location.**' "$(nextline "$T/r5.md" "$(E 7)")"
once a319-step-5-run-roles-line-names-the-brief-rules "$T/r5.md" "$(E 9)"
ck a319-old-run-roles-line-gone 0 "$(grep -cxF -- "$(E 27)" "$ROUTER")"
starts a319-then-resumed-item 'On a resumed item, keep' "$(nextline "$T/r5.md" "$(E 9)")"
ck a316-stop-command-line-not-in-the-router 0 "$(grep -cxF -- "$(E 8)" "$ROUTER")"
ck a323-rebase-rule-not-in-the-router 0 "$(grep -cxF -- "$(E 19)" "$ROUTER")"
ck a320-a323-parallel-slices-pointer-unchanged "$(E 10)" "$(nextline "$ROUTER" '## Parallel slices')"
once a320-a323-pointer-once "$ROUTER" "$(E 10)"
for k in 7 9; do ck "r-line-$k-only-in-the-router" 0 "$(cat $(run_refs) | grep -cxF -- "$(E $k)")"; done

# ============================================================ #317: the check line, three files, all equal (section 4)
cpart() { grep -oE 'check --own-role-files [^`]*contracts/<id>-\*\.md' "$1"; }
for f in "$QA" "$SR" "$RP"; do
  n="$(basename "$f" .md)"
  ck "a317-$n-check-part-is-the-new-line" "$(E 11)" "$(cpart "$f")"
  ck "a317-$n-old-check-part-gone" 0 "$(grep -cF -- "$(E 22)" "$f")"
done
ck a317-three-copies-byte-identical 1 "$( { cpart "$QA"; cpart "$SR"; cpart "$RP"; } | sort -u | grep -c .)"
has a317-qa-keeps-plugin-root-prefix "$QA" 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/paths.sh" check --own-role-files'
has a317-security-keeps-plugin-root-prefix "$SR" 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/paths.sh" check --own-role-files'
has a317-run-parallel-keeps-paths-sh-form "$RP" 'piped into `paths.sh check --own-role-files'
# the worked example, run through the command as it stands in agents/qa-engineer.md with <id> = 12, in a git repository with origin/main
WX="$T/wx"; mkdir -p "$WX/contracts" && cd "$WX" || exit 1
git init -q && printf '# t\n\nPaths:\n- plugins/x/\nshared: none\n' >contracts/12-a.md && git add -A && git commit -qm init && git update-ref refs/remotes/origin/main HEAD
qline="$(grep -oE 'paths\.sh" check --own-role-files [^`]*contracts/<id>-\*\.md' "$QA" | sed -e 's/^paths\.sh" check //' -e 's/<id>/12/g')"
ck a317-worked-example-command-from-qa-file "--own-role-files --ignore work/12/ --ignore reviews/qa-12.md --ignore reviews/qa-12- --ignore reviews/security-12.md --ignore reviews/security-12- --ignore docs/requirements/12- contracts/12-*.md" "$qline"
# shellcheck disable=SC2086
wout="$(printf '%s\n' plugins/x/a.sh reviews/qa-12.md reviews/qa-12-proof.log reviews/security-12-scan.txt reviews/qa-13-x.log reviews/qa-123-y.log work/12/01-result-qa-engineer.md |
  bash "$PLUGIN/scripts/paths.sh" check $qline)"; wrc=$?
ck a317-worked-example-off-list-lines "off-list: reviews/qa-13-x.log
off-list: reviews/qa-123-y.log" "$wout"
ck a317-worked-example-exit-1 1 "$wrc"
ck a317-own-proof-file-no-off-list 0 "$(printf '%s\n' "$wout" | grep -c 'qa-12-proof\|security-12-scan')"
# control: the same names through the old line flag the item's own proof file (the test can fail)
# shellcheck disable=SC2086
oout="$(printf '%s\n' reviews/qa-12-proof.log | bash "$PLUGIN/scripts/paths.sh" check $(printf '%s\n' "$(E 22)" | sed -e 's/^check //' -e 's/<id>/12/g'))"
ck a317-control-old-line-flags-proof-file "off-list: reviews/qa-12-proof.log" "$oout"
cd "$T" || exit 1

# ============================================================ #318: the gemba view's text (section 5; the run is in test_gemba.sh)
once a318-view-line-keeps-bash-input-whole "$HA" "$(E 12)"
ck a318-old-view-line-gone 0 "$(grep -cxF -- "$(E 23)" "$HA")"
once a318-prose-matches-the-program "$HA" "$(E 13)"
ck a318-old-prose-gone 0 "$(grep -cxF -- "$(E 24)" "$HA")"

# ============================================================ #319: run-roles (section 6.2; the script is in test_bundle_a_ci_steps.sh)
line3="$(sed -n 3p "$RR")"
has_s() { ck "$1" yes "$(_sub "$2" "$3")"; }
has_s a319-line-3-names-a-test-command-brief "$line3" 'when you brief QA or read its verdict, when a brief names a test command, when a brief starts a long-running process, when an item branch conflicts with `main`,'
has_s a319-line-3-keeps-not-substituted "$line3" 'is not substituted'
has_s a319-line-3-keeps-plugin-root "$line3" 'Plugin root:'
once a319-heading "$RR" "$(E 14)"
ck a319-old-heading-gone 0 "$(grep -cxF -- "$(E 25)" "$RR")"
para="$(nextline "$RR" "$(E 14)")"
starts a319-first-sentence "$(E 15)" "$para"
has_s a319-paragraph-keeps-paste-sentence "$para" " Paste the output into QA's \`Inputs\` as it is. QA runs each step that needs no secret and no network"
has_s a319-paragraph-keeps-read-verdict-sentence "$para" 'Read QA'"'"'s verdict for those results before you accept `done`.'
ck a319-every-brief-takes-it-from-the-output "$(E 16)" "$(nextline "$RR" "$para")"
starts a319-then-summary-limit '## Summary limit' "$(nextline "$RR" "$(E 16)")"
has a319-run-roles-still-names-script "$RR" 'scripts/ci-steps.sh'

# ============================================================ #316, #323: run-roles, Brief rules (section 6.3): the file's last section
sect "$RR" "Brief rules" >"$T/rr-br.md"
ck a316-a323-brief-rules-heading-once 1 "$(grep -cxF -- "$(E 28)" "$RR")"
ck a316-a323-brief-rules-is-the-last-section "$(E 28)" "$(grep '^## ' "$RR" | tail -n1)"
ck a316-a323-brief-rules-after-fresh-or-resumed "## Fresh or resumed" "$(grep '^## ' "$RR" | tail -n2 | head -n1)"
ck a316-a323-brief-rules-only-in-run-roles "$RR" "$(grep -lxF -- "$(E 28)" $(run_refs) "$ROUTER")"
ck a316-brief-names-stop-command "$(E 8)" "$(nextline "$RR" "$(E 28)")"
ck a323-conflict-with-main-paragraph "$(E 19)" "$(nextline "$RR" "$(E 8)")"
ck a323-conflict-is-the-last-line "$(E 19)" "$(tail -n1 "$RR")"
ck a316-a323-file-ends-in-one-newline yes "$([ "$(tail -c1 "$RR" | od -An -c | tr -d ' ')" = '\n' ] && [ -n "$(tail -n1 "$RR")" ] && echo yes || echo no)"
for k in 8 19; do ck "a316-a323-line-$k-only-in-run-roles" "$RR" "$(grep -lxF -- "$(E $k)" $(run_refs) "$ROUTER")"; done

# ============================================================ #320: run-parallel (section 7.1; line 3 unchanged)
ck a320-line-3-moments-unchanged yes "$(_pfx "$(sed -n 3p "$RP")" "$(E 17)")"
has_s a320-line-3-keeps-not-substituted "$(sed -n 3p "$RP")" 'is not substituted'
once a320-ci-dependency-paragraph "$RP" "$(E 18)"
ck a320-after-the-gate-is-a-script "$(E 18)" "$(nextline "$RP" '**The gate is a script.**')"
ck a320-a323-no-reference-named-in-run-parallel 0 "$(grep -c 'references/run-' "$RP")"   # test_run_split b4 checks it too

# ============================================================ #320: the integrator's text (section 7.2; the plan is in test_integrator.sh)
once a320-agent-merge-order-bullet "$IA" "$(E 20)"
ck a320-agent-bullet-after-merge-lines "$(E 20)" "$(nextline "$IA" '- `merge` lines:')"
starts a320-agent-start-pause-bullet-changed "$(E 21)" "$(grep -m1 -F -- '- `start` and `pause` lines:' "$IA")"
ck a320-agent-old-one-per-ready-gone 0 "$(grep -cF -- '- `start` and `pause` lines: one per Ready slice. ' "$IA")"
hdr() { awk 'NR > 1 && !/^#/ {exit} /^#/' "$1"; }
has_s a320-script-header-merge-note "$(hdr "$PLUGIN/scripts/integrator.sh")" '(slices with merge_ready, dependencies first, else in priority order)'
has_s a320-script-header-merge-block-pause "$(hdr "$PLUGIN/scripts/integrator.sh")" 'pause <id> -- waits for <d>'
ck a320-script-header-old-note-gone 0 "$(hdr "$PLUGIN/scripts/integrator.sh" | grep -c '(slices with merge_ready, in priority order)')"

# ============================================================ #319, #323: the script headers (sections 6.1, 8.2)
has_s a319-ci-steps-header-form "$(hdr "$PLUGIN/scripts/ci-steps.sh")" '[working-directory: <dir>] <command>'
has_s a323-merge-train-header-error-output "$(hdr "$PLUGIN/scripts/merge-train.sh")" 'merge-train: output of <call>:'

# ============================================================ #322: no agent file shows a plain commit (326-release section 3)
ck a322-no-plain-commit-example-in-agents 0 "$(grep -hE 'git commit' "$PLUGIN"/agents/*.md | grep -cvE 'git commit[^`]* -- ')"

# ============================================================ the release (326-release sections 1 and 2)
entry="$(awk '/^## factory 3\.13\.0 \(#326\)$/{f=1;next} f&&/^## /{exit} f' "$CL")"
ck rel-changelog-entry-once 1 "$(grep -c '^## factory 3\.13\.0 (#326)$' "$CL")"   # #347: no longer the newest entry
for n in 313 314 315 316 317 318 319 320 321 322 323; do
  ck "rel-changelog-names-#$n-once" 1 "$(printf '%s\n' "$entry" | grep -oE '#3(1[3-9]|2[0-3])' | grep -cx "#$n")"
done
has_s rel-changelog-release-line-minor "$(printf '%s\n' "$entry" | grep -m1 '^Release:')" 'minor'
has_s rel-changelog-release-line-version "$(printf '%s\n' "$entry" | grep -m1 '^Release:')" '3.13.0'
has_s rel-changelog-says-318-option "$entry" 'whole input of a shell call'
done_
