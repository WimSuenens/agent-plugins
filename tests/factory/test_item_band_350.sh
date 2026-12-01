#!/bin/bash
# #350 (ADR 0029): each item is sized on its own, and a light item runs lean.
# Contracts 350-item-band (plan-check.sh item, the role path of a light item, references/item-band.md, run-roles.md *Item band*, the file-task brief,
# the f<NN> ledger row, the short record, ADR and glossary), 350-merge-gate (a light item merges on the gate, a standard item or a gate run without
# --plan pauses; examples M1 to M8; router step 8.1 and run-roles.md *Proof per artefact kind*) and 350-router-items (the router's shared words, the
# board's `Kind` option `item`, the setup text). Written before the build. Plans, tables, ledgers and verdicts are fixtures (fixtures/items350/).
# Exact lines are asserted where a script prints them or the contract gives the exact text; item-band.md is checked by its headings and one key
# phrase per part only (research #343). Round 3 (security SEC-1 to SEC-4, code review): plan-check.sh item fails closed, the gate's full plan check
# (M9 to M14), the plan file of 5.1 run against a fake gh, the exact file-task brief checks, the item's path list (5.2), items.md section 12.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
PC="$PLUGIN/scripts/plan-check.sh"
MG="$PLUGIN/scripts/merge-gate.sh"
FS="$PLUGIN/scripts/flow-size.sh"
LG="$PLUGIN/scripts/ledger.sh"
AD="$PLUGIN/scripts/andon-detect.sh"
IB="$PLUGIN/references/item-band.md"
RR="$PLUGIN/references/run-roles.md"
PROTO="$PLUGIN/references/protocol.md"
HS="$PLUGIN/references/hansei.md"
SETUP="$PLUGIN/skills/setup-factory-skill/SKILL.md"
ASSET="$PLUGIN/skills/setup-factory-skill/assets/factory.md"
ROUTER="$RUN_ROUTER"
FX="$REPO/tests/factory/fixtures/items350"
BASE=c40138a   # main before #350: the plain plan-check.sh forms must print what they printed there
cd "$T" || exit 1
yn() { if "$@"; then echo yes; else echo no; fi; }
nl_() { printf '%s\n' "$@"; }

# ---------- S1: plan-check.sh item (contract 350-item-band section 3) ----------
L="$FX/light.md"
item() { out="$(bash "$PC" item "$@" 2>"$T/pc.err")"; rc=$?; }
variant() { sed "$1" "$L" >"$T/$2"; }   # variant <sed program> <name>: the worked example with one line changed
item "$L"
ck s1-light-line "item: light (band Light)" "$out"; ck s1-light-exit 0 "$rc"; ck s1-light-no-stderr "" "$(cat "$T/pc.err")"
variant 's/^- band: Light$/- band: Normal/' normal.md
item "$T/normal.md"; ck s1-normal-line "item: standard (band Normal; the lightest is Light)" "$out"; ck s1-normal-exit 0 "$rc"
variant 's/^- role path: .*/- role path: architect, developer, qa-engineer, runtime-proof/' arch.md
item "$T/arch.md"; ck s1-architect-line "item: standard (band Light, but its role path names architect)" "$out"; ck s1-architect-exit 0 "$rc"
variant '/^- bands:/d' nobands.md
item "$T/nobands.md"; ck s1-no-bands-line "item: standard (the plan has no band or bands line)" "$out"; ck s1-no-bands-exit 0 "$rc"
variant '/^- band:/d' noband.md
item "$T/noband.md"; ck s1-no-band-line "item: standard (the plan has no band or bands line)" "$out"
variant 's/^- band: Light$/- band: Li ght/' spaced.md
item "$T/spaced.md"; ck s1-band-not-a-name-line "item: standard (the plan's band is not a name)" "$out"; ck s1-band-not-a-name-exit 0 "$rc"
variant 's/^- bands: .*/- bands: L!ght 0 to 2, Normal 3 to 6/; s/^- band: Light$/- band: L!ght/' badfirst.md
item "$T/badfirst.md"; ck s1-first-band-not-a-name-line "item: standard (the plan's band is not a name)" "$out"
variant 's/^- role path: .*/- role path: developer, qa-engineer, runtime-proof, security-reviewer, docs-writer/' secdocs.md
item "$T/secdocs.md"; ck s1-security-and-docs-stay-light "item: light (band Light)" "$out"
# the three roles in the order product-owner, architect, devops: the first of them is named
variant 's/^- role path: .*/- role path: product-owner, architect, devops, developer, qa-engineer, runtime-proof/' po.md
item "$T/po.md"; ck s1-first-of-three-named "item: standard (band Light, but its role path names product-owner)" "$out"
variant 's/^- role path: .*/- role path: devops, developer, qa-engineer, runtime-proof/' devops.md
item "$T/devops.md"; ck s1-devops-named "item: standard (band Light, but its role path names devops)" "$out"
# round 3 (security SEC-2): it fails closed. A role part is matched whole and must be one of the eight roles: `architecture-notes` is none
variant 's/^- role path: .*/- role path: developer, qa-engineer, runtime-proof, architecture-notes/' archsub.md
item "$T/archsub.md"; ck s1-role-matched-whole "item: standard (its role path is not a list of roles)" "$out"
# no role path line reads standard (round 1 read it as naming none of the three)
variant '/^- role path:/d' norole.md
item "$T/norole.md"; ck s1-no-role-path-is-standard "item: standard (the plan has no role path line)" "$out"; ck s1-no-role-path-exit 0 "$rc"
variant 's/^- role path: .*/- role path:   /' emptyrole.md
item "$T/emptyrole.md"; ck s1-empty-role-path-is-standard "item: standard (the plan has no role path line)" "$out"
# the reviewer's malformed role paths (each read light in round 2's build): case, a parenthesis, a semicolon, prose, an empty part
NLR="item: standard (its role path is not a list of roles)"
n=0
for rp in 'developer, qa-engineer, runtime-proof, Architect' 'architect (contracts), developer, qa-engineer, runtime-proof' 'developer; architect' \
          'developer and devops' 'developer, qa-engineer, runtime-proof,' 'developer, , qa-engineer, runtime-proof' 'developer, qa-engineer, runtime-proof, DevOps'; do
  n=$((n + 1)); sed "s/^- role path: .*/- role path: $rp/" "$L" >"$T/rp$n.md"
  item "$T/rp$n.md"; ck "s1-not-a-list-of-roles-[$rp]" "$NLR" "$out"; ck "s1-not-a-list-of-roles-exit-[$rp]" 0 "$rc"
