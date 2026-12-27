#!/bin/bash
# #348: a series spans releases until a major release or the person starts one (ADR 0030); a plugin change as the run's experiment;
# the release of every counted item; the A3's interim-release line read through #347's seam (run-state.sh interim-releases).
# Written before the build from contracts 348-series, 348-a3 and 348-release. Test depth: targeted.
# Text checks follow the research on #343: exact pins only for parsed grammars (a3-check.sh refusals, template lines a reader parses,
# skip lines of the baseline), one key phrase per rule otherwise. Bold markers (**) are dropped before a phrase is searched.
# The series rule is standard text the Lead follows (no script places a record in a series); its test is QA's replay
# (tests/factory/baseline_replay.py, tests/factory/runs_replay.py) on the fixtures under tests/factory/fixtures/series348/.
. "$(dirname "$0")/lib.sh"
AC="$PLUGIN/scripts/a3-check.sh"; RS="$PLUGIN/scripts/run-state.sh"
A3="$PLUGIN/references/a3.md"; BA="$PLUGIN/references/baseline.md"; HA="$PLUGIN/references/hansei.md"
FX="$REPO/tests/factory/fixtures/series348"; OK="$FX/a3-plugin-ok.md"
c4() { OUT="$(/bin/bash "$AC" "$1" 2>/dev/null)"; RC=$?; }
# sub <key> <new value> [file]: the worked example (or file) with that line's value replaced, into $T/m.md
sub() { awk -v k="- $1: " -v v="$2" 'index($0, k) == 1 { print k v; next } { print }' "${3:-$OK}" > "$T/m.md"; }
# sub2 <key1> <value1> <key2> <value2>: two lines replaced
sub2() { sub "$1" "$2"; cp "$T/m.md" "$T/m1.md"; sub "$3" "$4" "$T/m1.md"; }
both() { RC_OUT="$RC $(printf '%s\n' "$OUT" | paste -sd'|' -)"; }
okv() { sub "$1" "$2"; c4 "$T/m.md"; ck "$3" "0 ok v4" "$RC $OUT"; }
refv() { sub "$1" "$2"; c4 "$T/m.md"; both; ck "$3" "1 refused: $4" "$RC_OUT"; }
nb() { sed 's/\*\*//g' "$1" > "$T/nb-$(basename "$1")"; printf '%s\n' "$T/nb-$(basename "$1")"; }   # the file without bold markers

BEF='before #31 (3.12.0), #32 (3.12.1), #35 (3.13.0)'; AFT='after #41 (3.14.0), #42 (3.14.0)'; IC='items counted'
CM='plugin change in factory 3.14.0 (proposed in A3 https://github.com/example/shop/issues/30#issuecomment-300)'

