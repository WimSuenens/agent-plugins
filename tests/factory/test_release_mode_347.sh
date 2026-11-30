#!/bin/bash
# #347, release mode (ADR 0027): `release: per-run | per-item`, the release hook's gate by mode, the run's release cut by the merge
# train (`merge-train.sh cut`) through this repository's hook (`scripts/release.sh cut`), the interim-release field, the setup line,
# and one key phrase per text rule. Contracts 347-release-mode (sections 2 to 13) and 347-release (section 4).
# Everything runs on fixture repositories with a bare origin and a fake gh: no real release is cut, no real tag is pushed.
# Exact pins only for the grammars a script or reader parses (the release: line, the hook's and the train's lines, the changelog
# heading and its Release: line, the interim-release entry); one key phrase per rule otherwise (research on #343).
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
T="$(cd "$T" && pwd -P)"
FC="$PLUGIN/scripts/factory-config.sh"
RH="$PLUGIN/scripts/release-hook.sh"
MT="$PLUGIN/scripts/merge-train.sh"
RS="$PLUGIN/scripts/run-state.sh"
WT="$PLUGIN/scripts/worktree.sh"
REL="$PLUGIN/references/release.md"
RCR="$PLUGIN/references/run-close-run.md"
AG="$PLUGIN/agents/integrator.md"
TPL="$PLUGIN/skills/setup-factory-skill/assets/factory.md"
SKL="$PLUGIN/skills/setup-factory-skill/SKILL.md"
OPS="$PLUGIN/skills/setup-factory-skill/references/issue-tracker-github.factory.md"
PROTO="$PLUGIN/references/protocol.md"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
yn() { if "$@"; then echo yes; else echo no; fi; }

# ============================================================ section 2: factory-config.sh release
fcr() { # fcr <name> <file content>: runs `release` on a file with that content; sets O (stdout), E (stderr), R (exit)
  printf '%b' "$2" >"$T/fc-$1.md"
  O="$(bash "$FC" release "$T/fc-$1.md" 2>"$T/fc-$1.err")"; R=$?; E="$(cat "$T/fc-$1.err")"
}
fcr none 'factory-state: 2\n\nmeasurement: full\n'
ck s2-no-line-is-per-run "per-run 0" "$O $R"
fcr item 'factory-state: 2\n\nrelease: per-item\n'
ck s2-per-item "per-item 0" "$O $R"
fcr run 'factory-state: 2\n\nrelease: per-run\n'
ck s2-per-run "per-run 0" "$O $R"
fcr trail 'release: per-item   \r\n'
ck s2-trailing-spaces-and-cr-allowed "per-item 0" "$O $R"
fcr hookonly 'factory-state: 2\n\nrelease-hook: scripts/release.sh\n'
ck s2-release-hook-is-another-key "per-run 0" "$O $R"
fcr hookitem 'release-hook: scripts/release.sh\nrelease: per-item\n'
ck s2-release-hook-beside-per-item "per-item 0" "$O $R"
fcr indented '  release: per-item\n'
ck s2-indented-line-is-no-line "per-run 0" "$O $R"
fcr twice 'release: per-run\nrelease: per-run\n'
ck s2-twice-exit-5 5 "$R"; ck s2-twice-stdout-empty "" "$O"
ck s2-twice-stderr "factory.md has release more than once" "$E"
for v in per-merge 'per-run now' '' weekly; do
  fcr "bad-$(printf '%s' "${v:-empty}" | tr ' ' _)" "factory-state: 2\n\nrelease: $v\n"
  ck "s2-bad-value-${v:-empty}-exit-5" 5 "$R"
  ck "s2-bad-value-${v:-empty}-stdout-empty" "" "$O"
  ck "s2-bad-value-${v:-empty}-stderr" "factory.md: release must be per-run or per-item" "$E"
done
bash "$FC" release "$T/no-such-file.md" >/dev/null 2>&1; ck s2-missing-file-exit-2 2 "$?"
ck s2-default-path-read "per-item" "$(mkdir -p "$T/fcd/docs/agents" && printf 'release: per-item\n' >"$T/fcd/docs/agents/factory.md" && cd "$T/fcd" && bash "$FC" release)"
printf 'factory-state: 2\n\nrelease: per-merge\n\nrun-budget: 5 hours\n' >"$T/fc-other.md"
ck s2-other-commands-ignore-the-line "5 hours" "$(bash "$FC" budget "$T/fc-other.md" 2>/dev/null)"
has s2-header-usage-names-release "$FC" 'factory-config.sh release'