done
# the output quotes no role part from the plan (only a band that passed the name pattern and one of the three fixed names)
sed 's/^- role path: .*/- role path: developer, qa-engineer, runtime-proof, evil-text/' "$L" >"$T/evil.md"; item "$T/evil.md"
ck s1-output-quotes-no-role-part 0 "$(printf '%s\n' "$out" | grep -c 'evil')"
# a further line of band, bands or role path reads standard, naming the first field (in the order band, bands, role path) that repeats
{ cat "$L"; echo "- role path: architect"; } >"$T/tworole.md"; item "$T/tworole.md"; ck s1-second-role-path-line "item: standard (the plan has more than one role path line)" "$out"
{ cat "$L"; echo "- bands: Light 0 to 9"; } >"$T/twobands.md"; item "$T/twobands.md"; ck s1-second-bands-line "item: standard (the plan has more than one bands line)" "$out"
{ cat "$L"; echo "- role path: developer"; echo "- bands: Light 0 to 9"; echo "- band: Light"; } >"$T/threerep.md"; item "$T/threerep.md"
ck s1-repeat-names-band-first "item: standard (the plan has more than one band line)" "$out"
{ cat "$L"; echo "- role path: developer"; echo "- bands: Light 0 to 9"; } >"$T/tworep.md"; item "$T/tworep.md"
ck s1-repeat-names-bands-before-role-path "item: standard (the plan has more than one bands line)" "$out"
# a repeated line is refused before a missing one: two band lines and no role path line
{ sed '/^- role path:/d' "$L"; echo "- band: Light"; } >"$T/repmiss.md"; item "$T/repmiss.md"; ck s1-repeat-before-missing "item: standard (the plan has more than one band line)" "$out"
# an empty file: no plan comment by the Lead matched (section 5.1)
: >"$T/empty.md"; item "$T/empty.md"; ck s1-empty-file-line "item: standard (the plan has no band or bands line)" "$out"; ck s1-empty-file-exit 0 "$rc"
# carriage returns stripped, outer spaces trimmed
sed 's/$/\r/' "$L" >"$T/crlf.md"; item "$T/crlf.md"; ck s1-crlf-plan-is-light "item: light (band Light)" "$out"
variant 's/^- band: Light$/- band:    Light   /' spaces.md
item "$T/spaces.md"; ck s1-outer-spaces-trimmed "item: light (band Light)" "$out"
# the first band, `band` then `bands`, as in the later Heavy band names
variant 's/^- bands: .*/- bands: Tiny 0 to 1, Light 2 to 4, Heavy 5 or more/' tiny.md
item "$T/tiny.md"; ck s1-lightest-is-the-first-of-bands "item: standard (band Light; the lightest is Tiny)" "$out"
# a second `- band:` line reads standard (round 3; round 1 read the first one)
{ cat "$L"; echo "- band: Normal"; } >"$T/twoband.md"; item "$T/twoband.md"; ck s1-second-band-line "item: standard (the plan has more than one band line)" "$out"
{ cat "$L"; echo "- band: Light"; } >"$T/twoband2.md"; item "$T/twoband2.md"; ck s1-second-band-line-same-value "item: standard (the plan has more than one band line)" "$out"
# `- bands:` is not a `- band:` line (a line counts when it starts with that text, colon included)
ck s1-bands-is-not-a-band-line "item: light (band Light)" "$(bash "$PC" item "$L")"
# the same file twice gives the same line
ck s1-same-file-same-line "$(bash "$PC" item "$L")" "$(bash "$PC" item "$L")"
# usage: exit 2, usage on stderr, nothing on stdout (paired with the positive checks above: before the build an unknown form also exits 2)
item "$T/does-not-exist.md"; ck s1-missing-file-exit-2 2 "$rc"; ck s1-missing-file-no-stdout "" "$out"
ck s1-missing-file-usage-on-stderr yes "$(yn grep -q 'usage:' "$T/pc.err")"
item; ck s1-no-argument-exit-2 2 "$rc"
item "$L" extra; ck s1-extra-argument-exit-2 2 "$rc"; ck s1-extra-argument-no-stdout "" "$out"
ck s1-usage-names-item-form yes "$(yn grep -qF 'plan-check.sh item <plan file>' "$T/pc.err")"
ck s1-header-names-item-form yes "$(yn grep -q '^#.*plan-check.sh item ' "$PC")"
# T23: the header no longer says it reads only the first lines (round 3 fails closed)
hasnt s1-header-old-first-lines-text-gone "$PC" 'reads only the first band, bands and role path lines'
# the plain and release forms are unchanged, byte for byte, against the script on main before #350
if git -C "$REPO" cat-file -e "$BASE^{commit}" 2>/dev/null; then
  mkdir -p "$T/base" && git -C "$REPO" archive "$BASE" plugins/factory/scripts | tar -x -C "$T/base"
  OPC="$T/base/plugins/factory/scripts/plan-check.sh"
  for p in "$L" "$T/normal.md" "$T/arch.md" "$T/nobands.md"; do
    n="$(basename "$p")"
    ck "s1-plain-form-unchanged-$n" "$(bash "$OPC" "$p" --table "$REPO/docs/agents/factory.md" 2>&1; echo "rc=$?")" "$(bash "$PC" "$p" --table "$REPO/docs/agents/factory.md" 2>&1; echo "rc=$?")"
  done
  ck s1-release-form-unchanged "$(bash "$OPC" release "$L" "$REPO/plugins/factory" 2>&1; echo "rc=$?")" "$(bash "$PC" release "$L" "$REPO/plugins/factory" 2>&1; echo "rc=$?")"
  ck s1-plain-usage-exit-unchanged "$(bash "$OPC" 2>/dev/null; echo "rc=$?")" "$(bash "$PC" 2>/dev/null; echo "rc=$?")"
else
  skip s1-plain-form-unchanged "base commit $BASE not in this checkout"
fi

# ---------- S2: the role path of a light item (contract 350-item-band section 4; flow-size.sh unchanged) ----------
out="$(bash "$FS" --table "$REPO/docs/agents/factory.md" --paths "plugins/x/README.md" 2>&1)"
ck s2-no-trigger-light "$(nl_ 'points: 0' 'band: Light' 'role path: developer, qa-engineer, runtime-proof')" "$(printf '%s\n' "$out" | grep -E '^(points|band|role path):')"
ck s2-no-trigger-no-floor 0 "$(printf '%s\n' "$out" | grep -c '^floor:')"
out="$(bash "$FS" --table "$FX/factory-protected2.md" --paths "contracts/a.md" 2>&1)"
ck s2-protected-2-points-light "$(nl_ 'band: Light' 'role path: developer, qa-engineer, runtime-proof, security-reviewer' 'floor: protected' 'protected: contract contracts/a.md')" \
  "$(printf '%s\n' "$out" | grep -E '^(band|role path|floor|protected):')"
# that plan is light by S1, and security has joined it
variant 's/^- role path: .*/- role path: developer, qa-engineer, runtime-proof, security-reviewer/; s/^- points: 0/- points: 2/' prot.md
item "$T/prot.md"; ck s2-protected-light-item-by-s1 "item: light (band Light)" "$out"
out="$(bash "$FS" --table "$REPO/docs/agents/factory.md" --paths "contracts/a.md" 2>&1)"
ck s2-same-paths-normal-on-this-table "$(nl_ 'points: 3' 'band: Normal')" "$(printf '%s\n' "$out" | grep -E '^(points|band):')"
ck s2-docs-owner-lookup docs-writer "$(bash "$AD" owner "$REPO/docs/agents/factory.md" CHANGELOG.md 2>&1)"
ck s2-docs-owner-lookup-readme docs-writer "$(bash "$AD" owner "$REPO/docs/agents/factory.md" README.md 2>&1)"
ck s2-plugin-path-not-docs developer "$(bash "$AD" owner "$REPO/docs/agents/factory.md" plugins/x/README.md 2>&1)"