# ============================================================ 348-a3 section 4: a3-check.sh, the plugin-change checks
c4 "$OK"; ck a4-worked-example-ok "0 ok v4" "$RC $OUT"
# 4.2, each a one-line edit of 4.1 (stdout exactly as shown, exit 1)
refv countermeasure 'plugin change in factory 3.14 (proposed in A3 https://github.com/example/shop/issues/30#issuecomment-300)' p1-countermeasure-not-semver 'countermeasure (not in its grammar)'
refv 'series and release' "three; factory 3.14.0; standard $(printf '%064d' 0); tooling $(printf '%064d' 1)" p2-series-and-release-not-in-grammar 'series and release (not in its grammar)'
refv 'measure targeted' 'none (needs a plugin change)' p3-no-measure 'measure targeted (plugin-change experiment without a measure)'
refv before 'not captured (no before-item)' p4-no-before-reading 'before (plugin-change experiment without a before reading)'
# round 4 (security L1): a before reading with nothing measured, or more measured than counted; no before-item at all
refv before '1 (0 of 3; items #31, #32, #35; factory 3.12.0, 3.12.1, 3.13.0)' p4-zero-measured 'before (plugin-change experiment without a before reading)'
refv before '1 (5 of 3; items #31, #32, #35; factory 3.12.0, 3.12.1, 3.13.0)' p11-more-measured-than-counted 'before (more items measured than counted)'
refv "$IC" "before none; during none; $AFT" p12-no-before-item 'items counted (plugin-change experiment without a before-item)'
sub2 before 'not captured (no before-item)' "$IC" "before none; during none; $AFT"; c4 "$T/m.md"; both
ck p4-and-p12-in-order "1 refused: before (plugin-change experiment without a before reading)|refused: items counted (plugin-change experiment without a before-item)" "$RC_OUT"
okv before '1 (3 of 3; items #31, #32, #35; factory 3.12.0, 3.12.1, 3.13.0)' p11-k-equal-n-ok
okv before '1 (10 of 12; items #31, #32, #35; factory 3.12.0, 3.12.1, 3.13.0)' p11-k-compared-as-numbers-ok
refv "$IC" "before #31 (3.12.0), #32, #35 (3.13.0); during none; $AFT" p7-item-without-release 'items counted (item without its release)'
refv "$IC" "before #29 (3.11.0), #31 (3.12.0); during none; $AFT" p8-before-item-lower-minor 'items counted (before-item outside the A3'"'"'s series)'
refv "$IC" "before #31 (3.12.0), #35 (3.14.0); during none; $AFT" p9-before-item-on-carrying-release 'items counted (before-item not on a release before the carrying release)'
refv "$IC" "$BEF; during none; after #41 (3.13.0), #42 (3.14.0)" p10-after-item-before-carrying 'items counted (after-item not on the carrying release or later)'
refv "$IC" "$BEF; during none; after #41 (4.0.0)" p5-after-item-other-major 'change (after-item outside the A3'"'"'s series)'
sub2 "$IC" "$BEF; during none; after #41 (4.0.0)" change 'not comparable (release moved from 3.12 to 4.0)'; cp "$T/m.md" "$T/m2.md"; sub target 'none (readings not comparable)' "$T/m2.md"
c4 "$T/m.md"; ck p5-release-moved-change-ok "0 ok v4" "$RC $OUT"
refv "$IC" "before #31 (3.12.0); after #41 (3.14.0)" p6-no-during-not-in-grammar 'items counted (not in its grammar)'
# an override experiment: no plugin-change check runs, items without their release pass (D14)
sub2 countermeasure 'qa-brief-names-runner (started 2026-11-09)' "$IC" 'before #31, #32, #35; during none; after #41, #42'
c4 "$T/m.md"; ck p0-override-experiment-items-without-release-ok "0 ok v4" "$RC $OUT"
# the order and the gates of section 4 (template order of keys, the order listed within a key, at most once, P1/P2/P6 stop the rest)
sub2 'measure targeted' 'none (needs a plugin change)' "$IC" "$BEF; during none; after #41 (3.13.0), #42 (3.14.0)"; c4 "$T/m.md"; both
ck p-order-across-keys "1 refused: measure targeted (plugin-change experiment without a measure)|refused: items counted (after-item not on the carrying release or later)" "$RC_OUT"
refv "$IC" "before #29 (3.11.0), #30, #31 (3.12.0), #33; during none; $AFT" p-order-within-key-and-once 'items counted (item without its release)|refused: items counted (before-item outside the A3'"'"'s series)'
sub2 countermeasure 'plugin change in factory 3.14 (proposed in A3 https://x/1)' 'measure targeted' 'none (needs a plugin change)'; c4 "$T/m.md"; both
ck p1-stops-p2-to-p10 "1 refused: countermeasure (not in its grammar)" "$RC_OUT"
sub2 'series and release' 'three; factory 3.14.0' before 'not captured (no before-item)'; c4 "$T/m.md"; both
ck p2-stops-p3-to-p10 "1 refused: series and release (not in its grammar)" "$RC_OUT"
sub2 "$IC" "before #31 (3.12.0); after #41 (4.0.0)" change '-1 — toward the intended direction (down)'; c4 "$T/m.md"; both
ck p6-stops-p5 "1 refused: items counted (not in its grammar)" "$RC_OUT"
# semvers are compared as numbers: series 3.9, carrying release 3.10.0, before-items on 3.9.x (a text compare puts 3.9.0 after 3.10.0)
sed -e 's/^- series and release: 3\.12;/- series and release: 3.9;/' -e 's/factory 3\.14\.0 (proposed/factory 3.10.0 (proposed/' \
    -e 's/^- before: .*/- before: 1 (2 of 2; items #31, #32; factory 3.9.0, 3.9.1)/' \
    -e 's/^- items counted: .*/- items counted: before #31 (3.9.0), #32 (3.9.1); during none; after #41 (3.10.0), #42 (3.10.0)/' \
    -e 's/in series 3\.12$/in series 3.9/' -e 's/series 3\.12)$/series 3.9)/' "$OK" > "$T/num.md"