# ============================================================ section 3: release-hook.sh, the gate by mode
PRL='release: per-run (the release is cut at the run close)'
PIL='release: per-item (every merge was released; nothing to cut)'
hookdir() { # hookdir <dir> <factory.md content>: a worktree with a hook that echoes its arguments (no git: the worktree's file is read)
  mkdir -p "$1/docs/agents" "$1/scripts"
  printf '%b' "$2" >"$1/docs/agents/factory.md"
  printf 'echo "phase=$1 id=$3 base=$4 extra=$5 cwd=$(basename "$PWD")"\nexit "${HOOK_RC:-0}"\n' >"$1/scripts/h.sh"
}
W="$T/w"; hookdir "$W" 'factory-state: 2\n\nrelease-hook: scripts/h.sh\n'
out="$(bash "$RH" check "$W" 7 origin/main 2>&1)"; rc=$?
ck s3-per-run-check-line "$PRL" "$out"; ck s3-per-run-check-exit-0 0 "$rc"
out="$(HOOK_RC=1 bash "$RH" check "$W" 7 origin/main 2>&1)"; rc=$?
ck s3-per-run-check-runs-no-hook "$PRL 0" "$out $rc"
out="$(bash "$RH" prepare "$W" 7 origin/main 2>&1)"; rc=$?
ck s3-per-run-prepare-line "$PRL 0" "$out $rc"
ck s3-per-run-resolve-runs-the-hook "phase=resolve id=7 base=origin/main extra=CHANGELOG.md cwd=w" "$(bash "$RH" resolve "$W" 7 origin/main CHANGELOG.md)"
ck s3-per-run-tag-runs-the-hook "phase=tag id=7 base=origin/main extra=item/7 cwd=w" "$(bash "$RH" tag "$W" 7 origin/main item/7)"
ck s3-per-run-cut-runs-the-hook "phase=cut id=46 base=origin/main extra=7,8 cwd=w" "$(bash "$RH" cut "$W" 46 origin/main 7,8)"
HOOK_RC=4 bash "$RH" cut "$W" 46 origin/main 7,8 >/dev/null 2>&1; ck s3-cut-exit-passes-through 4 "$?"
ck s3-declared-unchanged "scripts/h.sh" "$(bash "$RH" declared "$W")"
hookdir "$W" 'release-hook: scripts/h.sh\n\nrelease: per-run\n'
ck s3-explicit-per-run-check "$PRL" "$(bash "$RH" check "$W" 7 origin/main 2>&1)"
hookdir "$W" 'release-hook: scripts/h.sh\n\nrelease: per-item\n'
ck s3-per-item-check-runs-the-hook "phase=check id=7 base=origin/main extra= cwd=w" "$(bash "$RH" check "$W" 7 origin/main 2>&1)"
ck s3-per-item-prepare-runs-the-hook "phase=prepare id=7 base=origin/main extra= cwd=w" "$(bash "$RH" prepare "$W" 7 origin/main 2>&1)"
out="$(HOOK_RC=1 bash "$RH" cut "$W" 46 origin/main 7,8 2>&1)"; rc=$?
ck s3-per-item-cut-line "$PIL 0" "$out $rc"
hookdir "$W" 'release-hook: scripts/h.sh\nrelease: weekly\n'
out="$(bash "$RH" check "$W" 7 origin/main 2>"$T/rh.err")"; rc=$?
ck s3-bad-mode-exit-2 2 "$rc"; ck s3-bad-mode-runs-nothing "" "$out"
ck s3-bad-mode-stderr "release-hook: docs/agents/factory.md: release must be per-run or per-item" "$(cat "$T/rh.err")"
hookdir "$W" 'release-hook: scripts/none.sh\nrelease: weekly\n'
bash "$RH" check "$W" 7 origin/main >/dev/null 2>"$T/rh.err"; rc=$?
ck s3-hook-path-checked-before-the-mode "2 yes" "$rc $(yn grep -q 'no script' "$T/rh.err")"
mkdir -p "$T/w0/docs/agents"; printf 'release: per-run\n' >"$T/w0/docs/agents/factory.md"
for ph in check prepare tag cut; do
  out="$(bash "$RH" $ph "$T/w0" 7 origin/main x 2>&1)"; rc=$?
  ck "s3-no-hook-$ph-silent-exit-0" " 0" "$out $rc"
done
# the mode is read from the file the declaration came from: a branch cannot switch the mode its base declares
rm -rf "$T/b1"; mkdir -p "$T/b1/docs/agents" "$T/b1/scripts"
( cd "$T/b1" && git init -q -b main && printf 'release-hook: scripts/h.sh\nrelease: per-item\n' >docs/agents/factory.md && printf 'echo ran $1\n' >scripts/h.sh \
  && git add -A && git commit -qm a && git update-ref refs/remotes/origin/main HEAD && printf 'release-hook: scripts/h.sh\nrelease: per-run\n' >docs/agents/factory.md )
ck s3-base-mode-wins-per-item "ran check" "$(bash "$RH" check "$T/b1" 7 origin/main 2>&1)"
rm -rf "$T/b2"; mkdir -p "$T/b2/docs/agents" "$T/b2/scripts"
( cd "$T/b2" && git init -q -b main && printf 'release-hook: scripts/h.sh\n' >docs/agents/factory.md && printf 'echo ran $1\n' >scripts/h.sh \
  && git add -A && git commit -qm a && git update-ref refs/remotes/origin/main HEAD && printf 'release-hook: scripts/h.sh\nrelease: per-item\n' >docs/agents/factory.md )
ck s3-base-mode-wins-per-run "$PRL" "$(bash "$RH" check "$T/b2" 7 origin/main 2>&1)"
ck s3-header-names-the-cut-phase yes "$(sed -n '1,/^phase=/p' "$RH" | grep -q 'cut' && echo yes || echo no)"

# ============================================================ sections 4 and 5: the merge train cuts the run's release
# fake gh: every call is logged; with GHFAIL=create or GHFAIL=merge that call fails; `pr create` `pr merge <branch> --merge` merges the branch into the bare origin's main; `pr view` names main's tip
mkdir -p "$T/bin"
cat >"$T/bin/gh" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >>"$GHLOG"
# GHFAIL=create|merge makes that call fail (S14)
[ "${GHFAIL:-}" != "$2" ] || { echo "refused by the fixture" >&2; exit 1; }
case "$1 $2" in
  "pr create") echo "https://example.invalid/pr/1" ;;
  "pr merge")
    b="$3"; c="$(mktemp -d)"
    git clone -q "$ORIGIN" "$c" && git -C "$c" checkout -q main && git -C "$c" merge -q --no-ff "origin/$b" -m "Merge $b" && git -C "$c" push -q origin main; rm -rf "$c" ;;
  "pr view") git -C "$ORIGIN" rev-parse main ;;
esac
SH
chmod +x "$T/bin/gh"; export PATH="$T/bin:$PATH"