# ---------- S3: references/item-band.md (contract 350-item-band section 5) ----------
# 5.1, the plan file (exact): the newest `## Plan` comment by the Lead's own login, saved to a mktemp file in the same Bash call as its reader
PLANCMD="$(cat <<'CMD'
me="$(gh api user --jq .login)"; c="$(gh api "repos/{owner}/{repo}/issues/<id>/comments" --paginate --jq '.[] | select(.user.login == "'"$me"'" and (.body | startswith("## Plan"))) | .id' | tail -n 1)"; p="$(mktemp)"; [ -z "$c" ] || gh api "repos/{owner}/{repo}/issues/comments/$c" --jq .body >"$p"
CMD
)"
# 5.2, the item's path list (exact form)
PATHSBLOCK="$(nl_ '## Paths' '' 'Paths:' '- <path>' 'shared: <none, or the shared paths separated by ", ">')"
if [ -s "$IB" ]; then
  ck s3-title "# Run skill: the item band" "$(sed -n 1p "$IB")"
  heads="$(awk '/^```/{f=!f; next} !f && /^## /' "$IB" | tr '\n' '|')"
  ck s3-headings-in-order '## Sizing an item|## A light item|## File tasks|## The ledger and the record|## The merge|' "$heads"
  ck s3-plugin-root-line yes "$(yn sh -c "sed -n 3p '$IB' | grep -qF 'Plugin root:' && sed -n 3p '$IB' | grep -qF 'is not substituted'")"
  sect() { awk -v n="$1" '/^```/{f=!f} !f && /^## /{on=($0 == "## " n); next} on' "$IB"; }
  head3() { awk '/^## /{exit} {print}' "$IB"; }
  ck s3-trigger-key-phrase yes "$(yn grep -qF 'this file governs' <<<"$(head3)")"
  ck s3-sizing-key-phrase yes "$(yn grep -qF 'plan-check.sh item' <<<"$(sect 'Sizing an item')")"
  ck s3-light-key-phrase yes "$(yn grep -qF 'standing in for contracts' <<<"$(sect 'A light item')")"
  # round 3 (security SEC-1): the item's plan is the newest plan comment by the Lead's own login, saved by the command of 5.1 word for word
  ck s3-sizing-own-login yes "$(yn grep -qE "the Lead's own login|your own login" <<<"$(sect 'Sizing an item')")"
  ck s3-sizing-plan-file-command yes "$(yn grep -qF -- "$PLANCMD" <<<"$(sect 'Sizing an item')")"
  ck s3-merge-same-bash-call yes "$(yn grep -qF 'in the same Bash call as the gate' <<<"$(sect 'The merge')")"
  # round 3 (code review): every brief file of a light item ends with the item's `## Paths` section (5.2), word for word in *A light item*
  ck s3-light-paths-block "$PATHSBLOCK" "$(sect 'A light item' | grep -A4 -xF '## Paths' | head -5)"
  # round 3 (security SEC-4): the spawn prompt's checks are exact, and the brief file carries the path list, checked with paths.sh list
  ft="$(sect 'File tasks')"
  ck s3-file-tasks-subject-exact yes "$(yn grep -qF 'is exactly `#<id> lead: brief <your role> <k>`' <<<"$ft")"
  ck s3-file-tasks-one-file-check yes "$(yn grep -qF 'git show --name-only --format= <sha>' <<<"$ft")"
  ck s3-file-tasks-paths-list-check yes "$(yn grep -qF 'paths.sh list' <<<"$ft")"
  # T19 to T22: the round 2 texts are gone
  for o in 'The newest plan comment on that ticket is the item'"'"'s plan' 'the estimate standing in for contracts' '<estimate file>' 'Its path list is the estimate' \
           'QA'"'"'s diff check reads the estimate file' 'starts with `#<id> lead: brief' '`--plan <the item'"'"'s plan>`' 'by its estimate or by'; do
    hasnt "s3-round2-text-gone: $o" "$IB" "$o"
  done
  ck s3-file-tasks-key-phrase yes "$(yn grep -qF '`work/<id>/NN-brief-<role>.md`' <<<"$(sect 'File tasks')")"
  ck s3-ledger-key-phrase yes "$(yn grep -qF 'f<NN>' <<<"$(sect 'The ledger and the record')")"
  ck s3-merge-key-phrase yes "$(yn grep -qF 'without a plan' <<<"$(sect 'The merge')")"
  ck s3-fences-balance 0 "$(( $(grep -c '^```' "$IB") % 2 ))"
  # no `slice` but the kept heading name *Parallel slices* (350-router-items D5), which the part *A light item* cites
  ck s3-no-slice 0 "$(sed 's/\*Parallel slices\*//g' "$IB" | grep -ci 'slice')"
  ck s3-no-beachhead 0 "$(grep -ci 'beachhead' "$IB")"
  ck s3-no-one-at-a-time 0 "$(grep -ci 'one at a time' "$IB")"
  # no run reference named but run-publish.md, which the part *File tasks* names (350-release section 5, test_work_content_231 row)
  ck s3-names-no-run-reference 0 "$(grep -o 'references/run-[a-z0-9-]*\.md' "$IB" | grep -vcx 'references/run-publish.md')"
  ck s3-no-guard-word 0 "$(grep -cE 'plugins/factory|plugin\.json|CHANGELOG\.md|factory-v|check-bump|release-class|forgotten bump' "$IB")"
  # no home path: test_standard_text.sh path-rule-no-home-path-in-plugin covers every plugin file, item-band.md included
  ck s3-not-a-run-reference yes "$(yn sh -c "! ls '$PLUGIN'/references/run-*.md | grep -q item-band")"
else
  ck s3-item-band-exists yes no
fi

# ---------- P: the item's path list (contract 350-item-band 5.2, round 3 code review): every brief file of a light item ends with `## Paths` ----------
# the section stands in for contracts for skip.sh, the start gate's list and QA's and security's diff check (the worked example of 5.2, run)
PL="$T/pl"; mkdir -p "$PL/work/7"; BF="work/7/03-brief-qa-engineer.md"
printf '<!-- factory:task qa-engineer 1 -->\n\n# Brief: qa-engineer — 7\nGoal: x\n\n## Paths\n\nPaths:\n- plugins/x/a.md\nshared: none\n' >"$PL/$BF"
ck p-list-reads-brief-file "path plugins/x/a.md" "$(cd "$PL" && bash "$PLUGIN/scripts/paths.sh" list "$BF" 2>&1)"
( cd "$PL" && bash "$PLUGIN/scripts/paths.sh" list "$BF" >/dev/null 2>&1 ); ck p-list-exit-0 0 "$?"
out="$(cd "$PL" && printf 'plugins/x/a.md\nplugins/x/b.md\nwork/7/04-result-qa-engineer.md\n' | bash "$PLUGIN/scripts/paths.sh" check --ignore work/7/ "$BF" 2>&1)"; rc=$?
ck p-diff-check-off-list "off-list: plugins/x/b.md" "$out"; ck p-diff-check-exit-1 1 "$rc"
( cd "$PL" && bash "$PLUGIN/scripts/skip.sh" check architect --reason r --plan "$L" "$BF" >/dev/null 2>&1 ); ck p-skip-architect-on-brief-file 0 "$?"
sed 's#^- plugins/x/a.md$#- plugins/x/a.md\n- contracts/a.md#' "$PL/$BF" >"$PL/work/7/04-brief-security-reviewer.md"
( cd "$PL" && bash "$PLUGIN/scripts/skip.sh" check security-reviewer --reason r --plan "$L" work/7/04-brief-security-reviewer.md >/dev/null 2>&1 ); ck p-skip-security-refused-on-protected-list 1 "$?"
( cd "$PL" && bash "$PLUGIN/scripts/skip.sh" check qa-engineer --reason r --plan "$L" "$BF" >/dev/null 2>&1 ); ck p-skip-qa-never 1 "$?"
# a brief file without the section is not committed: paths.sh list exits 2 on no Paths block, and on no shared line
printf '<!-- factory:task qa-engineer 1 -->\n\n# Brief: qa-engineer — 7\n' >"$PL/nopaths.md"
( cd "$PL" && bash "$PLUGIN/scripts/paths.sh" list nopaths.md >/dev/null 2>&1 ); ck p-no-section-exit-2 2 "$?"
printf '## Paths\n\nPaths:\n- plugins/x/a.md\n' >"$PL/noshared.md"
( cd "$PL" && bash "$PLUGIN/scripts/paths.sh" list noshared.md >/dev/null 2>&1 ); ck p-no-shared-line-exit-2 2 "$?"
# CONTEXT.md *Path list* (architect, round 3)
has p-glossary-path-list "$REPO/CONTEXT.md" "then the architect's contract when the item has one; a light item's list is the one its brief files carry."