c4 "$T/num.md"; ck p-semver-compared-as-numbers "0 ok v4" "$RC $OUT"
# a plugin-change countermeasure without a measure of the proposal is never an experiment: P3 keeps the run from claiming one

# ============================================================ 348-a3 section 6: the interim releases line
IR='interim releases'
L2='2: 3.14.1 #350 (urgent fix of the merge gate); 3.14.2 #352 #353 (the person asked for it) — runs with one: 2 of 4 in series 3.12'
okv "$IR" "$L2" i-two-entries-ok
refv "$IR" "${L2/2:/1:}" i-count-does-not-match 'interim releases (count does not match the entries)'
refv "$IR" "2: 3.14.1 (urgent fix of the merge gate); 3.14.2 #352 #353 (the person asked for it) — runs with one: 2 of 4 in series 3.12" i-entry-without-ticket 'interim releases (not in its grammar)'
refv "$IR" "${L2/2 of 4/5 of 4}" i-more-runs-with-one-than-runs 'interim releases (more runs with one than runs)'
refv "$IR" "${L2/2 of 4/0 of 4}" i-zero-runs-with-one 'interim releases (more runs with one than runs)'
refv "$IR" "${L2/series 3.12/series 3.13}" i-series-differs 'interim releases (series differs from the series and release line)'
okv "$IR" "not captured (the run's interim releases line could not be read)" i-not-captured-ok
# round 4 (security L2): the first form beside a series and release line with no series (an override A3, as 4.2's last row)
OVC='qa-brief-names-runner (started 2026-11-09)'; OVI='before #31, #32, #35; during none; after #41, #42'
sub2 countermeasure "$OVC" "$IC" "$OVI"; cp "$T/m.md" "$T/ov.md"
sub 'series and release' foo "$T/ov.md"; cp "$T/m.md" "$T/ovfoo.md"
sub "$IR" "$L2" "$T/ovfoo.md"; c4 "$T/m.md"; both
ck i-no-series "1 refused: interim releases (no series on the series and release line)" "$RC_OUT"
sub "$IR" "not captured (the run's interim releases line could not be read)" "$T/ovfoo.md"; c4 "$T/m.md"
ck i-no-series-not-captured-ok "0 ok v4" "$RC $OUT"
sub "$IR" "$L2" "$T/ov.md"; c4 "$T/m.md"; ck i-override-a3-with-series-ok "0 ok v4" "$RC $OUT"
grep -v '^- series and release: ' "$T/m.md" > "$T/nosr.md"; c4 "$T/nosr.md"
ck i-no-series-line-absent 1 "$(printf '%s\n' "$OUT" | grep -c '^refused: interim releases (no series on the series and release line)$')"
ck i-no-series-line-absent-no-series-differs 0 "$(printf '%s\n' "$OUT" | grep -c 'series differs')"
okv "$IR" "not captured (the run's Factory run section is not readable)" i-not-captured-section-ok
refv "$IR" "" i-blank 'interim releases (blank)'
refv "$IR" "3.14.1 #350 (urgent fix of the merge gate)" i-no-count-not-in-grammar 'interim releases (not in its grammar)'
grep -v '^- interim releases: ' "$OK" > "$T/noir.md"; c4 "$T/noir.md"; ck i-absent-ok "0 ok v4" "$RC $OUT"
awk '{ print } /^- interim releases: / { print }' "$OK" > "$T/m.md"; c4 "$T/m.md"; both; ck i-repeated "1 refused: interim releases (repeated)" "$RC_OUT"
awk -v l="$(grep '^- interim releases: ' "$OK")" '/^- interim releases: / { next } /^- run timing: / { print l } { print }' "$OK" > "$T/m.md"; c4 "$T/m.md"
ck i-before-guardrails-refused 1 "$RC"; ck i-before-guardrails-out-of-order 1 "$(printf '%s\n' "$OUT" | grep -c '^refused: interim releases (out of order)$')"
awk -v l="$(grep '^- interim releases: ' "$OK")" '/^- interim releases: / { next } { print } /^- still uncertain: / { print l }' "$OK" > "$T/m.md"; c4 "$T/m.md"
ck i-after-still-uncertain-refused 1 "$RC"; ck i-after-still-uncertain-out-of-order 1 "$(printf '%s\n' "$OUT" | grep -c '^refused: interim releases (out of order)$')"
V3="$REPO/tests/factory/fixtures/a3/v3-ok.md"
awk '/^- still uncertain:/ { print "- interim releases: 1: 3.1.1 #4 (a fix) — runs with one: 1 of 1 in series 3.1" } { print }' "$V3" > "$T/m.md"; c4 "$T/m.md"; both
ck i-not-part-of-v3 "1 refused: interim releases (not part of v3)" "$RC_OUT"
# without the line every refusal is the same as on main (the v4 track and the order checks unchanged): the v4 fixture of #286
c4 "$REPO/tests/factory/fixtures/a3/v4-ok.md"; ck i-v4-fixture-without-the-line-ok "0 ok v4" "$RC $OUT"