# mkrepo <name> <factory.md content>: a bare origin and its main checkout at factory 1.0.0, tagged factory-v1.0.0 on origin;
# this repository's release tooling copied in. Sets ORIGIN, M, GHLOG.
mkrepo() {
  ORIGIN="$T/$1.git"; M="$T/$1"; GHLOG="$T/$1.ghlog"; export ORIGIN GHLOG; : >"$GHLOG"
  git init -q --bare -b main "$ORIGIN"; git clone -q "$ORIGIN" "$M" 2>/dev/null
  ( cd "$M" || exit 1; git checkout -q -b main 2>/dev/null
    mkdir -p plugins/factory/.claude-plugin plugins/factory/agents plugins/factory/references plugins/factory/scripts plugins/factory/skills/run scripts docs/agents
    printf '{\n  "name": "factory",\n  "version": "1.0.0"\n}\n' >plugins/factory/.claude-plugin/plugin.json
    printf '# run\n' >plugins/factory/skills/run/SKILL.md; printf '# a\n' >plugins/factory/references/a.md; printf '# r\n' >plugins/factory/agents/r.md
    printf 'echo s3\n' >plugins/factory/scripts/s3.sh
    cp "$PLUGIN/scripts/fingerprint.sh" plugins/factory/scripts/
    cp "$REPO"/scripts/release.sh "$REPO"/scripts/release-lib.sh "$REPO"/scripts/check-bump.sh scripts/
    printf '# Changelog\n\nintro\n\n## factory 1.0.0 (#1)\n\nold\n' >CHANGELOG.md
    printf '%b' "$2" >docs/agents/factory.md
    printf '/.claude/worktrees/\n' >.gitignore
    git add -A && git commit -qm init && git push -q origin main && git branch --set-upstream-to=origin/main main >/dev/null 2>&1
    git tag factory-v1.0.0 && git push -q origin factory-v1.0.0 )
}
# item <id> <path> [<entry text>]: an item worktree that writes <path> under plugins/factory/ and, unless NOCL is set, adds the
# changelog entry `## factory unreleased (#<id>)` above the others; no version bump (per-run). Prints the worktree path.
item() {
  local w; w="$(cd "$M" && bash "$WT" add item "$1" 2>/dev/null)" || return 1
  ( cd "$w" || exit 1
    mkdir -p "$(dirname "plugins/factory/$2")"; echo "item $1" >>"plugins/factory/$2"
    [ -n "${NOCL:-}" ] || { sed -n '1,4p' CHANGELOG.md; printf '## factory unreleased (#%s)\n\n%s\n\n' "$1" "${3:-item $1 text.}"; sed -n '5,$p' CHANGELOG.md; } >C
    [ ! -f C ] || mv C CHANGELOG.md
    git add -A && git commit -qm "#$1 item" )
  echo "$w"
}
merged() { if git -C "$ORIGIN" log --format=%s main | grep -q "Merge $1\$"; then echo yes; else echo no; fi; }
mainv() { git -C "$ORIGIN" show main:plugins/factory/.claude-plugin/plugin.json | jq -r .version; }
tags() { git -C "$ORIGIN" tag -l 'factory-v*' | sort | tr '\n' ' ' | sed 's/ $//'; }
settle() { (cd "$M" && bash "$WT" add settle "$1" 2>/dev/null); }

# ---------------------------------------------------------------- fixture A: no release: line (per-run by default)
mkrepo a 'factory-state: 2\n\nrelease-hook: scripts/release.sh\n'
W2="$(item 2 agents/two.md 'two.md is new.')"
W3="$(item 3 scripts/s3.sh 's3.sh prints its lines in order.')"   # made before #2 merges: its changelog entry clashes with #2's
W4="$(item 4 scripts/s4.sh 's4.sh is new.')"
out="$(bash "$MT" run "$W2" 2 --approved 2026-12-01T09:00Z 2>&1)"; rc=$?
ck s1-item-merges-exit-0 0 "$rc"
ck s1-item-merged yes "$(merged item/2)"
ck s1-per-run-line-printed yes "$(printf '%s\n' "$out" | grep -qxF "$PRL" && echo yes || echo no)"
ck s1-no-bump-line 0 "$(printf '%s\n' "$out" | grep -c '^bump')"
ck s1-main-version-unchanged 1.0.0 "$(mainv)"
ck s1-no-new-tag factory-v1.0.0 "$(tags)"
ck s1-unreleased-entry-on-main 1 "$(git -C "$ORIGIN" show main:CHANGELOG.md | grep -c '^## factory unreleased (#2)$')"
ck s1-done-line "done 2 -- the lead sets the card Done" "$(printf '%s\n' "$out" | tail -n1)"
out="$(bash "$MT" run "$W3" 3 --approved 2026-12-01T09:10Z 2>&1)"; rc=$?
ck s1-second-item-exit-0 0 "$rc"
ck s1-second-item-changelog-clash-resolved yes "$(printf '%s\n' "$out" | grep -q '^resolved CHANGELOG.md: kept both' && echo yes || echo no)"
bash "$MT" run "$W4" 4 --approved 2026-12-01T09:20Z >/dev/null 2>&1; ck s1-third-item-exit-0 0 "$?"
ck s3-three-unreleased-entries-before-the-cut "#4 #3 #2" "$(git -C "$ORIGIN" show main:CHANGELOG.md | sed -n 's/^## factory unreleased (\(#[0-9]*\))$/\1/p' | tr '\n' ' ' | sed 's/ $//')"
ck s3-still-one-tag-before-the-cut factory-v1.0.0 "$(tags)"
git -C "$M" tag -d factory-v1.0.0 >/dev/null   # the last release's tag only on origin: the hook fetches it (section 5 step 3)

# refusals of `cut` (section 4): exit 2, nothing done. An unknown subcommand also exits 2: the positive cut below is the pair.
WS="$(settle 9)"
ck s3-settle-worktree-made yes "$([ -d "$WS" ] && [ "$(git -C "$WS" rev-parse --abbrev-ref HEAD)" = settle/9 ] && echo yes || echo no)"
W5="$(item 5 agents/five.md)"
bash "$MT" cut "$WS" 9 2,3,4 >/dev/null 2>&1; ck s7-cut-without-approved-exit-2 2 "$?"
bash "$MT" cut "$WS" 9 --approved t >/dev/null 2>&1; ck s7-cut-wrong-count-exit-2 2 "$?"
bash "$MT" cut "$WS" 9 2,3,4 --approve t >/dev/null 2>&1; ck s7-cut-misspelt-flag-exit-2 2 "$?"
bash "$MT" cut "$WS" x 2,3,4 --approved t >/dev/null 2>&1; ck s7-cut-run-not-a-number-exit-2 2 "$?"
for tk in '2,,3' '2 3' '#2' '2,' ',2' 'a'; do
  bash "$MT" cut "$WS" 9 "$tk" --approved t >/dev/null 2>"$T/cut.err"; rc=$?
  ck "s7-cut-tickets-'$tk'-exit-2" 2 "$rc"
  ck "s7-cut-tickets-'$tk'-stderr" "merge-train: the tickets must be numbers separated by commas" "$(cat "$T/cut.err")"