# ---------- S9: references/items.md, round 3 (contract 350-item-band section 12): an item that gains tickets is sized again ----------
IT="$PLUGIN/references/items.md"
has s9-snapshot-own-login "$IT" '(the newest estimate comment by your own login, saved to a scratch file)'
hasnt s9-snapshot-old-text-gone "$IT" '(the newest estimate comment saved to a scratch file)'
jl="$(grep -F -- '- `join <id>: <t> ...`' "$IT")"
JR=' Then size the item again (`references/item-band.md`, *Sizing an item*) before its next role starts; a light item'"'"'s next brief files carry the joined tickets'"'"' paths.'
ck s9-join-resize-at-end yes "$(yn sh -c 'case "$1" in *"$2") exit 0 ;; *) exit 1 ;; esac' _ "$jl" "$JR")"
MI=' Size `<x>` again first (`references/item-band.md`, *Sizing an item*). When `<y>` has contracts or a requirement and `<x>`'"'"'s plan names no architect or product-owner (a light item), the new plan adds the role that wrote them, so `<x>` runs as a standard item from its next role on and that role'"'"'s task writes them under `<x>`'"'"'s number; when neither item has any, `<y>`'"'"'s path list joins `<x>`'"'"'s.'
has s9-merge-items-resize "$IT" 'which writes them under `<x>`'"'"'s number.'"$MI"
has s9-closing-brief-file "$IT" 'QA'"'"'s check of the diff against the list reads `contracts/<id>-*.md`, as for any item, and a light item'"'"'s brief file (`references/item-band.md`).'
hasnt s9-closing-old-text-gone "$IT" 'reads `contracts/<id>-*.md`, as for any item.'

# ---------- S4: run-roles.md *Item band* (contract 350-item-band section 6) ----------
IBS='## Item band

Every item is sized on its own at step 5, and its plan'"'"'s band sets its role path and test depth. A light item (`plan-check.sh item` prints `item: light`) runs developer and QA, has no role-task sub-issues and merges on the gate: read `references/item-band.md` before the first brief of every item.'
ck s4-item-band-section-exact "$IBS" "$(awk '/^```/{f=!f} !f && /^## /{on=($0 == "## Item band")} on' "$RR")"
ck s4-item-band-after-role-path yes "$(yn sh -c "grep '^## ' '$RR' | grep -A1 -x '## Role path and test depth' | grep -qx '## Item band'")"
ck s4-item-band-before-light-verdict yes "$(yn sh -c "grep '^## ' '$RR' | grep -A1 -x '## Item band' | grep -qx '## The light verdict'")"
ck s4-trigger-line-names-item-start yes "$(yn sh -c "sed -n 3p '$RR' | grep -qF 'when you size a slice (the role path and the test depth), when an item starts (its band)'")"