# --- through #347's seam: a `## Factory run` body fixture, run-state.sh interim-releases, the A3 line by the 6.1 table, then the check
fr() { printf '# Map\n\n## Factory run\n\n- started: 2026-12-01T09:00:00Z\n- closed in this run: #350 https://x, #352 https://x, #353 https://x\n%s\n' "$1" >"$T/body.md"; }
# a3line <j> <r>: the Lead's step 9 by the 6.1 table: prints the A3 line, or nothing when the line is left out
a3line() {
  local out rc k
  out="$(bash "$RS" interim-releases "$T/body.md" 2>/dev/null)"; rc=$?
  case "$rc" in
    0) [ -n "$out" ] || return 0
       k="$(printf '%s\n' "$out" | grep -c .)"
       printf -- '- interim releases: %s: %s — runs with one: %s of %s in series 3.12\n' "$k" "$(printf '%s\n' "$out" | awk 'NR > 1 { printf "; " } { printf "%s", $0 }')" "$1" "$2" ;;
    3) return 0 ;;
    2) printf -- "- interim releases: not captured (the run's interim releases line could not be read)\n" ;;
    *) printf -- "- interim releases: not captured (the run's Factory run section is not readable)\n" ;;
  esac
}
put() { awk -v l="$1" '/^- interim releases: / { if (l != "") print l; next } { print }' "$OK" > "$T/s.md"; }
fr '- interim releases: 3.14.1 #350 (urgent fix of the merge gate); 3.14.2 #352 #353 (the person asked for it)'
l="$(a3line 2 4)"; ck s13-example-line "- interim releases: $L2" "$l"; put "$l"; c4 "$T/s.md"; ck s13-example-a3-ok "0 ok v4" "$RC $OUT"
fr '- interim releases: none'; l="$(a3line 1 4)"; ck s13-none-leaves-the-line-out "" "$l"; put "$l"; c4 "$T/s.md"
ck s13-none-a3-ok-without-the-line "0 ok v4 0" "$RC $OUT $(grep -c '^- interim releases:' "$T/s.md")"
fr ''; l="$(a3line 1 4)"; ck s13-no-line-leaves-the-line-out "" "$l"
fr '- interim releases: 3.14.1 (no ticket)'; l="$(a3line 1 4)"
ck s13-bad-entry-not-captured "- interim releases: not captured (the run's interim releases line could not be read)" "$l"; put "$l"; c4 "$T/s.md"; ck s13-bad-entry-a3-ok "0 ok v4" "$RC $OUT"
printf '# Map\n\nno section\n' >"$T/body.md"; l="$(a3line 1 4)"
ck s13-no-section-not-captured "- interim releases: not captured (the run's Factory run section is not readable)" "$l"; put "$l"; c4 "$T/s.md"; ck s13-no-section-a3-ok "0 ok v4" "$RC $OUT"
fr '- interim releases: 3.14.1 #350 (a reason of any length, which #347 accepts whole, and the A3 copies unchanged because no cap is added here at all)'
l="$(a3line 1 4)"; put "$l"; c4 "$T/s.md"; ck s13-long-reason-copied-whole-ok "0 ok v4" "$RC $OUT"
fr '- interim releases: 2026.12.1+b7 #350 (a project version, not a semver)'; l="$(a3line 1 1)"; put "$l"; c4 "$T/s.md"; ck s13-non-semver-version-ok "0 ok v4" "$RC $OUT"