done
bash "$MT" cut "$M" 9 2,3,4 --approved t >/dev/null 2>&1; ck s7-cut-main-checkout-exit-2 2 "$?"
bash "$MT" cut "$WS" 8 2,3,4 --approved t >/dev/null 2>&1; ck s7-cut-other-settle-branch-exit-2 2 "$?"
bash "$MT" cut "$W5" 5 2,3,4 --approved t >/dev/null 2>&1; ck s7-cut-item-branch-exit-2 2 "$?"
ck s7-refusals-pushed-nothing "" "$(git -C "$ORIGIN" branch --list 'settle/*')"
ck s7-refusals-opened-no-pr 0 "$(grep -c 'settle/' "$GHLOG")"
ck s7-refusals-kept-the-worktree yes "$([ -d "$WS" ] && echo yes || echo no)"

# S3: three merged items, one release
mainbefore="$(git -C "$ORIGIN" rev-parse main)"
out="$(bash "$MT" cut "$WS" 9 2,3,4 --approved 2026-12-01T10:00Z 2>"$T/cut.err")"; rc=$?
ck s3-cut-exit-0 0 "$rc"
ck s3-cut-stdout-lines "rebase ok: settle/9 on origin/main
cut: 1.0.0 -> 1.1.0 (standard work changed), tickets #2 #3 #4
released 9: PR of settle/9 (approved 2026-12-01T10:00Z)
tag factory-v1.1.0
cleaned 9: worktree and branch settle/9 removed
done release 9 -- the lead reports the release" "$out"
ck s3-version-raised-once 1.1.0 "$(mainv)"
ck s3-one-new-tag "factory-v1.0.0 factory-v1.1.0" "$(tags)"
ck s3-tag-on-main "$(git -C "$ORIGIN" rev-parse main)" "$(git -C "$ORIGIN" rev-parse 'factory-v1.1.0^{commit}')"
CL="$(git -C "$ORIGIN" show main:CHANGELOG.md)"
ck s3-one-entry-naming-all-three 1 "$(printf '%s\n' "$CL" | grep -c '^## factory 1\.1\.0 (#2, #3, #4)$')"
ck s3-no-unreleased-heading-left 0 "$(printf '%s\n' "$CL" | grep -c '^## factory unreleased')"
ck s3-two-entries-in-all "## factory 1.1.0 (#2, #3, #4)|## factory 1.0.0 (#1)" "$(printf '%s\n' "$CL" | grep '^## ' | tr '\n' '|' | sed 's/|$//')"
ck s3-intro-kept "# Changelog||intro||" "$(printf '%s\n' "$CL" | sed -n 1,4p | tr '\n' '|')"
E1="$(printf '%s\n' "$CL" | awk '/^## factory 1\.1\.0 /{f=1;next} /^## /{f=0} f')"
ck s3-release-line 'Release: `1.1.0`, a **minor** release cut at the close of run #9 (standard work changed).' "$(printf '%s\n' "$E1" | grep '^Release:')"
ck s3-ticket-parts-in-file-order "### #4|### #3|### #2" "$(printf '%s\n' "$E1" | grep '^### ' | tr '\n' '|' | sed 's/|$//')"
body_of() { case "$1" in 2) echo 'two.md is new.' ;; 3) echo 's3.sh prints its lines in order.' ;; 4) echo 's4.sh is new.' ;; esac; }
for n in 2 3 4; do
  want="$(body_of $n)"
  ck "s3-part-#$n-keeps-its-body" "$want" "$(printf '%s\n' "$E1" | awk -v h="### #$n" '$0==h{f=1;next} /^### /{f=0} f&&NF' | grep -v '^Fingerprints')"
done
ck s3-old-entry-unchanged "old" "$(printf '%s\n' "$CL" | awk '/^## factory 1\.0\.0 /{f=1;next} f&&NF')"
fpl="$(printf '%s\n' "$E1" | grep '^Fingerprints')"
ck s3-fingerprints-line-form yes "$(printf '%s\n' "$fpl" | grep -Eq '^Fingerprints for this release, from `plugins/factory/scripts/fingerprint\.sh plugins/factory` on [0-9]{4}-[0-9]{2}-[0-9]{2}: standard `[0-9a-f]{64}`, tooling `[0-9a-f]{64}`\.$' && echo yes || echo no)"
git -C "$M" pull -q 2>/dev/null
fp="$(bash "$M/plugins/factory/scripts/fingerprint.sh" "$M/plugins/factory" 2>/dev/null)"
ck s3-fingerprints-are-the-released-plugins "standard \`$(printf '%s\n' "$fp" | sed -n 's/^standard: //p')\`, tooling \`$(printf '%s\n' "$fp" | sed -n 's/^tooling: //p')\`." "$(printf '%s\n' "$fpl" | sed 's/.*: standard/standard/')"
rel_sha="$(git -C "$ORIGIN" log --format='%H %s' "$mainbefore..main" | awk '$2=="#9" && $3=="factory:" {print $1}')"
ck s3-one-release-commit "#9 factory: release 1.1.0 (run #9)" "$(git -C "$ORIGIN" log --format=%s "$mainbefore..main" | grep -v '^Merge ')"
ck s3-release-commit-holds-manifest-and-changelog "CHANGELOG.md plugins/factory/.claude-plugin/plugin.json" "$(git -C "$ORIGIN" show --name-only --format= "$rel_sha" | sort | tr '\n' ' ' | sed 's/ $//')"
ck s3-one-pr-created 1 "$(grep -c '^pr create' "$GHLOG")"
ck s3-pr-base-and-head yes "$(grep '^pr create' "$GHLOG" | grep -F -- '--base main' | grep -qF -- '--head settle/9' && echo yes || echo no)"
ck s3-pr-title yes "$(grep '^pr create' "$GHLOG" | grep -qF '#9 release' && echo yes || echo no)"
ck s3-pr-merged "pr merge settle/9 --merge" "$(grep '^pr merge settle/' "$GHLOG")"
ck s3-worktree-removed no "$([ -e "$WS" ] && echo yes || echo no)"
ck s3-branch-removed-local "" "$(git -C "$M" branch --list settle/9)"
ck s3-branch-removed-remote "" "$(git -C "$ORIGIN" branch --list settle/9)"
ck s3-open-item-untouched yes "$([ -d "$W5" ] && [ -n "$(git -C "$M" branch --list item/5)" ] && echo yes || echo no)"