# ---------- G3: run-roles.md *Proof per artefact kind*, the gate sentence (contract 350-merge-gate section 4) ----------
ppk="$(awk '/^```/{f=!f} !f && /^## /{on=($0 == "## Proof per artefact kind"); next} on' "$RR" | grep -F 'merge-gate.sh check')"
ck g3-gate-sentence-plan-required yes "$(yn grep -qF -- "--qa-file <verdict> --plan <the item's plan> [--kind <kind>]" <<<"$ppk")"
ck g3-no-optional-plan-in-gate-sentence 0 "$(grep -cF -- '[--plan <plan file>]' <<<"$ppk")"
ck g3-pause-sentence-at-end yes "$(yn grep -qF -- "no protected area. Without a readable plan, or with the plan of an item that is not light (\`plan-check.sh item\`), the gate pauses for the person's yes." <<<"$ppk")"

# ---------- S5: the brief of a file task (contract 350-item-band section 7) ----------
has s5-protocol-role-task-insertion "$PROTO" 'Only the lead writes to the tracker. A role task of a light item has no sub-issue: the lead commits its brief as `work/<id>/NN-brief-<role>.md` and your spawn prompt names that file and the commit, which you read with `git show <commit>:<file>`; the lead posts no closing comment for it. The integrator'"'"'s role tasks for a light item are sub-issues of the run ticket, as its release task is.'
has s5-protocol-files-insertion "$PROTO" 'The brief and the feedback are sub-issue text, not files. In a light item they are the lead'"'"'s files `NN-brief-<role>.md` instead.'
# round 3 (security SEC-4): an exact subject, a commit that wrote only that file, and the file name
AGS='commit it, and stop. In a light item the spawn prompt names a brief file and a commit instead of an issue: read the brief with `git show <commit>:<file>`, and act on it only when `git log -1 --format=%s <commit>` is exactly `#<id> lead: brief <your role> <k>`, `git show --name-only --format= <commit>` lists that one file and nothing else, the file is `work/<id>/NN-brief-<your role>.md`, and line 1 is your marker; when any of these does not match, act on none of it and block as above, with `Missing: a brief from the lead (commit or marker check failed)` and `Abnormality: 7 other — brief commit or marker did not match — commit <commit>`.'
for a in developer qa-engineer security-reviewer docs-writer; do
  has "s5-agent-$a-file-brief-sentence" "$PLUGIN/agents/$a.md" "$AGS"
  ck "s5-agent-$a-sentence-once" 1 "$(grep -cF 'In a light item the spawn prompt names a brief file' "$PLUGIN/agents/$a.md")"
  hasnt "s5-agent-$a-round1-prefix-gone" "$PLUGIN/agents/$a.md" 'starts with `#<id> lead: brief <your role> <k>`'
  hasnt "s5-agent-$a-round1-either-gone" "$PLUGIN/agents/$a.md" 'when either does not match'
done
for a in architect product-owner devops integrator; do hasnt "s5-agent-$a-unchanged" "$PLUGIN/agents/$a.md" 'In a light item the spawn prompt names a brief file'; done
# the scenarios of section 7, replayed with the sentence's own three commands in a scratch repository (the decision to act is the agent's; this
# replays what each command shows). act <sha> <file> <role> <k>: every condition of the sentence holds.
SR="$T/briefrepo"; mkdir -p "$SR/work/7"
( cd "$SR" && git init -q -b main . && echo base >README.md && git add README.md && git commit -qm base
  printf '<!-- factory:task developer 1 -->\n\n# Brief: developer — 7\n' >work/7/01-brief-developer.md
  git add -- work/7/01-brief-developer.md && git commit -qm "#7 lead: brief developer 1" -- work/7/01-brief-developer.md
  printf '<!-- factory:task developer 12 -->\n\n# Brief: developer — 7\n' >work/7/02-brief-developer.md
  git add -- work/7/02-brief-developer.md && git commit -qm "#7 lead: brief developer 12" -- work/7/02-brief-developer.md
  printf '<!-- factory:task developer 3 -->\n\n# Brief: developer — 7\n' >work/7/03-brief-developer.md; echo x >work/7/notes.md
  git add -- work/7/03-brief-developer.md work/7/notes.md && git commit -qm "#7 lead: brief developer 3" -- work/7/03-brief-developer.md work/7/notes.md )
C1="$(git -C "$SR" rev-parse HEAD~2)"; C2="$(git -C "$SR" rev-parse HEAD~1)"; C3="$(git -C "$SR" rev-parse HEAD)"
act() {
  local sha="$1" f="$2" role="$3" k="$4" subj files
  subj="$(git -C "$SR" log -1 --format=%s "$sha")"; files="$(git -C "$SR" show --name-only --format= "$sha" | grep -v '^$')"
  [ "$subj" = "#7 lead: brief $role $k" ] || { echo "block: subject"; return; }
  [ "$files" = "$f" ] || { echo "block: files"; return; }
  printf '%s\n' "$f" | grep -Eq "^work/7/[0-9][0-9]-brief-$role\.md\$" || { echo "block: name"; return; }
  [ "$(git -C "$SR" show "$sha:$f" | sed -n 1p)" = "<!-- factory:task $role $k -->" ] || { echo "block: marker"; return; }
  echo act
}
ck s5-scenario-c1-k1-acts act "$(act "$C1" work/7/01-brief-developer.md developer 1)"
ck s5-scenario-c2-k1-subject-not-exact "block: subject" "$(act "$C2" work/7/02-brief-developer.md developer 1)"
ck s5-scenario-c2-k12-other-file "block: files" "$(act "$C2" work/7/01-brief-developer.md developer 12)"
ck s5-scenario-two-files-block "block: files" "$(act "$C3" work/7/03-brief-developer.md developer 3)"
ck s5-scenario-other-role-blocks "block: subject" "$(act "$C1" work/7/01-brief-developer.md qa-engineer 1)"
# the hole the round 1 prefix check left: subject of <k> 12 starts with the subject of <k> 1, and git show <sha>:<file> prints a file another commit wrote
ck s5-scenario-prefix-would-accept-12 yes "$(yn sh -c "git -C '$SR' log -1 --format=%s '$C2' | grep -q '^#7 lead: brief developer 1'")"
ck s5-scenario-show-reads-older-file yes "$(yn sh -c "git -C '$SR' show '$C2:work/7/01-brief-developer.md' | grep -q 'developer 1 -->'")"

# ---------- S6: the ledger row of a file task (contract 350-item-band section 8) ----------
lrow() { awk '/^### Tasks/{on=1; next} /^### /{on=0} on && /^\| [0-9]/' "$1"; }
cp "$FX/ledger-light.md" "$T/lg.md"
la() { bash "$LG" add-task "$T/lg.md" "$T/lg.md" --task "$1" --stage Build --role developer --agents a3 --waits - --peak 100 --result done --notes - >/dev/null 2>"$T/lg.err"; }
la f03; ck s6-f-task-exit 0 "$?"
ck s6-f-task-written-as-given "| 3 | f03 | Build | developer | a3 | - | 100 | done | - |" "$(lrow "$T/lg.md" | sed -n 3p)"
la f03; ck s6-f-task-twice-one-row 3 "$(lrow "$T/lg.md" | grep -c .)"
la 12; ck s6-number-gets-hash "| 4 | #12 |" "$(lrow "$T/lg.md" | sed -n 4p | cut -d'|' -f1-3)|"
la '#13'; ck s6-hash-kept "| 5 | #13 |" "$(lrow "$T/lg.md" | sed -n 5p | cut -d'|' -f1-3)|"
la f3x; ck s6-f-not-digits-as-today "| 6 | #f3x |" "$(lrow "$T/lg.md" | sed -n 6p | cut -d'|' -f1-3)|"
la f; ck s6-bare-f-as-today "| 7 | #f |" "$(lrow "$T/lg.md" | sed -n 7p | cut -d'|' -f1-3)|"
ck s6-usage-names-f-task yes "$(yn grep -qF -- '--task <#n|f<NN>>' "$LG")"
ck s6-andon-detect-header-names-file-task yes "$(yn sh -c "grep '^#' '$AD' | grep -F -- '--times has one line per role-task sub-issue' | grep -qi 'file task'")"
out="$(bash "$AD" working --ledger "$FX/ledger-light.md" --times "$FX/times-light.tsv" 2>"$T/ad.err")"; rc=$?
ck s6-working-f-rows "$(nl_ '1 developer 40' '2 qa-engineer 9')" "$out"; ck s6-working-exit 0 "$rc"; ck s6-working-no-stderr "" "$(cat "$T/ad.err")"
ck s6-working-same-twice "$out" "$(bash "$AD" working --ledger "$FX/ledger-light.md" --times "$FX/times-light.tsv" 2>&1)"

# ---------- S7: the short record (contract 350-item-band section 9) ----------
has s7-line5-file-tasks "$HS" "their times are the sub-issues' own. A light item's role tasks are file tasks, timed by their commits (\`references/item-band.md\`)."
has s7-task-row-f-nn "$HS" 'Never copied into the table (one source). A light item'"'"'s file task is `f<NN>`, the number of its brief file; its Start and End are the author times of the brief commit and of the result commit the lead read (`references/item-band.md`). |'
has s7-lite-record-light-item "$HS" 'Under `measurement: lite` (`factory-config.sh measurement`) the record is the short form, and for a light item whatever that line says (`references/item-band.md`).'
has s7-measure3-feedback-files "$HS" "counted by the \`Role\` of each (its marker's role); for a light item, its feedback brief files, counted the same way"
has s7-rework-rounds-rule "$HS" '| slice `Rework rounds` | the number of `rework` sub-issues of the slice (a light item: its feedback brief files) |'

# ---------- S8: ADR 0029 and the glossary (contract 350-item-band section 10) ----------
ADR="$(ls "$REPO"/docs/adr/0029-*.md 2>/dev/null | head -1)"
ck s8-adr-accepted "status: accepted" "$(grep -m1 '^status:' "$ADR")"
ck s8-adr-consequences-after-options yes "$(yn sh -c "grep '^## ' '$ADR' | grep -A1 -x '## Considered options' | grep -qx '## Consequences'")"
has s8-glossary-file-task "$REPO/CONTEXT.md" '**File task**'
has s8-glossary-role-task "$REPO/CONTEXT.md" "rework is a new one. A light item's role tasks are file tasks instead."
has s8-glossary-ledger "$REPO/CONTEXT.md" "A light item's file task is timed by the author times of its brief and result commits."
ck s8-file-task-after-role-task yes "$(yn sh -c "grep -E '^\*\*[^*]+\*\* —' '$REPO/CONTEXT.md' | grep -A1 '^\*\*Role task\*\*' | grep -q '^\*\*File task\*\*'")"

# ---------- G1: merge-gate.sh, light or standard (contract 350-merge-gate section 2, examples M1 to M8) ----------
mkdir -p "$T/bin"
cat >"$T/bin/gh" <<'SH'
#!/bin/bash
[ "$1 $2" = "pr view" ] && { cat "$PRJSON"; exit 0; }
exit 99
SH
chmod +x "$T/bin/gh"; export PATH="$T/bin:$PATH"; export PRJSON="$T/pr.json"
jq -n --arg b $'## Proof\n\n```\n$ tool --version\n1.2.3\n```\n' '{body:$b,statusCheckRollup:[{"name":"ci","conclusion":"SUCCESS"}]}' >"$PRJSON"
QAF="$FX/qa-cli.md"
{ cat "$L"; echo "- artefact: cli"; } >"$T/light-cli.md"
sed 's/^- band: Light$/- band: Normal/' "$T/light-cli.md" >"$T/normal-cli.md"
sed 's/^- role path: .*/- role path: architect, developer, qa-engineer, runtime-proof/' "$T/light-cli.md" >"$T/arch-cli.md"
# round 3: for a plan `item` reads light the gate also runs the full plan check against the project's table (origin/main's, else the working
# tree's), so the calls run in a folder whose docs/agents/factory.md holds this repository's flow table (fixtures/items350/factory-table.md)
GD="$T/gd"; mkdir -p "$GD/docs/agents"; cp "$FX/factory-table.md" "$GD/docs/agents/factory.md"
gate() { out="$(cd "$GD" && bash "$MG" check 7 --qa pass --qa-file "$QAF" "$@" 2>&1)"; rc=$?; }
# the fixture light plan passes the full check, on the fixture table and on this repository's own table
ck g1-light-plan-passes-full-check "plan ok" "$(bash "$PC" "$T/light-cli.md" --table "$FX/factory-table.md" 2>&1)"
ck g1-plan-light-fixture-passes-full-check "plan ok" "$(bash "$PC" "$FX/plan-light.md" --table "$REPO/docs/agents/factory.md" 2>&1)"
if git -C "$REPO" rev-parse --verify -q refs/remotes/origin/main >/dev/null && git -C "$REPO" cat-file -e origin/main:docs/agents/factory.md 2>/dev/null; then
  git -C "$REPO" show origin/main:docs/agents/factory.md >"$T/main-factory.md"
  ck g1-light-plan-passes-on-origin-main "plan ok" "$(bash "$PC" "$T/light-cli.md" --table "$T/main-factory.md" 2>&1)"
else
  skip g1-light-plan-passes-on-origin-main "no origin/main in this checkout"
fi
first() { printf '%s\n' "$out" | head -1; }
hasl() { printf '%s\n' "$out" | grep -qxF -- "$1" && echo yes || echo no; }
cnt() { printf '%s\n' "$out" | grep -cF -- "$1"; }
SCRIPT="$(nl_ 'validation script:' '1. Open the PR and read its description and the proof in it.' '2. Check the change is what you want, and that nothing else changed.' \
  '3. Try the changed behaviour yourself the way the proof shows it, and compare what you see.' '4. Answer yes to merge and clean up, or tell the factory what to change.')"
# M1: a light item merges on the gate
gate --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md"
ck m1-first-line "gate 7: auto-merge" "$(first)"; ck m1-exit 0 "$rc"
ck m1-item-read-last-line "item read: light (band Light)" "$(printf '%s\n' "$out" | tail -1)"
m1="$out"; gate --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md"; ck m1-same-call-same-output "$m1" "$out"
# M2: a normal item pauses for the person
gate --security pass --plan "$T/normal-cli.md" --paths "plugins/x/a.md"
ck m2-first-line "gate 7: pause" "$(first)"; ck m2-exit 10 "$rc"
ck m2-reason yes "$(hasl 'reason: not a light item (band Normal; the lightest is Light): the person approves its merge')"
ck m2-validation-script "$SCRIPT" "$(printf '%s\n' "$out" | sed -n '/^validation script:$/,$p')"
ck m2-second-line-checks-read yes "$(printf '%s\n' "$out" | sed -n 2p | grep -q '^checks read: ' && echo yes || echo no)"
ck m2-no-item-read-line 0 "$(cnt 'item read:')"
# M3: no plan: not light
gate --security pass --kind cli --paths "plugins/x/a.md"
ck m3-first-line "gate 7: pause" "$(first)"; ck m3-exit 10 "$rc"
ck m3-reason yes "$(hasl 'reason: not a light item (no readable plan (--plan)): the person approves its merge')"
ck m3-validation-script "$SCRIPT" "$(printf '%s\n' "$out" | sed -n '/^validation script:$/,$p')"
# M4: a light item on a protected area: always human, as today, byte for byte
gate --security pass --plan "$T/light-cli.md" --paths "contracts/a.md"
ck m4-first-line "gate 7: pause" "$(first)"; ck m4-exit 10 "$rc"
ck m4-always-human yes "$(hasl 'reason: always human: contract')"; ck m4-no-band-reason 0 "$(cnt 'not a light item')"
ck m4-script-names-area yes "$(hasl '2. Check the change touching contract is what you want, and that nothing else changed in that area.')"
# M5: ... and its security review is never skipped
gate --security skipped --skip-reason r --plan "$T/light-cli.md" --paths "contracts/a.md"
ck m5-first-line "gate 7: blocked" "$(first)"; ck m5-exit 11 "$rc"
ck m5-reason yes "$(hasl 'reason: security review cannot be skipped for a protected area (contract)')"
# M6: blocked comes first; not being light adds nothing to a blocked outcome
out="$(bash "$MG" check 7 --qa findings --qa-file "$QAF" --security pass --plan "$T/normal-cli.md" --paths "plugins/x/a.md" 2>&1)"; rc=$?
ck m6-first-line "gate 7: blocked" "$(first)"; ck m6-exit 11 "$rc"
ck m6-reason yes "$(hasl 'reason: QA verdict is findings, not pass')"
ck m6-no-band-reason 0 "$(cnt 'not a light item')"; ck m6-no-also-needs 0 "$(cnt 'also needs the person')"
# M7: the Light band with an architect on the path is a standard item
gate --security pass --plan "$T/arch-cli.md" --paths "plugins/x/a.md"
ck m7-first-line "gate 7: pause" "$(first)"; ck m7-exit 10 "$rc"
ck m7-reason yes "$(hasl 'reason: not a light item (band Light, but its role path names architect): the person approves its merge')"
# M8: a plan that cannot be read
gate --security pass --plan /nonexistent.md --kind cli --paths "plugins/x/a.md"
ck m8-first-line "gate 7: pause" "$(first)"; ck m8-exit 10 "$rc"
ck m8-reason yes "$(hasl 'reason: not a light item (no readable plan (--plan)): the person approves its merge')"
# a skipped security review on a light item outside the protected areas still merges (QA and the proof stay)
gate --security skipped --skip-reason "typo fix" --plan "$T/light-cli.md" --paths "plugins/x/a.md"
ck g1-light-skipped-security-merges 0 "$rc"
# the gate reads plan-check.sh item: a light plan whose bands start elsewhere is standard (one definition)
sed 's/^- bands: .*/- bands: Tiny 0 to 1, Light 2 to 4, Heavy 5 or more/' "$T/light-cli.md" >"$T/tiny-cli.md"
gate --security pass --plan "$T/tiny-cli.md" --paths "plugins/x/a.md"
ck g1-reads-plan-check-item yes "$(hasl 'reason: not a light item (band Light; the lightest is Tiny): the person approves its merge')"
ck g1-header-exit-names-standard-item yes "$(yn sh -c "grep '^# Exit:' '$MG' | grep -q 'standard item'")"
ck g1-header-names-plan-check-item yes "$(yn grep -q '^#.*plan-check.sh item' "$MG")"
# T24: the header's item-band paragraph states the full check against origin/main's table
ck g1-header-item-band-names-origin-main yes "$(yn sh -c "awk '/^# Item band/{on=1} /^# Usage:/{on=0} on' '$MG' | grep -q 'origin/main'")"

# ---------- M9 to M14 (contract 350-merge-gate section 2, round 3): the full plan check for a plan `item` reads light ----------
NOTL() { printf 'reason: not a light item (%s): the person approves its merge' "$1"; }
# M9: the points disagree with the table (SEC-3)
sed 's/^- points: 0$/- points: 3/' "$T/light-cli.md" >"$T/m9.md"
gate --security pass --plan "$T/m9.md" --paths "plugins/x/a.md"
ck m9-first-line "gate 7: pause" "$(first)"; ck m9-exit 10 "$rc"
ck m9-reason yes "$(hasl "$(NOTL 'the plan check did not pass (exit 1)')")"
ck m9-validation-script "$SCRIPT" "$(printf '%s\n' "$out" | sed -n '/^validation script:$/,$p')"
ck m9-check-output-not-echoed 0 "$(cnt 'points: plan says')"; ck m9-no-item-read-line 0 "$(cnt 'item read:')"
# M10: a role part that is not a role: `item` reads it standard first (SEC-2)
sed 's/^- role path: .*/- role path: developer, Architect, qa-engineer, runtime-proof/' "$T/light-cli.md" >"$T/m10.md"
gate --security pass --plan "$T/m10.md" --paths "plugins/x/a.md"
ck m10-first-line "gate 7: pause" "$(first)"; ck m10-exit 10 "$rc"
ck m10-reason yes "$(hasl "$(NOTL 'its role path is not a list of roles')")"; ck m10-plan-text-not-echoed 0 "$(cnt 'Architect')"
# M11: the two-line plan of round 1 (band and bands only)
printf -- '- band: Light\n- bands: Light 0 to 2, Normal 3 to 6, Heavy 7 or more\n' >"$T/m11.md"
gate --security pass --kind cli --plan "$T/m11.md" --paths "plugins/x/a.md"
ck m11-first-line "gate 7: pause" "$(first)"; ck m11-exit 10 "$rc"
ck m11-reason yes "$(hasl "$(NOTL 'the plan has no role path line')")"
# M12: an empty plan file (no plan comment by the Lead matched)
: >"$T/m12.md"
gate --security pass --kind cli --plan "$T/m12.md" --paths "plugins/x/a.md"
ck m12-first-line "gate 7: pause" "$(first)"; ck m12-exit 10 "$rc"
ck m12-reason yes "$(hasl "$(NOTL 'the plan has no band or bands line')")"
# M13: the role path out of canonical order: `item` reads it light, the full check refuses it
sed 's/^- role path: .*/- role path: qa-engineer, developer, runtime-proof/' "$T/light-cli.md" >"$T/m13.md"
ck m13-item-reads-light "item: light (band Light)" "$(bash "$PC" item "$T/m13.md")"
gate --security pass --plan "$T/m13.md" --paths "plugins/x/a.md"
ck m13-first-line "gate 7: pause" "$(first)"; ck m13-exit 10 "$rc"
ck m13-reason yes "$(hasl "$(NOTL 'the plan check did not pass (exit 1)')")"
ck m13-check-output-not-echoed 0 "$(cnt 'out of order')"
# the full check runs without --release: a plan written under another release is still checked against the table
sed 's/^- release: .*/- release: factory 1.0.0/' "$T/m9.md" >"$T/m9old.md"
gate --security pass --plan "$T/m9old.md" --paths "plugins/x/a.md"
ck g1-full-check-without-release yes "$(hasl "$(NOTL 'the plan check did not pass (exit 1)')")"
# a folder with no table: the full check cannot pass, so the item is not light
mkdir -p "$T/notable"; out="$(cd "$T/notable" && bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md" 2>&1)"; rc=$?
ck g1-no-table-pauses 10 "$rc"; ck g1-no-table-reason-is-the-check yes "$(printf '%s\n' "$out" | grep -q '^reason: not a light item (the plan check did not pass (exit [0-9]*)): the person approves its merge$' && echo yes || echo no)"
# M14: the table on origin/main is read, not the branch's: main without a flow table pauses although the working tree has one ...
M14="$T/m14"; mkdir -p "$M14/docs/agents"
( cd "$M14" && git init -q -b main . && printf 'factory-state: 2\n' >docs/agents/factory.md && git add -A && git commit -qm base && git update-ref refs/remotes/origin/main HEAD \
  && git checkout -qb item && cp "$FX/factory-table.md" docs/agents/factory.md )