# ============================================================ a3.md text (348-a3 sections 3, 5, 6, 7, 8): one key phrase per rule
A3N="$(nb "$A3")"
has t-a3-section-5-opening-points-to-12 "$A3N" "unless a plugin change is the run's experiment (section 12)"
ck t-a3-has-a-section-12 1 "$(grep -c '^## 12\. ' "$A3")"
has t-a3-countermeasure-plugin-change-form "$A3N" 'plugin change in factory <C> (proposed in A3 '
has t-a3-proposal-measure-part "$A3N" '(measure <number> <field>, <down|up>[, target <number>])'
has t-a3-items-counted-template "$A3" '- items counted: before <#a (<semver>), #b (<semver>) | none>; during <#c (<semver>) | none>; after <#d (<semver>), #e (<semver>) | none>'
has t-a3-answer-new-series-entry "$A3N" 'new series from <M.N>: <YYYY-MM-DD>'
ck t-a3-new-series-sentence-not-a-second-grammar 1 "$(grep -c 'Grammar of an entry' "$A3")"
has t-a3-interim-line-form "$A3" '- interim releases: <k>: <entry>[; <entry>]… — runs with one: <j> of <r> in series <M.N>'
has t-a3-interim-reads-the-seam "$A3" 'scripts/run-state.sh" interim-releases'
has t-a3-interim-not-captured-line "$A3" "the run's interim releases line could not be read"
has t-a3-interim-not-captured-section "$A3" "the run's Factory run section is not readable"
has t-a3-section-11-older-newest "$A3N" 'never from an older series whose newest `standard` fingerprint differs'
ck t-a3-section-9-names-interim-releases 1 "$(awk '/^## 9\. / { on = 1; next } /^## 10\. / { on = 0 } on' "$A3" | grep -c 'interim releases' | awk '{ print ($1 > 0) }')"
ck t-a3-check-header-names-interim-releases 1 "$(sed -n '1,14p' "$AC" | grep -c 'interim releases' | awk '{ print ($1 > 0) }')"
has t-a3-check-header-keeps-ok-v4 "$AC" 'ok v4'
has t-a3-check-header-keeps-version-list "$AC" 'a version not 1, 2, 3 or 4'
has t-a3-marker-stays-v4 "$A3" '<!-- factory:a3 v4 -->'