# S5: nothing changed since the last release
WS="$(settle 9)"
out="$(bash "$MT" cut "$WS" 9 5 --approved 2026-12-01T11:00Z 2>/dev/null)"; rc=$?
ck s5-nothing-to-release-exit-0 0 "$rc"
ck s5-nothing-to-release-lines "rebase ok: settle/9 on origin/main
cut: no factory change since factory-v1.1.0; nothing to release
nothing to release for run #9
done release 9 -- nothing to release" "$out"
ck s5-no-pr 1 "$(grep -c '^pr create' "$GHLOG")"
ck s5-no-new-tag "factory-v1.0.0 factory-v1.1.0" "$(tags)"
ck s5-worktree-removed no "$([ -e "$WS" ] && echo yes || echo no)"
ck s5-branch-removed "" "$(git -C "$M" branch --list settle/9)"
ck s5-nothing-pushed "" "$(git -C "$ORIGIN" branch --list 'settle/*')"

# ---------------------------------------------------------------- fixture B: release: per-run written out; a stopped run
mkrepo b 'factory-state: 2\n\nrelease-hook: scripts/release.sh\n\nrelease: per-run\n'
W2="$(item 2 agents/two.md)"; bash "$MT" run "$W2" 2 --approved t2 >/dev/null 2>&1
W3="$(item 3 scripts/s3.sh)"; bash "$MT" run "$W3" 3 --approved t3 >/dev/null 2>&1
W4="$(NOCL=1 item 4 scripts/s4.sh)"   # the third item is still in flight when the run stops
ck s4-two-of-three-merged "yes yes no" "$(merged item/2) $(merged item/3) $(merged item/4)"
WS="$(settle 9)"
out="$(bash "$MT" cut "$WS" 9 2,3 --approved 2026-12-01T12:00Z 2>/dev/null)"; rc=$?
ck s4-stopped-run-releases-exit-0 0 "$rc"
ck s4-cut-line "cut: 1.0.0 -> 1.1.0 (standard work changed), tickets #2 #3" "$(printf '%s\n' "$out" | grep '^cut:')"
ck s4-last-line "done release 9 -- the lead reports the release" "$(printf '%s\n' "$out" | tail -n1)"
CL="$(git -C "$ORIGIN" show main:CHANGELOG.md)"
ck s4-one-entry-naming-both 1 "$(printf '%s\n' "$CL" | grep -c '^## factory 1\.1\.0 (#2, #3)$')"
ck s4-no-unreleased-heading 0 "$(printf '%s\n' "$CL" | grep -c '^## factory unreleased')"
ck s4-version-and-tag "1.1.0 factory-v1.0.0 factory-v1.1.0" "$(mainv) $(tags)"
ck s4-item-in-flight-kept yes "$([ -d "$W4" ] && [ -n "$(git -C "$M" branch --list item/4)" ] && echo yes || echo no)"

# S7, section 5: the hook's problems stop the cut with exit 4, nothing pushed, the worktree kept
bash "$MT" run "$W4" 4 --approved t4 >/dev/null 2>&1; ck s7-per-run-item-without-entry-merges 0 "$?"   # no check at an item's merge under per-run
WS="$(settle 9)"; mb="$(git -C "$ORIGIN" rev-parse main)"; npr="$(grep -c '^pr create' "$GHLOG")"
out="$(bash "$MT" cut "$WS" 9 4 --approved t 2>/dev/null)"; rc=$?
ck s7-no-unreleased-entry-exit-4 4 "$rc"
ck s7-no-unreleased-entry-line yes "$(printf '%s\n' "$out" | grep -q "^changelog: no '## factory unreleased (#.*)' entry in CHANGELOG.md; the docs-writer adds one per item\$" && echo yes || echo no)"
ck s7-no-unreleased-entry-nothing-pushed "$mb  $npr" "$(git -C "$ORIGIN" rev-parse main) $(git -C "$ORIGIN" branch --list 'settle/*') $(grep -c '^pr create' "$GHLOG")"
ck s7-no-unreleased-entry-worktree-kept yes "$([ -d "$WS" ] && echo yes || echo no)"
ck s7-no-unreleased-entry-no-done-line 0 "$(printf '%s\n' "$out" | grep -c '^done ')"
# the hook's own refusals (section 5 step 1), run directly on the kept worktree
bash "$WS/scripts/release.sh" cut "$WS" x origin/main 4 >/dev/null 2>&1; ck s7-hook-cut-run-not-a-number-exit-2 2 "$?"
bash "$WS/scripts/release.sh" cut "$WS" 9 origin/main 4,x >/dev/null 2>&1; ck s7-hook-cut-bad-tickets-exit-2 2 "$?"
git -C "$M" worktree remove --force "$WS"; git -C "$M" branch -D settle/9 >/dev/null 2>&1
# no tag of the last release, locally or on origin
git -C "$M" tag -d factory-v1.1.0 >/dev/null; git -C "$M" push -q origin :refs/tags/factory-v1.1.0
WS="$(settle 9)"
out="$(bash "$MT" cut "$WS" 9 4 --approved t 2>/dev/null)"; rc=$?
ck s7-no-tag-exit-4 4 "$rc"
ck s7-no-tag-line yes "$(printf '%s\n' "$out" | grep -qxF 'cut: no tag factory-v1.1.0; cannot tell what is unreleased' && echo yes || echo no)"
ck s7-no-tag-nothing-pushed "$mb " "$(git -C "$ORIGIN" rev-parse main) $(git -C "$ORIGIN" branch --list 'settle/*')"
ck s7-no-tag-worktree-kept yes "$([ -d "$WS" ] && echo yes || echo no)"
git -C "$M" worktree remove --force "$WS"; git -C "$M" branch -D settle/9 >/dev/null 2>&1

