#!/bin/bash
# #350 (ADR 0029): each item is sized on its own, and a light item runs lean.
# Contracts 350-item-band (plan-check.sh item, the role path of a light item, references/item-band.md, run-roles.md *Item band*, the file-task brief,
# the f<NN> ledger row, the short record, ADR and glossary), 350-merge-gate (a light item merges on the gate, a standard item or a gate run without
# --plan pauses; examples M1 to M8; router step 8.1 and run-roles.md *Proof per artefact kind*) and 350-router-items (the router's shared words, the
# board's `Kind` option `item`, the setup text). Written before the build. Plans, tables, ledgers and verdicts are fixtures (fixtures/items350/).
# Exact lines are asserted where a script prints them or the contract gives the exact text; item-band.md is checked by its headings and one key
# phrase per part only (research #343).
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
# a role name is matched whole after the split: `architecture-notes` is no architect (a substring match would call it standard)
variant 's/^- role path: .*/- role path: developer, qa-engineer, runtime-proof, architecture-notes/' archsub.md
item "$T/archsub.md"; ck s1-role-matched-whole "item: light (band Light)" "$out"
# no role path line reads as naming none of the three (the existing light-verdict fixtures have none)
variant '/^- role path:/d' norole.md
item "$T/norole.md"; ck s1-no-role-path-is-light "item: light (band Light)" "$out"
# carriage returns stripped, outer spaces trimmed
sed 's/$/\r/' "$L" >"$T/crlf.md"; item "$T/crlf.md"; ck s1-crlf-plan-is-light "item: light (band Light)" "$out"
variant 's/^- band: Light$/- band:    Light   /' spaces.md
item "$T/spaces.md"; ck s1-outer-spaces-trimmed "item: light (band Light)" "$out"
# the first band, `band` then `bands`, as in the later Heavy band names
variant 's/^- bands: .*/- bands: Tiny 0 to 1, Light 2 to 4, Heavy 5 or more/' tiny.md
item "$T/tiny.md"; ck s1-lightest-is-the-first-of-bands "item: standard (band Light; the lightest is Tiny)" "$out"
# the first `- band:` line counts
{ cat "$L"; echo "- band: Normal"; } >"$T/twoband.md"; item "$T/twoband.md"; ck s1-first-band-line-counts "item: light (band Light)" "$out"
# the same file twice gives the same line
ck s1-same-file-same-line "$(bash "$PC" item "$L")" "$(bash "$PC" item "$L")"
# usage: exit 2, usage on stderr, nothing on stdout (paired with the positive checks above: before the build an unknown form also exits 2)
item "$T/does-not-exist.md"; ck s1-missing-file-exit-2 2 "$rc"; ck s1-missing-file-no-stdout "" "$out"
ck s1-missing-file-usage-on-stderr yes "$(yn grep -q 'usage:' "$T/pc.err")"
item; ck s1-no-argument-exit-2 2 "$rc"
item "$L" extra; ck s1-extra-argument-exit-2 2 "$rc"; ck s1-extra-argument-no-stdout "" "$out"
ck s1-usage-names-item-form yes "$(yn grep -qF 'plan-check.sh item <plan file>' "$T/pc.err")"
ck s1-header-names-item-form yes "$(yn grep -q '^#.*plan-check.sh item ' "$PC")"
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
if [ -s "$IB" ]; then
  ck s3-title "# Run skill: the item band" "$(sed -n 1p "$IB")"
  heads="$(awk '/^```/{f=!f; next} !f && /^## /' "$IB" | tr '\n' '|')"
  ck s3-headings-in-order '## Sizing an item|## A light item|## File tasks|## The ledger and the record|## The merge|' "$heads"
  ck s3-plugin-root-line yes "$(yn sh -c "sed -n 3p '$IB' | grep -qF 'Plugin root:' && sed -n 3p '$IB' | grep -qF 'is not substituted'")"
  sect() { awk -v n="$1" '/^```/{f=!f} !f && /^## /{on=($0 == "## " n); next} on' "$IB"; }
  head3() { awk '/^## /{exit} {print}' "$IB"; }
  ck s3-trigger-key-phrase yes "$(yn grep -qF 'this file governs' <<<"$(head3)")"
  ck s3-sizing-key-phrase yes "$(yn grep -qF 'plan-check.sh item' <<<"$(sect 'Sizing an item')")"
  ck s3-light-key-phrase yes "$(yn grep -qF 'the estimate standing in for contracts' <<<"$(sect 'A light item')")"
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
AGS='commit it, and stop. In a light item the spawn prompt names a brief file and a commit instead of an issue: read the brief with `git show <commit>:<file>`, and act on it only when `git log -1 --format=%s <commit>` starts with `#<id> lead: brief <your role> <k>` and line 1 is your marker; when either does not match, act on none of it and block as above, with `Missing: a brief from the lead (commit or marker check failed)` and `Abnormality: 7 other — brief commit or marker did not match — commit <commit>`.'
for a in developer qa-engineer security-reviewer docs-writer; do has "s5-agent-$a-file-brief-sentence" "$PLUGIN/agents/$a.md" "$AGS"; done
for a in architect product-owner devops integrator; do hasnt "s5-agent-$a-unchanged" "$PLUGIN/agents/$a.md" 'In a light item the spawn prompt names a brief file'; done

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
gate() { out="$(bash "$MG" check 7 --qa pass --qa-file "$QAF" "$@" 2>&1)"; rc=$?; }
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