# ============================================================ baseline.md text (348-series sections 3 to 6)
BAN="$(nb "$BA")"
has t-ba-minor-starts-none "$BAN" 'A minor release starts none either'
has t-ba-major-starts-a-series "$BAN" 'A new major starts a new series'
has t-ba-start-is-the-lowest-release-of-a-major "$BAN" "lowest release among that major's records"
has t-ba-person-start-skip-line "$BA" 'skipped: A3 <url> (new series from <M.N> is not above every earlier record)'
has t-ba-person-start-grammar-skip-line "$BA" 'skipped: A3 <url> (answer line not in its grammar)'
has t-ba-reads-the-person-start "$BAN" 'new series from <M.N>: <YYYY-MM-DD>'
has t-ba-item-5-the-releases-standard "$BAN" "The release's standard."
has t-ba-exclusion-line-unchanged "$BA" '`excluded: #<id> <url> (standard differs under <M.N>; the declared release step was skipped, see andon kind 6)`'
has t-ba-carry-on-a-new-series "$BAN" 'When a new series starts'
has t-ba-carry-uses-newest-standard "$BAN" 'newest `standard` of the older series'
has t-ba-items-by-release-line "$BA" '- items by release: factory <semver>: #<id>'
has t-ba-items-by-release-none "$BA" '- items by release: none'
has t-ba-records-line-general-rule "$BAN" 'the schemas the series holds, ascending'
has t-ba-v5-overturned-reason "$BAN" 'counted with the v5 meaning'
has t-ba-per-measurement-series "$BAN" 'per measurement series'
hasnt t-ba-no-per-factory-release "$BA" 'per factory release'
hasnt t-ba-no-arrow-series-mn "$BA" '→ series `M.N`'
hasnt t-ba-no-exactly-as-a-new-minor "$BA" 'exactly as a new minor does'
hasnt t-ba-no-new-minor-starts-a-series "$BA" 'A new minor starts a new series'
hasnt t-ba-no-cannot-arise "$BA" 'cannot arise from release series'
hasnt t-ba-no-v6-cannot-share "$BA" 'nor can v6 share a series'
hasnt t-ba-runs-not-placed-by-stated-mn "$BA" '`series and release` (its `<M.N>`)'
has t-ba-runs-keep-the-skip-line "$BA" '`skipped: A3 <url> (series <M.N> has no block)`'
has t-ba-worked-body-current-2-0 "$BA" '### Series 2.0 — current'
has t-ba-worked-body-history-1-1 "$BA" '### Series 1.1 — replaced by 2.0 (first item pending)'
has t-ba-worked-body-items-by-release "$BA" '- items by release: factory 1.1.0: #5'
ck t-ba-no-hand-edit-sentence-once 1 "$(grep -c 'Do not edit a figure: the next update rewrites this whole body.' "$BA")"
has t-ba-marker-stays-v1 "$BA" '<!-- factory:baseline v1 -->'