# S6: under per-item the cut has nothing to do
( cd "$M" && git pull -q && printf 'factory-state: 2\n\nrelease-hook: scripts/release.sh\n\nrelease: per-item\n' >docs/agents/factory.md && git commit -qam "per-item" && git push -q origin main )
WS="$(settle 9)"; npr="$(grep -c '^pr create' "$GHLOG")"
out="$(bash "$MT" cut "$WS" 9 4 --approved t 2>/dev/null)"; rc=$?
ck s6-per-item-cut-exit-0 0 "$rc"
ck s6-per-item-cut-lines "rebase ok: settle/9 on origin/main
$PIL
nothing to release for run #9
done release 9 -- nothing to release" "$out"
ck s6-per-item-no-pr "$npr" "$(grep -c '^pr create' "$GHLOG")"
ck s6-per-item-worktree-removed no "$([ -e "$WS" ] && echo yes || echo no)"

has s4-header-usage-names-cut "$MT" 'cut <worktree> <run> <tickets> --approved <time>'
ck s5-hook-header-names-cut yes "$(sed -n '1,/^here=/p' "$REPO/scripts/release.sh" | grep -q 'cut' && echo yes || echo no)"

# ---------------------------------------------------------------- fixture C: a hook that logs its calls (contract section 4 steps 2, 2a, 3a, 3b; S11 to S15)
# scripts/h.sh appends its arguments to $HOOKLOG; its cut makes $HOOKCOMMITS commits (default 1) on the worktree's branch.
hookrepo() { # hookrepo <name> <factory.md content>
  mkrepo "$1" "$2"
  ( cd "$M" || exit 1
    cat >scripts/h.sh <<'HK'
printf '%s\n' "$*" >>"$HOOKLOG"
if [ "$1" = cut ]; then
  i=0; while [ "$i" -lt "${HOOKCOMMITS:-1}" ]; do i=$((i + 1)); echo "release $i" >>rel.txt; git add rel.txt; git commit -qm "#$3 release part $i"; done
  echo "cut: the fixture hook made ${HOOKCOMMITS:-1} commits"
fi
exit 0
HK
    git add -A && git commit -qm hook && git push -q origin main )
  HOOKLOG="$T/$1.hooklog"; export HOOKLOG; : >"$HOOKLOG"
}
cuts() { grep -c '^cut ' "$HOOKLOG"; }
drop() { git -C "$M" worktree remove --force "$1" 2>/dev/null; git -C "$M" branch -D "settle/$2" >/dev/null 2>&1; }
foreign() { ( cd "$1" && echo unreviewed >foreign.txt && git add foreign.txt && git commit -qm "unreviewed" ); }

# S11 (security M1): a settle branch that already holds a commit is refused before the hook (per-run, then per-item)
for mode in per-run per-item; do
  hookrepo "c-$mode" "factory-state: 2\n\nrelease-hook: scripts/h.sh\n\nrelease: $mode\n"
  WS="$(settle 9)"; foreign "$WS"; mb="$(git -C "$ORIGIN" rev-parse main)"
  out="$(bash "$MT" cut "$WS" 9 2 --approved T 2>/dev/null)"; rc=$?
  ck "s11-$mode-held-commit-exit-4" 4 "$rc"
  ck "s11-$mode-held-commit-line" "release refused: settle/9 holds 1 commits beyond origin/main; the release is cut only on a fresh settle worktree -- worktree kept: $WS" "$(printf '%s\n' "$out" | grep '^release refused')"
  ck "s11-$mode-hook-not-run" 0 "$(cuts)"
  ck "s11-$mode-no-pr-call" 0 "$(grep -cE '^pr (create|merge)' "$GHLOG")"
  ck "s11-$mode-nothing-pushed" "$mb " "$(git -C "$ORIGIN" rev-parse main) $(git -C "$ORIGIN" branch --list 'settle/*')"
  ck "s11-$mode-worktree-and-branch-kept" yes "$([ -d "$WS" ] && [ -n "$(git -C "$M" branch --list settle/9)" ] && echo yes || echo no)"
done

# S12 (security M1): a hook whose cut makes two commits is refused after the hook; nothing pushed (fixture c-per-run)
hookrepo c 'factory-state: 2\n\nrelease-hook: scripts/h.sh\n'
WS="$(settle 9)"; mb="$(git -C "$ORIGIN" rev-parse main)"
out="$(HOOKCOMMITS=2 bash "$MT" cut "$WS" 9 2 --approved T 2>/dev/null)"; rc=$?
ck s12-two-hook-commits-exit-4 4 "$rc"
ck s12-two-hook-commits-line "release refused: the release hook made 2 commits; one release commit is allowed -- worktree kept: $WS" "$(printf '%s\n' "$out" | grep '^release refused')"
ck s12-no-pr-call 0 "$(grep -cE '^pr (create|merge)' "$GHLOG")"
ck s12-nothing-pushed "$mb " "$(git -C "$ORIGIN" rev-parse main) $(git -C "$ORIGIN" branch --list 'settle/*')"
ck s12-worktree-kept yes "$([ -d "$WS" ] && echo yes || echo no)"
drop "$WS" 9

# S14 (recovery): gh pr merge fails (exit 5); the same cut again on the same worktree is refused by step 2, the hook not run again
WS="$(settle 9)"; : >"$HOOKLOG"
GHFAIL=merge bash "$MT" cut "$WS" 9 2 --approved T >/dev/null 2>&1; ck s14-merge-fails-exit-5 5 "$?"
ck s14-worktree-and-branch-kept yes "$([ -d "$WS" ] && [ -n "$(git -C "$M" branch --list settle/9)" ] && echo yes || echo no)"
out="$(bash "$MT" cut "$WS" 9 2 --approved T 2>/dev/null)"; rc=$?
ck s14-rerun-refused-exit-4 4 "$rc"
ck s14-rerun-refused-by-step-2 yes "$(printf '%s\n' "$out" | grep -q '^release refused: settle/9 holds 1 commits beyond origin/main; ' && echo yes || echo no)"
ck s14-hook-ran-once 1 "$(cuts)"
ck s14-one-merge-call 1 "$(grep -c '^pr merge' "$GHLOG")"
has s14-release-md-fresh-settle-worktree "$REL" 'fresh settle worktree'