out="$(cd "$M14" && bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md" 2>&1)"; rc=$?
ck m14-first-line "gate 7: pause" "$(first)"; ck m14-exit 10 "$rc"
ck m14-reason yes "$(hasl "$(NOTL 'the plan check did not pass (exit 1)')")"
# ... and main with the table merges although the working tree's copy has none (the control)
( cd "$M14" && git checkout -q main && cp "$FX/factory-table.md" docs/agents/factory.md && git commit -qam table && git update-ref refs/remotes/origin/main HEAD \
  && git checkout -q item && git merge -q main 2>/dev/null; printf 'factory-state: 2\n' >docs/agents/factory.md )
out="$(cd "$M14" && bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md" 2>&1)"; rc=$?
ck m14-control-main-table-merges 0 "$rc"; ck m14-control-item-read "item read: light (band Light)" "$(printf '%s\n' "$out" | tail -1)"
# M1 again, now that the full check runs: the light plan merges, and M2's and M7's reasons keep their text (`item` reads them standard first)
gate --security pass --plan "$T/light-cli.md" --paths "plugins/x/a.md"; ck m1-full-check-passes 0 "$rc"

# ---------- SEC-1: the item's plan is the newest `## Plan` comment by the Lead's own login (contract 350-item-band 2 and 5.1) ----------
# A fake gh with the comments of ticket 7 in two pages, oldest first (`--jq` runs per page). The command of 5.1 is run as written, in one call
# with its reader. The forged light plan of another account is never read.
FG="$T/fgh"; mkdir -p "$FG/bin" "$FG/c"
cat >"$FG/bin/gh" <<'SH'
#!/bin/bash
[ "$1 $2" = "pr view" ] && { cat "$PRJSON"; exit 0; }
[ "$1" = api ] || exit 99
case "$2" in
  user) jq -r "${4:-.}" <<<'{"login":"lead-bot"}' ;;
  repos/\{owner\}/\{repo\}/issues/7/comments)
    [ "$3 $4" = "--paginate --jq" ] || exit 98
    for pg in "$FGC"/page*.json; do [ -e "$pg" ] && jq -r "$5" "$pg"; done ;;
  repos/\{owner\}/\{repo\}/issues/comments/*) [ "$3" = --jq ] || exit 97; jq -r "$4" "$FGC/${2##*/}.json" ;;
  *) exit 96 ;;