# ============================================================ hansei.md, the ADRs, the glossary (348-series section 7)
has t-ha-keeps-v6-sentence "$HA" 'keeps v6: the series rule changed in the baseline'
ck t-ha-series-row-across-minor-and-patch 1 "$(grep '^| `series` |' "$HA" | grep -c 'across minor and patch releases')"
has t-ha-marker-v6 "$HA" '<!-- factory:hansei v6 -->'
has t-ha-versions-read-unchanged "$HA" '**Which versions the standard reads.** v3, v4, v5 and v6.'
ADR30="$(ls "$REPO"/docs/adr/0030-*.md)"; ADR12="$(ls "$REPO"/docs/adr/0012-*.md)"
ck t-adr-0030-accepted 1 "$(grep -ciE '^(status: accepted|- status: accepted|\*\*status\*\*: accepted)' "$ADR30")"
ck t-adr-0030-consequences 1 "$(grep -c '^## Consequences' "$ADR30")"
ck t-adr-0012-amended-by-0030 1 "$(grep -ciE 'status: proposed, amended by 0030' "$ADR12")"
hasnt t-context-no-major-resets-the-baseline "$REPO/CONTEXT.md" 'a major release resets the baseline'
has t-context-major-or-person-starts "$(nb "$REPO/CONTEXT.md")" 'starts a new measurement series'
# ============================================================ the series rule replayed (348-series 3.3, 4, 5): baseline_replay.py body
# The expected lines (fixtures/series348/expected.tsv) were written from the contract before the replay ran. Records are built from
# fixtures/series348/record.md with the values of records.tsv; A3s carry only the marker and their answer line.
PY="$REPO/tests/factory/baseline_replay.py"
hex() { printf '%s' "$1" | shasum -a 256 | cut -c1-64; }
url() { printf 'https://example.invalid/shop/issues/%s#issuecomment-9%s' "$1" "$1"; }
mkrec() {  # mkrec <name> -> one JSON line, the shape Find records returns
  local row n it ver rel tag ca ser ovt; row="$(grep -E "^$1	" "$FX/records.tsv")"
  IFS="$(printf '\t')" read -r n it ver rel tag ca ser ovt <<EOF2
$row
EOF2
  sed -e "s/@VER@/$ver/" -e "s/@ITEM@/$it/g" -e "s/@SERIES@/$ser/" -e "s/@REL@/$rel/" -e "s/@STD@/$(hex "$tag")/" -e "s/@OVT@/$ovt/" "$FX/record.md" > "$T/rec-$n.md"
  jq -cn --arg id "9$it" --arg url "$(url "$it")" --arg ca "$ca" --rawfile body "$T/rec-$n.md" '{id: ($id|tonumber), html_url: $url, created_at: $ca, body: $body}'
}
mka3() {  # mka3 <name> -> one JSON line, the shape Find A3s returns
  local row n cid ca ans; row="$(grep -E "^$1	" "$FX/a3s.tsv")"
  IFS="$(printf '\t')" read -r n cid ca ans <<EOF2
$row
EOF2
  printf '<!-- factory:a3 v4 -->\n## A3: run #40 Synthetic map\n\n- run: #40 — closed\n- answer: %s\n' "$ans" > "$T/a3-$n.md"
  jq -cn --arg id "$cid" --arg url "https://example.invalid/shop/issues/40#issuecomment-$cid" --arg ca "$ca" --rawfile body "$T/a3-$n.md" '{id: ($id|tonumber), html_url: $url, created_at: $ca, body: $body}'
}
grep -v '^#' "$FX/scenarios.tsv" | while IFS="$(printf '\t')" read -r sc rel tag recs a3s what; do
  : > "$T/r-$sc.jsonl"; : > "$T/a-$sc.jsonl"
  for n in $(echo "$recs" | tr ',' ' '); do mkrec "$n" >> "$T/r-$sc.jsonl"; done
  [ "$a3s" = "-" ] || for n in $(echo "$a3s" | tr ',' ' '); do mka3 "$n" >> "$T/a-$sc.jsonl"; done
  python3 -I "$PY" body "$T/r-$sc.jsonl" "$rel" - "$T/a-$sc.jsonl" "$(hex "$tag")" > "$T/out-$sc.md" 2>"$T/err-$sc"
done
# expand <text>: the tags of expected.tsv to their values
expand() {
  local x="$1" t
  for t in S12 S13 S13x S40 S41 S42 S43 S50; do x="${x//<$t>/$(hex "$t")}"; done
  for t in 11 12 13 14 15 16 17 18 20 21 22; do x="${x//<u$t>/$(url "$t")}"; done
  for t in 41:9541 42:9542 43:9543 4x:9544; do x="${x//<a${t%%:*}>/https://example.invalid/shop/issues/40#issuecomment-${t#*:}}"; done
  printf '%s' "$x"
}
grep -v '^#' "$FX/expected.tsv" | while IFS="$(printf '\t')" read -r sc kind text; do
  [ -n "$sc" ] || continue
  want="$(expand "$text")"; f="$T/out-$sc.md"
  case "$kind" in
    line) grep -qxF -- "$want" "$f" && r=ok || r=FAIL ;;
    frag) grep -qF -- "$want" "$f" && r=ok || r=FAIL ;;
    absent) grep -qF -- "$want" "$f" && r=FAIL || r=ok ;;
  esac
  echo "$r" >> "$T/series-results"
  [ "$r" = ok ] && echo "ok   series-$sc $kind: $(printf '%s' "$text" | cut -c1-70)" || { echo "FAIL series-$sc $kind: $text"; [ -s "$T/err-$sc" ] && sed 's/^/     /' "$T/err-$sc" | tail -3; }