# S13 (security M2): nothing to release while a remote settle/9 holds a commit that is not the cut's: only local clean-up
drop "$WS" 9; git -C "$M" push -q origin --delete settle/9 2>/dev/null
git -C "$M" fetch -q origin main
fc="$(git -C "$M" commit-tree 'origin/main^{tree}' -p origin/main -m 'the settle round, PR open')"
git -C "$M" push -q origin "$fc:refs/heads/settle/9"
rs="$(git -C "$ORIGIN" rev-parse --verify -q refs/heads/settle/9)"
ck s13-remote-settle-holds-a-commit yes "$([ -n "$rs" ] && [ "$rs" != "$(git -C "$ORIGIN" rev-parse main)" ] && echo yes || echo no)"
WS="$(settle 9)"
ck s13-local-settle-fresh-from-origin-main 0 "$(git -C "$WS" rev-list --count origin/main..HEAD 2>/dev/null || echo x)"
out="$(HOOKCOMMITS=0 bash "$MT" cut "$WS" 9 2 --approved T 2>/dev/null)"; rc=$?
ck s13-nothing-to-release-exit-0 0 "$rc"
ck s13-done-line "done release 9 -- nothing to release" "$(printf '%s\n' "$out" | tail -n1)"
ck s13-worktree-and-local-branch-gone "no " "$([ -e "$WS" ] && echo yes || echo no) $(git -C "$M" branch --list settle/9)"
ck s13-remote-settle-untouched "$rs" "$(git -C "$ORIGIN" rev-parse --verify -q refs/heads/settle/9)"

# S15 (QA F1): an empty ticket list exits 0 with its line; the hook is not run
WS="$(settle 9)"; : >"$HOOKLOG"
out="$(bash "$MT" cut "$WS" 9 "" --approved T 2>/dev/null)"; rc=$?
ck s15-empty-tickets-exit-0 0 "$rc"
ck s15-empty-tickets-lines "rebase ok: settle/9 on origin/main
cut: no ticket left after the interim releases; nothing to cut
nothing to release for run #9
done release 9 -- nothing to release" "$out"
ck s15-hook-not-run 0 "$(cuts)"
ck s15-worktree-and-local-branch-gone "no " "$([ -e "$WS" ] && echo yes || echo no) $(git -C "$M" branch --list settle/9)"
has s15-release-md-every-ticket-interim "$REL" 'every ticket went out in an interim release'

# control: the fixture hook's one commit is released (the fixture is sound; pushes only to the fixture's bare origin)
drop "$WS" 9; git -C "$M" push -q origin --delete settle/9 2>/dev/null
WS="$(settle 9)"; : >"$GHLOG"
out="$(bash "$MT" cut "$WS" 9 2 --approved T 2>/dev/null)"; rc=$?
ck s12-control-one-hook-commit-released 0 "$rc"
ck s12-control-done-line "done release 9 -- the lead reports the release" "$(printf '%s\n' "$out" | tail -n1)"
ck s12-control-one-release-commit-merged "#9 release part 1" "$(git -C "$ORIGIN" log --format=%s main^1..main^2 2>/dev/null)"

# ============================================================ section 7: the interim-release field
body() { printf '# Map\n\n## Factory run\n\n- started: 2026-12-01T09:00:00Z\n- closed in this run: #350 https://x, #352 https://x, #353 https://x\n%s\n\n## Other\n\n- interim releases: 9.9.9 #1 (not this section)\n' "$1" >"$T/body.md"; }
body '- interim releases: 3.14.1 #350 (urgent fix of the merge gate); 3.14.2 #352 #353 (the person asked for it)'
out="$(bash "$RS" interim-releases "$T/body.md" 2>/dev/null)"; rc=$?
ck s8-example-exit-0 0 "$rc"
ck s8-example-two-entries "3.14.1 #350 (urgent fix of the merge gate)
3.14.2 #352 #353 (the person asked for it)" "$out"
body '- interim releases: none'
out="$(bash "$RS" interim-releases "$T/body.md" 2>/dev/null)"; rc=$?
ck s8-none-prints-nothing "0 " "$rc $out"
body '- interim releases: 3.14.1 #350 (fine); 3.14.2 $(touch-me) #352'
out="$(bash "$RS" interim-releases "$T/body.md" 2>"$T/rs.err")"; rc=$?
ck s8-bad-entry-exit-2 2 "$rc"; ck s8-bad-entry-stdout-empty "" "$out"
ck s8-bad-entry-stderr "run-state: interim releases entry 2 is not in its format" "$(cat "$T/rs.err")"
ck s8-bad-entry-not-echoed 0 "$(grep -c 'touch-me' "$T/rs.err")"
body '- interim releases: 3.14.1 #350 (reason; with a semicolon)'
bash "$RS" interim-releases "$T/body.md" >/dev/null 2>&1; ck s8-reason-with-semicolon-refused 2 "$?"
body '- interim releases: 3.14.1 (no ticket)'
bash "$RS" interim-releases "$T/body.md" >/dev/null 2>&1; ck s8-entry-without-ticket-refused 2 "$?"
body ''
bash "$RS" interim-releases "$T/body.md" >/dev/null 2>&1; ck s8-no-line-exit-3 3 "$?"
printf '# Map\n\nno section\n' >"$T/body.md"
bash "$RS" interim-releases "$T/body.md" >/dev/null 2>&1; ck s8-no-section-exit-1 1 "$?"
printf '# Map\n\nFactory run: moved to #46\n' >"$T/body.md"
bash "$RS" interim-releases "$T/body.md" >/dev/null 2>&1; ck s8-moved-exit-4 4 "$?"
printf '# Map\n\n## Factory run\n\n- started: x\n- A3: https://x/1\n' >"$T/b0.md"
bash "$RS" start "$T/b0.md" --a3 https://x/1 --now 2026-12-01T09:00:00Z >"$T/b0.out" 2>/dev/null; rc=$?
ck s8-start-writes-no-interim-line "0 yes 0" "$rc $(grep -q '^- closed in this run: none$' "$T/b0.out" && echo yes || echo no) $(grep -c 'interim releases' "$T/b0.out")"
has s8-header-names-interim-releases "$RS" 'interim-releases'