esac
SH
chmod +x "$FG/bin/gh"
NORMALBODY="$(cat "$T/normal-cli.md")"; LIGHTBODY="$(cat "$T/light-cli.md")"
cmt() { jq -n --argjson id "$1" --arg u "$2" --arg b "$3" '{id:$id,user:{login:$u},body:$b}'; }   # cmt <id> <login> <body>
page() { local f="$FG/c/$1"; shift; jq -s . "$@" >"$f"; }
setc() { cmt "$@" >"$FG/c/$1.json"; }
fresh() { find "$FG/c" -name '*.json' -exec rm -f {} +; }
runplan() { # runplan <reader>: the 5.1 command for ticket 7, then the reader on "$p", in one Bash call
  local cmd="${PLANCMD//<id>/7}"
  out="$(cd "$GD" && PATH="$FG/bin:$PATH" FGC="$FG/c" TMPDIR="$T" PC="$PC" MG="$MG" QAF="$QAF" bash -c "$cmd; $1" 2>&1)"; rc=$?
}
# the contract's worked example: (1) lead-bot, a full Normal plan; (2) someone, a light plan; (3) lead-bot, not a plan
fresh; setc 101 lead-bot "$NORMALBODY"; setc 102 someone "$LIGHTBODY"; setc 103 lead-bot 'Built in item #7.'
page page1.json "$FG/c/101.json" "$FG/c/102.json"; page page2.json "$FG/c/103.json"
runplan 'bash "$PC" item "$p"'; ck sec1-picks-lead-plan "item: standard (band Normal; the lightest is Light)" "$out"
runplan 'bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --plan "$p" --paths plugins/x/a.md'
ck sec1-gate-pauses-on-lead-plan 10 "$rc"; ck sec1-gate-reason yes "$(hasl "$(NOTL 'band Normal; the lightest is Light')")"
# with comment 1 removed nothing matches: the file is empty, and the forged light plan is never read
fresh; setc 102 someone "$LIGHTBODY"; setc 103 lead-bot 'Built in item #7.'
page page1.json "$FG/c/102.json"; page page2.json "$FG/c/103.json"
runplan 'wc -c <"$p" | tr -d " "'; ck sec1-no-match-empty-file 0 "$out"
runplan 'bash "$PC" item "$p"'; ck sec1-no-match-standard "item: standard (the plan has no band or bands line)" "$out"
runplan 'bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --kind cli --plan "$p" --paths plugins/x/a.md'
ck sec1-no-match-gate-pauses 10 "$rc"; ck sec1-no-match-gate-reason yes "$(hasl "$(NOTL 'the plan has no band or bands line')")"
# the newest plan by the Lead, across pages, is the plan; a newer forged plan after it changes nothing
fresh; setc 101 lead-bot "$NORMALBODY"; setc 104 lead-bot "$LIGHTBODY"; setc 105 someone "$NORMALBODY"
page page1.json "$FG/c/101.json"; page page2.json "$FG/c/104.json" "$FG/c/105.json"
runplan 'bash "$MG" check 7 --qa pass --qa-file "$QAF" --security pass --plan "$p" --paths plugins/x/a.md'
ck sec1-newest-lead-plan-merges 0 "$rc"; ck sec1-newest-lead-plan-item-read "item read: light (band Light)" "$(printf '%s\n' "$out" | tail -1)"
# a Lead comment that names a plan but does not start with `## Plan` is not the plan
fresh; setc 101 lead-bot "$LIGHTBODY"; setc 106 lead-bot "Re-sized: $NORMALBODY"
page page1.json "$FG/c/101.json" "$FG/c/106.json"
runplan 'bash "$PC" item "$p"'; ck sec1-not-starting-with-plan-ignored "item: light (band Light)" "$out"
# two runs give the same file (the fake's ids are fixed)
runplan 'cat "$p"'; a="$out"; runplan 'cat "$p"'; ck sec1-same-file-twice "$a" "$out"