done
ck series-replay-every-expected-line 0 "$(grep -c FAIL "$T/series-results")"
ck series-replay-lines-were-checked 1 "$([ "$(grep -c . "$T/series-results")" -ge 40 ] && echo 1 || echo 0)"
# the person's start never moves a record already placed: series 3.12 reads the same with and without the 4.2 start
blk312() { awk '/^### Series 3\.12 / { f = 1; next } /^### |^## / { f = 0 } f && !/^- previous series/' "$1"; }
ck series-start-moves-no-earlier-record "$(blk312 "$T/out-S1n.md")" "$(blk312 "$T/out-S1.md")"
# a pure function of the records: the update run twice, and on the records in another order, gives the same text
revlines < "$T/r-S1.jsonl" > "$T/r-S1-rev.jsonl"
ck series-record-order-does-not-matter "$(cat "$T/out-S1.md")" "$(python3 -I "$PY" body "$T/r-S1-rev.jsonl" 4.2.0 - "$T/a-S1.jsonl" "$(hex S42)")"
# every record named in a series block is named once in its items by release line (excluded, skipped and calibration records never)
ck series-items-by-release-covers-every-item "$(grep -E '^- items: [1-9]' "$T/out-S1e.md" | grep -oE '#[0-9]+ ' | tr -d ' ' | sort | paste -sd' ' -)" "$(grep '^- items by release: ' "$T/out-S1e.md" | grep -oE '#[0-9]+' | sort | paste -sd' ' -)"

# ============================================================ runs placed by their release (348-series section 6): runs_replay.py
RPY="$REPO/tests/factory/runs_replay.py"; V4="$REPO/tests/factory/fixtures/a3/v4-ok.md"
run_a3() {  # run_a3 <map> <stated M.N> <semver> <created_at> -> one JSON line
  sed -e "s/^- run: .*/- run: #$1 — closed/" -e "s/^- series and release: [0-9.]*; factory [0-9.]*;/- series and release: $2; factory $3;/" "$V4" > "$T/run-$1.md"
  jq -cn --arg url "https://example.invalid/issues/$1#issuecomment-$1" --arg ca "$4" --rawfile body "$T/run-$1.md" '{html_url: $url, created_at: $ca, body: $body}'
}
run_a3 500 3.10 3.10.0 2027-01-01T10:00:00Z > "$T/runs6.jsonl"
python3 -I "$RPY" runs "$T/runs6.jsonl" 3.12,3.9 > "$T/runs6.out"
ck s5-old-a3-goes-in-the-series-its-release-falls-in "#500" "$(awk '/^### Series 3\.9$/ { f = 1; next } /^### / { f = 0 } f && /^- runs: 1 runs: /' "$T/runs6.out" | grep -oE '#500')"
ck s5-no-skip-line-for-it 0 "$(grep -c 'skipped: A3' "$T/runs6.out")"
run_a3 501 2.8 2.8.0 2027-01-02T10:00:00Z > "$T/runs7.jsonl"
python3 -I "$RPY" runs "$T/runs7.jsonl" 3.9 > "$T/runs7.out"
ck s5-release-in-no-block-keeps-the-skip-line "- skipped: A3 https://example.invalid/issues/501#issuecomment-501 (series 2.8 has no block)" "$(grep 'skipped: A3' "$T/runs7.out")"
done_