# ============================================================ section 9: setup (template, skill, board.sh finish)
O="$(bash "$FC" release "$TPL" 2>/dev/null)"; R=$?
ck s9-template-reads-per-run "per-run 0" "$O $R"
ck s9-template-one-release-line "release: per-run" "$(grep '^release:' "$TPL")"
ck s9-template-release-mode-after-release-hook yes "$(awk '/^## /{h[++n]=$0} END{for(i=1;i<n;i++) if (h[i]=="## Release hook" && h[i+1]=="## Release mode") {print "yes"; exit} print "no"}' "$TPL")"
has s9-template-phase-list-has-cut "$TPL" '`check`, `resolve`, `prepare`, `tag`, `cut`'
has s9-template-per-run-default "$TPL" 'the default, and the same as no line'
has s9-template-no-merge-runs-check "$TPL" 'at no merge'
has s9-skill-names-the-section "$SKL" '## Release mode'
has s9-skill-tells-about-cut "$SKL" 'needs a cut phase'

# ============================================================ sections 6, 8, 10, 11, 12: one key phrase per rule
ck s6-release-md-title "# Run skill: the release (step 9.3a and an interim release)" "$(sed -n 1p "$REL" 2>/dev/null)"
ck s6-release-md-line-2-blank "" "$(sed -n 2p "$REL" 2>/dev/null)"
ck s6-release-md-trigger yes "$(sed -n 3p "$REL" 2>/dev/null | grep -qF 'Read this at step 9.3a of the run close, and when you cut an interim release during a run.' && echo yes || echo no)"
ck s6-release-md-plugin-root-not-substituted yes "$(sed -n 3p "$REL" 2>/dev/null | grep -qF 'is not substituted' && sed -n 3p "$REL" | grep -qF 'Plugin root:' && echo yes || echo no)"
ck s6-release-md-names-no-run-reference 0 "$(grep -c 'references/run-' "$REL" 2>/dev/null)"
for p in 'per-run is the default' 'every merge was released' 'no release hook' 'nothing merged in this run' 'after the settle merge' \
  'minus the tickets of the interim releases' 'cut, merge and tag it?' 'declined by the person' 'a role task for the integrator' \
  'done release' 'only the version and the changelog' 'A stopped run releases' 'interim release'; do
  has "s6-release-md-'$p'" "$REL" "$p"
done
has s6-run-close-3a-line "$RCR" '3a. **The release** (`references/release.md`)'
has s4-run-close-stopped-run "$RCR" 'A stopped run that reaches this step releases too'
ck s6-run-close-3a-between-3-and-4 yes "$(awk '/^3\. \*\*The settle round\*\*/{a=NR} /^3a\. \*\*The release\*\*/{b=NR} /^4\. \*\*The feedback offer/{c=NR} END{print (a && b == a + 1 && c == b + 1) ? "yes" : "no"}' "$RCR")"
has s8-integrator-description "$AG" "(rebase, ADR number, the project's release step, merge, clean-up), and at the run close to cut the run's release"
has s8-integrator-per-run-line "$AG" "$PRL"
ck s8-integrator-release-section-after-merge-train yes "$(awk '/^## /{h[++n]=$0} END{for(i=1;i<n;i++) if (h[i]=="## Merge train" && h[i+1]=="## The run'"'"'s release") {print "yes"; exit} print "no"}' "$AG")"
has s8-integrator-runs-cut "$AG" 'merge-train.sh" cut <worktree> <run> <tickets> --approved <time>'
has s8-integrator-done-item "$AG" "The run's release, when briefed"
FM="$REPO/docs/agents/factory.md"
ck s10-this-repo-is-per-run "per-run" "$(bash "$FC" release "$FM" 2>&1)"
ck s10-this-repo-release-mode-section 1 "$(grep -c '^## Release mode$' "$FM")"
has s10-this-repo-unreleased-entry-form "$FM" '## factory unreleased (#<id>)'
has s11-protocol-integrator-line "$PROTO" "for a slice or the run's release the lead marks approved"
has s11-protocol-messages-exception "$PROTO" "The one exception to never the map is the integrator's role task for a release of the run"
has s11-template-t-link "$OPS" "the run ticket for the integrator's release task"
has s11-repo-tracker-doc-t-link "$REPO/docs/agents/issue-tracker.md" "the run ticket for the integrator's release task"
ck s12-adr-0027-accepted "status: accepted" "$(sed -n 2p "$REPO/docs/adr/0027-a-project-releases-once-per-run-by-default.md")"

# ============================================================ section 9: board.sh finish writes the line once and keeps a value
. "$(dirname "$0")/lib64.sh"
fake_setup
board_load "$FX64/board-v1.json"; rm -rf "$SD"; bsa apply --yes >/dev/null; bsa apply --yes --views-confirmed >/dev/null
fin() { bash "$BOARD_SH" finish --owner fixt --project 77 --project-id PVT_fixture01 --views-confirmed --factory-md "$1" --tracker-md "$2" >/dev/null 2>&1; }
cp "$FX64/factory-1x.md" "$T/f9.md"; cp "$FX64/tracker-1x.md" "$T/t9.md"
fin "$T/f9.md" "$T/t9.md"; ck s9-finish-exit-0 0 "$?"
ck s9-finish-adds-per-run "per-run" "$(bash "$FC" release "$T/f9.md" 2>&1)"
ck s9-finish-section-once 1 "$(grep -c '^## Release mode$' "$T/f9.md")"
ck s9-finish-one-release-line "release: per-run" "$(grep '^release:' "$T/f9.md")"
cp "$T/f9.md" "$T/f9.once"; fin "$T/f9.md" "$T/t9.md"
ck s9-finish-twice-identical 0 "$(cmp -s "$T/f9.md" "$T/f9.once" && echo 0 || echo 1)"
cp "$FX64/factory-1x.md" "$T/f10.md"; printf '\n## Release mode\n\nrelease: per-item\n' >>"$T/f10.md"; cp "$FX64/tracker-1x.md" "$T/t10.md"
fin "$T/f10.md" "$T/t10.md"
ck s9-finish-keeps-per-item "per-item" "$(bash "$FC" release "$T/f10.md" 2>&1)"
ck s9-finish-no-second-section "1 1" "$(grep -c '^## Release mode$' "$T/f10.md") $(grep -c '^release:' "$T/f10.md")"
has s9-board-header-names-release-mode "$BOARD_SH" 'Release mode'
done_