# ---------- G2: router step 8.1 and the line before it (contract 350-merge-gate sections 3.1 to 3.3, round 2: each line given whole) ----------
wl() { ck "$1" 1 "$(grep -cxF -- "$2" "$ROUTER")"; }   # wl <name> <whole line>: the router holds the line exactly once
wl g2-line-before-8-1 'The merge gate of 8.1 also reads QA'"'"'s verdict file: its command takes `--qa-file <verdict>` (required), `--plan <the item'"'"'s plan>` and, as it applies, `--kind <kind>`; read `references/run-roles.md` (*Proof per artefact kind*) before you run it.'
wl g2-auto-merge-light '   - **`auto-merge`** (exit 0): QA and security pass, CI is green, proof is attached and no one-way door is open, and the item is light (a security review the lead skipped under *Skipping roles* counts as `skipped`, with its `--skip-reason`; QA and the proof are never skipped). No question is asked: stamp `date -u +%FT%TZ` as the merge time (no person touch is written), and go on with the merge train and the clean-up below as if the person had said yes.'
wl g2-pause-standard '   - **`pause`** (exit 10): a contract, authentication, secrets, a data migration or a one-way door is touched, and these are always human; or the item is not light. Post the script'"'"'s validation script in the needs-you comment (`Cause: validation`, `Options: yes or no`), set the slice `Waiting on you`, and continue with the person'"'"'s answer as with the question below.'
hasnt g2-round1-pause-text-cut "$ROUTER" 'and the person approves each merge of a standard item'
hasnt g2-no-plan-pause-said-once-not-in-router "$ROUTER" '(without it the gate pauses)'
hasnt g2-old-optional-plan-gone "$ROUTER" 'and, as they apply, `--plan <plan file>` and `--kind <kind>`'

# ---------- R1: the router's shared text speaks of items (contract 350-router-items section 3) ----------
# each edited line, found by its new text; with the kept names taken out it holds no `slice` (section 3.7)
kept() { sed -e 's/--slice <id> --event slice-ready/KEPT/g' -e 's/`slice`/KEPT/g' -e 's/wayfinder:slice/KEPT/g' -e 's/\*Parallel slices\*/KEPT/g'; }
r1() { # r1 <name> <new text>: the router has a line holding the text, and that line has no other `slice`
  local l; l="$(grep -F -- "$2" "$ROUTER")"
  if [ -z "$l" ]; then ck "r1-$1" "present" "missing: $2"; return; fi
  ck "r1-$1" 0 "$(printf '%s\n' "$l" | kept | grep -ci 'slice')"
}
r1 168-heading '## 4. The next item'
r1 178-board-line 'Add the new ticket to the board now: `Kind` (*The board*), `Factory status` `Ready`. An item may be added while another is in flight;'
r1 180-done-when '**Done when** every ticket of the next item has a complete frame (Question, Behaviour, Under test, Deliberately faked) and is on the board.'
r1 184-stays-ready 'the item stays `Ready`'
r1 184-no-count 'There is no count of items in flight to check.'
r1 185-kind '1. The ticket is on the board with its `Kind` (added in step 4).'
r1 188-adr 'the ADR number assigned to this item'
r1 188-status 'the board holds the item'"'"'s status'
r1 190-ci-dependency 'whether this item'"'"'s CI proof needs a fix from another item in flight; when it does, give it `depends_on` on that item'
r1 194-item-plan 'take the role path and the test depth from the item'"'"'s plan ('
r1 194-item-band '(*Role path and test depth*, *Item band*, *UI self-review*)'
r1 198-fresh 'a role'"'"'s first task in a new item gets a fresh agent'
r1 70-which-start 'which items start'
r1 74-worktree 'the worktree of each approved item'
r1 74-in-turn 'for each item in turn'
r1 74-approved 'each item is approved by the person or has passed the gate'
r1 346-kind-row '| `Kind` | single select | `map`, `slice`, `item`, `role task`, `frontier ticket`, `idea` |'
r1 350-direct-run-kind 'a tracker issue labelled `idea` is `idea`. A direct run'"'"'s ticket is `item` (`slice` on an older board); `item` below means either.'
r1 364-may-start '| item | it may start (step 4) | `Ready` |'
r1 370-andon '| item | you stop work on the item for an andon |'
r1 380-comment '(the item, the frontier ticket or the map;'
r1 406-parent 'the item'"'"'s ticket for an item;'
r1 415-running 'keep the item `Running`'
r1 421-waiting 'a `Waiting on you` item'
r1 444-rework 'counting the item'"'"'s rework tasks from 1'
r1 460-start-gate 'when another item could start (the start gate)'
bsec() { _run_sect_awk "The board" "$ROUTER"; }
ck r1-board-events-item-cards 8 "$(bsec | grep -c '^| item | ')"
ck r1-board-events-no-slice-cards 0 "$(bsec | grep -c '^| slice | ')"
ck r1-step4-heading-in-place yes "$(yn sh -c "grep '^## ' '$ROUTER' | grep -A1 -x '## 3. Clear the frontier.s one-way doors' | grep -qx '## 4. The next item'")"
for o in '## 4. Cut the next slice' '`Kind` slice' 'A slice may be cut' 'this slice'"'"'s CI proof' 'in a new slice gets a fresh agent' 'which slices start' 'each approved slice' \
         'keep the slice `Running`' 'counting the slice'"'"'s rework' 'when another slice could start' 'the slice ticket for an item' '(the slice, the frontier ticket or the map;'; do
  hasnt "r1-old-text-gone: $o" "$ROUTER" "$o"
done
# kept: the event name and the start gate's machine names (D2), the run cycle (D4)
has r1-kept-event-name "$ROUTER" 'The events: intake processed, slice ready, PR opened, merge done, map changed.'
has r1-kept-start-gate-flags "$ROUTER" '--slice <id> --event slice-ready|pr-opened'

# ---------- R2: the board's `Kind` (contract 350-router-items section 4) ----------
ck r2-setup-step8-exact '8. **The `idea` and `item` kinds.** A new board gets the `Kind` options `map`, `slice`, `item`, `role task`, `frontier ticket` and `idea`. A board made before 2.5.0 has no `idea` option, and an older board may have no `item` option: for each one missing, ask the person to open the project'"'"'s settings, add the option to the `Kind` field by hand, and then run `board.sh finish ... --views-confirmed` again so that the `Kind` table of `docs/agents/factory.md` gets its id; for `item`, also ask them to add `item` to the History view'"'"'s filter (`is:closed kind:slice,item,"role task"`). Until then ideas are triaged from the tracker and stay off the board, and a direct run'"'"'s ticket is set to `slice`; nothing else waits on it.' \
  "$(grep '^8\. ' "$SETUP")"
has r2-setup-step7-kind-list "$SETUP" 'the `Kind` (map, slice, item, role task, frontier ticket, idea)'
has r2-setup-step7-history "$SETUP" '`History`: `is:closed kind:slice,item,"role task"`'
hasnt r2-setup-old-history-gone "$SETUP" 'is:closed kind:slice,"role task"'
ck r2-asset-kind-rows "$(nl_ '| map | |' '| slice | |' '| item | |' '| role task | |' '| frontier ticket | |' '| idea | |')" \
  "$(awk '/^\| Kind \| Option id \|/{on=1; next} on && /^\|---/{next} on && /^\|/{print; next} on{exit}' "$ASSET")"
ck r2-board-script-kind-options 1 "$(grep -cF '"map,slice,item,role task,frontier ticket,idea"' "$PLUGIN/scripts/board.sh")"
ck r2-board-script-history-filter 1 "$(grep -cF "'is:closed kind:slice,item,\"role task\"'" "$PLUGIN/scripts/board.sh")"

# ---------- the router's byte budget (contract 350-router-items section 5): growth at most 150 bytes over main before #350 (the lead's ceiling, round 2) ----------
if git -C "$REPO" cat-file -e "$BASE^{commit}" 2>/dev/null; then
  ob="$(git -C "$REPO" cat-file -s "$BASE:plugins/factory/skills/run/SKILL.md")"; nb="$(wc -c <"$ROUTER" | tr -d ' ')"
  echo "     router $ob bytes at $BASE, now $nb (growth $((nb - ob)); ceiling 150)"
  ck budget-router-growth-at-most-150 yes "$([ $((nb - ob)) -le 150 ] && echo yes || echo no)"
else
  skip budget-router-growth-at-most-150 "base commit $BASE not in this checkout"
fi
done_
