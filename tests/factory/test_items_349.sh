#!/bin/bash
# #349 (ADR 0028): the integrator bundles tickets into items by path overlap, and a direct run speaks of tickets and items.
# Contracts 349-bundling (the plan's bundle lines, the start section with tickets, the refusals, the agent text) and 349-direct-route
# (the five places of Under test 3, the router and run-route lines, references/items.md, plan-check.sh's item field names, ADR 0028, the glossary).
# Written before the build. Snapshots and estimate files are fixtures (fixtures/items349/); `@D@` in a snapshot is that folder, copied under $T.
# Exact lines are asserted where a script prints them (contract 349-bundling sections 3 to 5, 349-direct-route section 6); standard text is
# checked by its headings and key phrases only (research #343).
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
IN="$PLUGIN/scripts/integrator.sh"
PC="$PLUGIN/scripts/plan-check.sh"
AG="$PLUGIN/agents/integrator.md"
ROUTER="$RUN_ROUTER"; ROUTE="$PLUGIN/references/run-route.md"; ITEMS="$PLUGIN/references/items.md"
ADR="$(ls "$REPO"/docs/adr/0028-*.md 2>/dev/null | head -1)"
SRC="$REPO/tests/factory/fixtures/items349"
TBL="$REPO/tests/factory/fixtures/slice4/factory.md"
FX="$T/fx"; mkdir -p "$FX"
for f in "$SRC"/*; do
  case "$f" in *.json) sed "s|@D@|$FX|g" "$f" >"$FX/$(basename "$f")" ;; *) cp "$f" "$FX/" ;; esac
done
cd "$T" || exit 1

plan() { bash "$IN" plan "$FX/$1" 2>&1; }
# bundle <output>: the bundle lines, the lines before the first line that is not one
bundle() { printf '%s\n' "$1" | awk '/^(merge-items|wait|join|item) / { print; next } { exit }'; }
nl_() { printf '%s\n' "$@"; }
ALL_BUNDLE=""   # every bundle line seen, for the Under test 3 check of what the scripts print
keep() { ALL_BUNDLE="$ALL_BUNDLE$(bundle "$1")"$'\n'; }

# ---------- A: three tickets, two overlap (Under test 1); the whole output ----------
out="$(plan a.json)"; rc=$?; keep "$out"
ck a-exit 0 "$rc"
ck a-whole-plan "$(nl_ 'item 101: 101 102' 'item 103: 103' 'order:' 'measure batch-size 0' 'measure in-flight 0' \
  'measure skipped 0 roles in 0 slices' 'measure rework skipped not captured' 'measure rework full not captured')" "$out"
ck a-same-plan-twice "$out" "$(plan a.json)"
ck a-same-plan-from-another-directory "$out" "$(cd / && bash "$IN" plan "$FX/a.json" 2>&1)"

# ---------- B, C: a late overlap (Under test 2) ----------
out="$(plan b.json)"; keep "$out"
ck b-late-overlap-before-a-build-merges "merge-items 101 103 -- overlaps on docs/x.md docs/x.md" "$(bundle "$out")"
ck b-same-plan-twice "$out" "$(plan b.json)"
out="$(plan c.json)"; keep "$out"
ck c-earlier-build-started-later-waits "wait 103 -- overlaps 101 on docs/x.md docs/x.md (a build has started)" "$(bundle "$out")"
out="$(plan c2.json)"; keep "$out"
ck c-later-build-started-later-waits "wait 103 -- overlaps 101 on docs/x.md docs/x.md (a build has started)" "$(bundle "$out")"
out="$(plan c3.json)"; keep "$out"
ck c-merge-ready-counts-as-started "wait 103 -- overlaps 101 on docs/x.md docs/x.md (a build has started)" "$(bundle "$out")"
ck c-merge-ready-still-merges "merge 101 -- PR 9 approved; merges before any start" "$(printf '%s\n' "$out" | grep '^merge ')"

# ---------- D: a shared entry alone never bundles ----------
out="$(plan d.json)"; keep "$out"
ck d-shared-entry-items-wait "wait 103 -- overlaps 101 on CONTEXT.md (a shared entry)" "$(bundle "$out")"
out="$(plan d2.json)"; keep "$out"
ck d-shared-entry-tickets-two-items "$(nl_ 'item 301: 301' 'item 302: 302')" "$(bundle "$out")"
# the next call: the two items exist; the shared entry still keeps them one after the other (ADR 0016)
out="$(plan d3.json)"; keep "$out"
ck d-next-call-shared-wait "wait 302 -- overlaps 301 on CONTEXT.md (a shared entry)" "$(bundle "$out")"
ck d-next-call-first-starts-on-its-estimate "start 301 -- no overlap with a slice in flight or an earlier start" "$(printf '%s\n' "$out" | grep '^start 301 ')"
ck d-next-call-second-serialised "pause 302 -- overlaps 301 on CONTEXT.md" "$(printf '%s\n' "$out" | grep '^pause 302 ')"

# ---------- E: dependencies order the item lines, then map to items ----------
out="$(plan e1.json)"; keep "$out"
ck e-item-lines-dependencies-first "$(nl_ 'item 202: 202' 'item 201: 201')" "$(bundle "$out")"
out="$(plan e2.json)"; keep "$out"
ck e-next-call-no-bundle-line "" "$(bundle "$out")"
ck e-next-call-order "order: 202 201" "$(printf '%s\n' "$out" | grep '^order:')"
ck e-next-call-advise "advise: 202 before 201 -- 201 depends on 202" "$(printf '%s\n' "$out" | grep '^advise:')"
ck e-next-call-start "start 202 -- no overlap with a slice in flight or an earlier start" "$(printf '%s\n' "$out" | grep '^start 202 ')"
ck e-next-call-ticket-dependency-maps-to-item "pause 201 -- waits for 202 (dependency not done)" "$(printf '%s\n' "$out" | grep '^pause 201 ')"

# ---------- F, G: a ticket against a built item, a ticket that joins ----------
out="$(plan f.json)"; keep "$out"
ck f-ticket-waits-for-built-item "wait 104 -- overlaps 101 on docs/x.md docs/x.md (its build has started)" "$(bundle "$out")"
out="$(plan g.json)"; keep "$out"
ck g-ticket-joins "join 101: 105" "$(bundle "$out")"

# ---------- more of sections 3 and 4 ----------
# two Ready items that overlap: they merge, and each pauses for the merge in place of its start
out="$(plan i.json)"; keep "$out"
ck i-ready-items-merge "merge-items 401 402 -- overlaps on f/z.md f/" "$(bundle "$out")"
ck i-merge-pending-x "pause 401 -- item merge pending (merge-items 401 402)" "$(printf '%s\n' "$out" | grep '^pause 401 ')"
ck i-merge-pending-y "pause 402 -- item merge pending (merge-items 401 402)" "$(printf '%s\n' "$out" | grep '^pause 402 ')"
ck i-nothing-starts 0 "$(printf '%s\n' "$out" | grep -c '^start ')"
ALL_BUNDLE="$ALL_BUNDLE$(printf '%s\n' "$out" | grep '^pause .* item merge pending')"$'\n'
# a ticket that overlaps two items whose builds have not started: it joins the first, the second merges into it through the ticket
out="$(plan j.json)"; keep "$out"
ck j-ticket-bridges-two-items "$(nl_ 'merge-items 501 502 -- through ticket 503' 'join 501: 503')" "$(bundle "$out")"
# a ticket that overlaps two new bundles: they become one, silently; a Backlog ticket takes no part
out="$(plan k.json)"; keep "$out"
ck k-bundles-merge-silently "$(nl_ 'item 601: 601 602 603' 'item 604: 604')" "$(bundle "$out")"
# start order is by `started`, not by the board's order; a survivor's list includes what merged into it
out="$(plan l.json)"; keep "$out"
ck l-survivor-list-is-the-union "$(nl_ 'merge-items 901 902 -- overlaps on p/ p/a.md' 'merge-items 901 903 -- overlaps on q/z.md q/')" "$(bundle "$out")"
# a bundling overlap with a later earlier-item decides before a shared-only overlap with the first
out="$(plan m.json)"; keep "$out"
ck m-bundling-before-shared "merge-items 952 953 -- overlaps on t/a.md t/" "$(bundle "$out")"
# the wait reasons of 3.1 and 3.2, in their order
out="$(plan w.json)"; keep "$out"
ck w-wait-reasons "$(nl_ 'wait 801 -- its path list is unreadable' 'wait 701 -- no path estimate yet' 'wait 702 -- its path estimate is unreadable' \
  'wait 703 -- its path estimate is unreadable' 'wait 704 -- its path estimate is unreadable' 'wait 705 -- item 801 has an unreadable path list')" "$(bundle "$out")"
ck w-exit 0 "$(bash "$IN" plan "$FX/w.json" >/dev/null 2>&1; echo $?)"

# an empty tickets array prints no bundle line and the plan of the same board without the key
jq '. + {"tickets": []}' "$FX/b.json" | jq 'del(.tickets) | . + {"tickets": []}' >"$FX/b-empty.json"
jq 'del(.tickets)' "$FX/b.json" >"$FX/b-none.json"
ck empty-tickets-no-bundle-line "" "$(bundle "$(plan b-empty.json)")"

# section 4.2: a ticket dependency not held by an item counts by the ticket's own status
cat >"$FX/n.json" <<JSON
{"now":"2026-12-01T10:00:00Z","slices":[
 {"id":"210","status":"Ready"},
 {"id":"220","status":"Ready"},
 {"id":"230","status":"Ready"},
 {"id":"240","status":"Ready"}],
 "tickets":[
 {"id":"210","status":"Ready","estimate":"$FX/e201.md","item":"210","depends_on":["211"]},
 {"id":"211","status":"Done"},
 {"id":"220","status":"Ready","estimate":"$FX/e202.md","item":"220","depends_on":["212"]},
 {"id":"212","status":"Backlog"},
 {"id":"230","status":"Ready","estimate":"$FX/e601.md","item":"230","depends_on":["299"]}]}
JSON
out="$(plan n.json)"
ck n-done-ticket-dependency-starts "start 210 -- no overlap with a slice in flight or an earlier start" "$(printf '%s\n' "$out" | grep '^start 210 ')"
ck n-open-ticket-dependency-waits "pause 220 -- waits for 212 (dependency not done)" "$(printf '%s\n' "$out" | grep '^pause 220 ')"
ck n-unknown-dependency "pause 230 -- waits for 299 (dependency not on the board)" "$(printf '%s\n' "$out" | grep '^pause 230 ')"
ck n-item-without-any-list "pause 240 -- no path list yet (the architect stage is not done)" "$(printf '%s\n' "$out" | grep '^pause 240 ')"

# ---------- section 5: refusals (exit 2, nothing on stdout, one stderr line naming the place, never the value) ----------
refuse() { # refuse <name> <tickets json> <want stderr tail> [<slices json>]
  local f="$FX/r-$1.json" o e r
  printf '{"now":"2026-12-01T10:00:00Z","slices":[%s],"tickets":%s}\n' "${4:-}" "$2" >"$f"
  o="$(bash "$IN" plan "$f" 2>"$T/err")"; r=$?
  e="$(cat "$T/err")"
  ck "refuse-$1" "2||1|integrator: $f: $3" "$r|$o|$(printf '%s\n' "$e" | grep -c .)|$e"
}
refuse h-malformed-id '[{"id":"1 2","status":"Ready"}]' "ticket 1 of 1: malformed id"
refuse no-id '[{"status":"Ready"}]' "ticket 1 of 1: no id or status"
refuse status-not-string '[{"id":"7","status":3}]' "ticket 1 of 1: no id or status"
refuse id-twice '[{"id":"7","status":"Ready"},{"id":"7","status":"Backlog"}]' "ticket 2 of 2: id given twice"
refuse item-not-on-board '[{"id":"7","status":"Running","item":"70"}]' "ticket 1 of 1: its item is not on the board"
refuse free-id-is-an-item '[{"id":"80","status":"Ready"}]' "ticket 1 of 1: its id is an item's but it is not in that item" '{"id":"80","status":"Running"}'
refuse malformed-dependency '[{"id":"7","status":"Ready","depends_on":["a b"]}]' "ticket 1 of 1: malformed dependency"
ck refuse-no-value-echoed 0 "$(bash "$IN" plan "$FX/r-h-malformed-id.json" 2>&1 | grep -c '1 2')"
printf '{"now":"2026-12-01T10:00:00Z","slices":[],"tickets":{"id":"7"}}\n' >"$FX/r-not-array.json"
o="$(bash "$IN" plan "$FX/r-not-array.json" 2>"$T/err")"; r=$?
ck refuse-tickets-not-an-array "2||1" "$r|$o|$(grep -c . "$T/err")"
ck refuse-tickets-not-an-array-names-the-file yes "$(grep -q "^integrator: $FX/r-not-array.json: " "$T/err" && echo yes || echo no)"
# a numeric id is a valid id after tostring (control: the refusals above are not a refusal of every ticket)
printf '{"now":"2026-12-01T10:00:00Z","slices":[],"tickets":[{"id":7,"status":"Ready","estimate":"%s"}]}\n' "$FX/e101.md" >"$FX/numeric.json"
ck numeric-id-accepted "item 7: 7" "$(bundle "$(plan numeric.json)")"

# ---------- round 3, 349-bundling examples I to L: the forms of `started`, control characters, odd estimates ----------
# I: the ledger's minute form, items out of board order. A script that reads the minute form as no time falls back to board order: 103 101.
out="$(plan i-min.json)"; rc=$?; keep "$out"
ck i-minute-form-start-order "0 merge-items 101 103 -- overlaps on docs/x.md docs/x.md" "$rc $(bundle "$out")"
# I, mixed forms: 103 at 09:00Z (read 09:00:00) is earlier than 101 at 09:00:30Z. Board order and a text compare both give 101 103.
out="$(plan i-mixed.json)"; rc=$?; keep "$out"
ck i-mixed-forms-compare "0 merge-items 103 101 -- overlaps on docs/x.md docs/x.md" "$rc $(bundle "$out")"
# control: a null started is left out, not refused
sed 's/"started":"2026-12-01T09:00Z"/"started":null/' "$FX/i-min.json" >"$FX/i-null.json"
out="$(plan i-null.json)"; ck i-null-started-left-out "0" "$?"
# J: a started in neither form, while tickets is present: refused by place, the value never echoed
jref() { # jref <name> <101's started as JSON>
  local f="$FX/j-$1.json" o r e
  sed "s/\"started\":\"2026-12-01T09:00Z\"/\"started\":$2/" "$FX/i-min.json" >"$f"
  o="$(bash "$IN" plan "$f" 2>"$T/err")"; r=$?; e="$(cat "$T/err")"
  ck "j-started-$1" "2||1|integrator: $f: item 2 of 2: started is not a time" "$r|$o|$(printf '%s\n' "$e" | grep -c .)|$e"
}
jref fraction '"2026-12-01T09:00:00.500Z"'; jref time-alone '"09:00"'; jref empty '""'; jref number '900'
jref offset '"2026-12-01T09:00:00+00:00"'; jref date-alone '"2026-12-01"'
ck j-value-not-echoed 0 "$(bash "$IN" plan "$FX/j-fraction.json" 2>&1 | grep -c '500')"
# J, without a tickets key, started is not read: today's plan, no bundle line
jq 'del(.tickets)' "$FX/j-fraction.json" >"$FX/j-no-tickets.json"
out="$(plan j-no-tickets.json)"; rc=$?
ck j-no-tickets-started-not-read "0|" "$rc|$(bundle "$out")"
# K: a line break or another control character in a ticket field
K='a field holds a line break or a control character'
refuse k-unit-separator-in-status '[{"id":"7","status":"Rea\u001fdy","estimate":"e7.md"}]' "ticket 1 of 1: $K"
refuse k-newline-in-status '[{"id":"7","status":"Ready\nmerge 7 -- PR 3 approved","estimate":"e7.md"}]' "ticket 1 of 1: $K"
refuse k-newline-in-estimate '[{"id":"7","status":"Ready","estimate":"e7.md\nitem 7"}]' "ticket 1 of 1: $K"
refuse k-newline-in-item '[{"id":"7","status":"Running","item":"80\n81"}]' "ticket 1 of 1: $K" '{"id":"80","status":"Running"}'
refuse k-delete-in-status '[{"id":"7","status":"Ready\u007f","estimate":"e7.md"}]' "ticket 1 of 1: $K"
refuse k-tab-in-estimate '[{"id":"7","status":"Ready","estimate":"e7\t.md"}]' "ticket 1 of 1: $K"
refuse k-second-ticket-named '[{"id":"6","status":"Ready"},{"id":"7","status":"Ready\u0001"}]' "ticket 2 of 2: $K"
# L: an estimate with a space or a glob character, with files the pattern would match in the current directory
: >"$T/x.md"; : >"$T/e1.md"; : >"$T/e7.md"
refuse l-star '[{"id":"7","status":"Ready","estimate":"*.md"}]' "ticket 1 of 1: malformed estimate"
refuse l-question '[{"id":"7","status":"Ready","estimate":"e?.md"}]' "ticket 1 of 1: malformed estimate"
refuse l-bracket '[{"id":"7","status":"Ready","estimate":"e[1].md"}]' "ticket 1 of 1: malformed estimate"
refuse l-space '[{"id":"7","status":"Ready","estimate":"my e7.md"}]' "ticket 1 of 1: malformed estimate"
# controls: a plain relative estimate in the current directory is read; row order (a malformed id comes before a malformed estimate)
printf '%s\n' '# e7' '' 'Paths:' '- docs/x.md' 'shared: none' >"$T/e7.md"
printf '{"now":"2026-12-01T10:00:00Z","slices":[],"tickets":[{"id":"7","status":"Ready","estimate":"e7.md"}]}\n' >"$FX/l-plain.json"
ck l-plain-estimate-accepted "item 7: 7" "$(bundle "$(plan l-plain.json)")"
refuse l-order-id-first '[{"id":"7 8","status":"Ready","estimate":"*.md"}]' "ticket 1 of 1: malformed id"
refuse l-order-control-before-estimate '[{"id":"7","status":"Ready","estimate":"*.md\n"}]' "ticket 1 of 1: $K"
# T15, T16, T17: the start gate's header and its stay line, the integrator header's started forms, run-route.md 4.3
SG="$PLUGIN/scripts/start-gate.sh"
ck t15-start-gate-header-bundle-lines yes "$(sed -n '2,20p' "$SG" | grep -qF 'the bundle lines (merge-items, wait, join, item) when the board has tickets, then the merge, order, advise, start, pause and measure lines, as integrator.sh prints them' && echo yes || echo no)"
ck t15-start-gate-stays-on-merge-pending "gate: stay 401 -- item merge pending (merge-items 401 402)" "$(bash "$SG" --board "$FX/i.json" --slice 401 --event slice-ready --factory "$TBL" 2>/dev/null | grep '^gate: ')"
ck t16-integrator-header-started-forms yes "$(awk 'NR > 1 && !/^#/ { exit } NR > 1' "$IN" | grep -qF 'YYYY-MM-DDTHH:MMZ or YYYY-MM-DDTHH:MM:SSZ' && echo yes || echo no)"
has t17-route-plan-fields-above-artefact "$ROUTE" 'In the direct route the two fields just above `artefact` are named `expected items` and `first item leaves out`'
hasnt t17-route-plan-no-last-two-fields "$ROUTE" 'the last two fields'

# ---------- a snapshot without `tickets` gives today's plan byte for byte (the integrator of ab0a955, the merge base of #349) ----------
BASE=ab0a955
if git -C "$REPO" cat-file -e "$BASE^{commit}" 2>/dev/null; then
  mkdir -p "$T/old"; git -C "$REPO" archive "$BASE" plugins/factory/scripts | tar -x -C "$T/old"
  OLD="$T/old/plugins/factory/scripts/integrator.sh"
  cat >"$FX/today1.json" <<JSON
{"now":"2026-12-01T10:00:00Z","slices":[
 {"id":"1","status":"Ready","ready_since":"2026-12-01T08:00:00Z","contracts":["$FX/c101.md"],"build_started":true,"started":"2026-12-01T07:00:00Z"},
 {"id":"2","status":"Ready","contracts":["$FX/e102.md"],"depends_on":["3"]},
 {"id":"3","status":"Ready","contracts":["$FX/c103.md"]},
 {"id":"4","status":"Running","contracts":["$FX/c901.md"],"started":"2026-12-01T09:00:00Z"},
 {"id":"5","status":"Waiting on you","merge_ready":true,"pr":"55","contracts":["$FX/c952.md"]},
 {"id":"6","status":"Ready","contracts":["$FX/c953.md"],"one_way_door":true},
 {"id":"7","status":"Ready"},
 {"id":"8","status":"Running","contracts":["$FX/missing-contract.md"]},
 {"id":"9","status":"Done","created":"2026-11-30T10:00:00Z","closed":"2026-12-01T09:00:00Z","band":"Light","lead_minutes":90,"rework_rounds":1,"skipped":["security-reviewer"]}]}
JSON
  for s in today1.json b-none.json; do
    ck "no-tickets-plan-as-today-$s" "$(cd "$T" && bash "$OLD" plan "$FX/$s" 2>&1)" "$(plan "$s")"
  done
  ck empty-tickets-plan-as-without "$(plan b-none.json)" "$(plan b-empty.json)"
else
  skip no-tickets-plan-as-today "the merge base $BASE is not in this checkout (an archive)"
fi

# ---------- the script stays stateless and portable ----------
ck script-no-mktemp 0 "$(grep -c 'mktemp' "$IN")"
ck script-reads-no-clock 0 "$(grep -cE '(^|[^a-z_])date( |\))|\$EPOCHSECONDS|now\(\)' "$IN")"

# ---------- Under test 3, place 5: what the scripts print for a direct run carries no slice or beachhead ----------
ck output-bundle-lines-seen yes "$([ "$(printf '%s' "$ALL_BUNDLE" | grep -c .)" -ge 20 ] && echo yes || echo no)"
ck output-no-slice-language 0 "$(printf '%s' "$ALL_BUNDLE" | grep -ciE 'slice|beachhead')"

# ---------- 349-direct-route section 6: plan-check.sh reads the item field names ----------
iplan() { cat >"$T/plan.md" <<'P'
## Plan

- route: direct
- role path: product-owner, architect, developer, qa-engineer, runtime-proof
- test depth: targeted
- triggers: Open one-way door (+3), Visual result (+1)
- points: 4
- band: Normal
- bands: Light 0 to 2, Normal 3 to 6, Heavy 7 or more
- reason: one open door, no research, one item expected
- release: factory 3.2.0
- expected items: 1. the shell and the first page; 2. the content pages
- first item leaves out: the wiki structure of the approved ADR
P
}
pc() { out="$(bash "$PC" "$1" --table "$TBL" 2>&1)"; code=$?; }
iplan; pc "$T/plan.md"
ck plan-items-ok "0|$(nl_ 'plan ok' 'tell the person in the stage summary: the first item leaves out: the wiki structure of the approved ADR')" "$code|$out"
ALL_LEAVE="$(printf '%s\n' "$out" | grep '^tell the person')"
ck plan-items-leave-out-no-slice-language 0 "$(printf '%s\n' "$ALL_LEAVE" | grep -ciE 'slice|beachhead')"
iplan; grep -v '^- expected items: ' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-missing-direct "1|missing: expected items" "$code|$out"
iplan; grep -v '^- first item leaves out: ' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-missing-leave-out-direct "1|missing: first item leaves out" "$code|$out"
iplan; grep -v '^- expected items: ' "$T/plan.md" | sed 's/^- route: direct/- route: map/' >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-missing-map-says-slice-name "1|missing: expected slices" "$code|$out"
iplan; printf '%s\n' '- expected slices: 1. one' >>"$T/plan.md"; pc "$T/plan.md"
ck plan-items-both-names-expected "1|expected items: the plan has both expected slices and expected items; keep one" "$code|$out"
iplan; printf '%s\n' '- first slice leaves out: none' >>"$T/plan.md"; pc "$T/plan.md"
ck plan-items-both-names-leave-out "1|first item leaves out: the plan has both first slice leaves out and first item leaves out; keep one" "$code|$out"
iplan; sed 's/^- first item leaves out: .*/- first item leaves out: none/' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-leave-out-none-says-nothing "0|plan ok" "$code|$out"
# mixed names (one pair each way) are accepted: each field is present when either of its names has a value
iplan; sed 's/^- expected items:/- expected slices:/' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-mixed-names-ok "0|$(nl_ 'plan ok' 'tell the person in the stage summary: the first item leaves out: the wiki structure of the approved ADR')" "$code|$out"
# route is still checked first
iplan; grep -v -e '^- route: ' -e '^- expected items: ' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-route-checked-first "1|missing: route" "$code|$out"
# the field order is unchanged: a missing reason still comes before a missing expected items
iplan; grep -v -e '^- reason: ' -e '^- expected items: ' "$T/plan.md" >"$T/p2.md"; pc "$T/p2.md"
ck plan-items-field-order "1|missing: reason" "$code|$out"
# a crossed plan with item names passes the release path as before (it reads neither field)
ck plan-header-names-item-fields yes "$(sed -n '1,20p' "$PC" | grep -q 'expected items' && sed -n '1,20p' "$PC" | grep -q 'first item leaves out' && echo yes || echo no)"

# ---------- 349-direct-route section 2: the direct run's texts (Under test 3) ----------
ck items-md-exists yes "$([ -s "$ITEMS" ] && echo yes || echo no)"
if [ -s "$ITEMS" ]; then
  ck items-md-no-slice-language 0 "$(grep -ciE 'slice|beachhead' "$ITEMS")"
else
  ck items-md-no-slice-language "a file" "missing"
fi
dsec="$(awk '/^```/ {f=!f} !f && /^## / { if (on) exit; if ($0 == "## The direct route") on=1 } on' "$ROUTE")"
ck route-direct-section-found yes "$([ -n "$dsec" ] && echo yes || echo no)"
ck route-direct-section-no-slice-language 0 "$(printf '%s\n' "$dsec" | grep -ciE 'slice|beachhead')"
s2="$(grep -F 'When the plan'"'"'s route is `direct`: read' "$ROUTER")"
ck router-step2-direct-line-one 1 "$(printf '%s\n' "$s2" | grep -c .)"
ck router-step2-direct-line-no-slice-language 0 "$(printf '%s\n' "$s2" | grep -ciE 'slice|beachhead')"
has router-step2-names-tickets-and-items "$ROUTER" 'the tickets bundled into items'
s4="$(grep '^In the direct route' "$ROUTER")"
ck router-step4-direct-line-one 1 "$(printf '%s\n' "$s4" | grep -c .)"
ck router-step4-direct-line-no-slice-language 0 "$(printf '%s\n' "$s4" | grep -ciE 'slice|beachhead')"
ck router-step4-direct-line-points-at-run-route yes "$(printf '%s\n' "$s4" | grep -qF 'references/run-route.md' && echo yes || echo no)"
# 3.2: the map-route line stands alone (its allow-file entry is byte for byte, test_run_split a2), a blank line, then the direct-route line
mline='In the map route, invoke `/wayfinding:beachhead` to pick and frame the next slice from what is unblocked; its number is `<id>`.'
ck router-step4-map-line 1 "$(grep -cxF -- "$mline" "$ROUTER")"
ck router-step4-two-paragraphs yes "$(awk -v m="$mline" '$0 == m { getline a; getline b; ok = (a == "" && b ~ /^In the direct route /) } END { print ok ? "yes" : "no" }' "$ROUTER")"
hasnt router-step4-old-direct-cut-gone "$ROUTER" 'in the direct route cut the slice'
# place 4: the plan field sentence, outside the template, directly after it
psec="$(awk '/^```/ {f=!f; if (on) print; next} !f && /^## / { if (on) exit; if ($0 == "## The plan") on=1 } on' "$ROUTE")"
after="$(printf '%s\n' "$psec" | awk '/^```/ { n++; next } n == 2 && NF { print; exit }')"
ck route-plan-items-sentence-after-template yes "$(printf '%s\n' "$after" | grep -qF 'first item leaves out' && printf '%s\n' "$after" | grep -qF 'expected items' && echo yes || echo no)"
ck route-plan-items-sentence-no-slice-language 0 "$(printf '%s\n' "$after" | grep -ciE 'slice|beachhead')"
ck route-plan-template-keeps-slice-fields 2 "$(printf '%s\n' "$psec" | grep -cE '^- (expected slices|first slice leaves out): ')"

# ---------- 349-direct-route section 4: run-route.md, key phrases ----------
has route-direct-item-2-item "$ROUTE" 'before the first item that rests on them is built'
has route-direct-tickets-and-items "$ROUTE" '**Tickets and items.**'
ck route-direct-points-at-items yes "$(printf '%s\n' "$dsec" | grep -qF 'references/items.md' && echo yes || echo no)"
has route-direct-board-tickets "$ROUTE" 'Tickets are added as in step 4'
hasnt route-direct-old-slices-item-gone "$ROUTE" '**Slices.** Cut each slice'
who="$(grep '^\*\*Who is asked\.\*\*' "$ROUTE")"
ck route-who-is-asked-wish-against-rule yes "$(printf '%s\n' "$who" | grep -qF 'Kept the rule: <rule>.' && echo yes || echo no)"
ck route-who-is-asked-one-way-door-only yes "$(printf '%s\n' "$who" | grep -qF 'breaks a repository rule' && echo yes || echo no)"
ck route-names-no-run-reference 0 "$(grep -c 'references/run-' "$ROUTE")"

# ---------- 349-direct-route section 5: references/items.md ----------
if [ -s "$ITEMS" ]; then
  ck items-title "# Run skill: tickets and items" "$(sed -n 1p "$ITEMS")"
  ck items-headings-in-order "$(nl_ '## Tickets' '## The path estimate' '## The snapshot' '## The bundle lines' '## A late overlap' '## Closing an item')" \
    "$(awk '/^```/ {f=!f; next} !f && /^## /' "$ITEMS")"
  for k in 'is not substituted' 'the dependencies the person named' '<!-- factory:paths v1 -->' '"build_started"' 'Merged into item #<x>.' 'neither build has started' 'Merged with item #<id>.'; do
    ck "items-key-phrase-once: $k" 1 "$(grep -cF -- "$k" "$ITEMS")"
  done
  ck items-fences-balance 0 "$(( $(grep -c '^```' "$ITEMS") % 2 ))"
  ck items-no-guard-words 0 "$(grep -ciE 'plugins/factory|plugin\.json|CHANGELOG\.md|factory-v|check-bump|release-class|forgotten bump' "$ITEMS")"
  ck items-no-one-at-a-time 0 "$(grep -ci 'one at a time' "$ITEMS")"
else
  ck items-title "a file" "missing"
fi

# ---------- 349-bundling section 6: the agent text and the script header ----------
asec() { awk -v n="$1" '/^```/ {f=!f} !f && /^## / { if (on) exit; if ($0 == "## " n) on=1 } on' "$AG"; }
ck agent-input-names-tickets yes "$(asec Input | grep -qi 'ticket' && asec Input | grep -qi 'build' && echo yes || echo no)"
ap="$(asec Plan)"
bl="$(printf '%s\n' "$ap" | grep -n 'merge-items' | head -1 | cut -d: -f1)"
ml="$(printf '%s\n' "$ap" | grep -n '^- `merge` lines' | head -1 | cut -d: -f1)"
ck agent-plan-bundle-bullet-before-merge yes "$([ -n "$bl" ] && [ -n "$ml" ] && [ "$bl" -lt "$ml" ] && echo yes || echo no)"
ck agent-plan-shared-entry-never-bundles yes "$(printf '%s\n' "$ap" | grep -qi 'shared entry' && echo yes || echo no)"
hdr="$(awk 'NR > 1 && !/^#/ { exit } NR > 1' "$IN")"
for k in '"tickets"' build_started merge-items 'join <' 'item <'; do
  ck "script-header-names: $k" yes "$(printf '%s\n' "$hdr" | grep -qF -- "$k" && echo yes || echo no)"
done
ck script-header-no-guard-words 0 "$(printf '%s\n' "$hdr" | grep -ciE 'plugins/factory|plugin\.json|CHANGELOG\.md|factory-v|check-bump|release-class|forgotten bump')"

# ---------- 349-direct-route section 7: ADR 0028 and the glossary ----------
ck adr-0028-accepted "status: accepted" "$(grep -m1 '^status:' "$ADR")"
ck adr-0028-consequences-after-options yes "$(awk '/^## Considered options/ { o = NR } /^## Consequences/ { c = NR } END { print (o && c > o) ? "yes" : "no" }' "$ADR")"
ck context-late-overlap-after-path-list yes "$(awk '/^\*\*Path list\*\*/ { p = NR } /^\*\*Late overlap\*\*/ { l = NR } END { print (p && l > p) ? "yes" : "no" }' "$REPO/CONTEXT.md")"
has context-shared-entry-does-not-bundle "$REPO/CONTEXT.md" '(a shared entry alone does not bundle them)'

# ---------- 349-direct-route 5.1: copying a merged item's ledger, replayed through ledger.sh and run-timing.sh ----------
# Example B's items: 101 (x, started 09:00) and 103 (y, started 09:05); merge-items 101 103 at 10:00. The copy follows items.md's steps
# with the real ledger.sh; the expected Waits table and the run-timing line are the contract's (section 5.1), never recomputed here.
LG="$PLUGIN/scripts/ledger.sh"; RT="$PLUGIN/scripts/run-timing.sh"
has items-copy-rule-prefix "$ITEMS" 'from item #<y>: '
ck items-copy-rule-inside-bundle-lines yes "$(awk '/^```/ {f=!f} !f && /^## / { s = $0 } /from item #<y>: / && s == "## The bundle lines" { print "yes"; exit }' "$ITEMS")"
ck items-copy-rule-held-yes-or-no yes "$(grep -qF 'never an item number' "$ITEMS" && echo yes || echo no)"
L="$T/l101.md"; cp "$FX/ledger-101.md" "$L"; RUNB="$FX/ledger-run.md"; CL=2026-12-01T12:00Z
lg() { bash "$LG" "$@" >/dev/null 2>>"$T/lg.err"; echo $?; }
# step 1 and 2: y's waits, Held item judged for the merged item (W1 of 103: #110 worked, no; W2: nobody worked, yes)
r1="$(lg add-wait "$L" "$L" --kind person --agent - --start 2026-12-01T09:20Z --end 2026-12-01T09:30Z --held no --what 'from item #103: decision card on #103: retention')"
r2="$(lg add-wait "$L" "$L" --kind limits --agent a120 --start 2026-12-01T09:50Z --end 2026-12-01T10:00Z --held yes --what 'from item #103: architect failed: session limit, resumed at reset')"
ck s51-copy-waits-exit "0 0" "$r1 $r2"
# step 2: x's own W1 (09:30-09:40, while #120 of 103 worked) is set to no by a hand edit, checked with ledger.sh check
cp "$L" "$T/l101.before"; sed 's/^| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | yes |/| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | no |/' "$T/l101.before" > "$L"
ck s51-hand-edit-checked 0 "$(lg check "$T/l101.before" "$L")"
# step 3: y's task, Waits naming the new ids, Notes from item #103
ck s51-copy-task-exit 0 "$(lg add-task "$L" "$L" --task '#120' --stage Architect --role architect --agents a120 --waits 'W2, W3' --peak 52000 --result done --notes 'from item #103')"
# step 4: y's touch
ck s51-copy-touch-exit 0 "$(lg add-touch "$L" "$L" --time 2026-12-01T09:30Z --kind 'decision card' --what 'from item #103: chose 90 days')"
# after the merge: x's own architect task and the approval
lg add-task "$L" "$L" --task '#111' --stage Architect --role architect --agents a111 --waits - --peak 48000 --result done --notes - >/dev/null
lg add-touch "$L" "$L" --time 2026-12-01T11:30Z --kind approval --what 'merge and clean up' >/dev/null
waits_of() { awk '/^### Waits/ {on=1; next} /^### / {on=0} on && /^\| W[0-9]/' "$1"; }
ck s51-waits-table-as-contract "$(nl_ \
  '| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | no | decision card on #101: export format |' \
  '| W2 | person | - | 2026-12-01T09:20Z | 2026-12-01T09:30Z | no | from item #103: decision card on #103: retention |' \
  '| W3 | limits | a120 | 2026-12-01T09:50Z | 2026-12-01T10:00Z | yes | from item #103: architect failed: session limit, resumed at reset |')" "$(waits_of "$L")"
ck s51-copied-task-row yes "$(grep -qF '| #120 | Architect | architect | a120 | W2, W3 | 52000 | done | from item #103 |' "$L" && echo yes || echo no)"
ck s51-ledger-errors-none "" "$(cat "$T/lg.err" 2>/dev/null)"
rtl() { OUT="$(bash "$RT" line --run-body "$RUNB" --close "$CL" --ledger "$1" 2>/dev/null)"; echo "$? $OUT"; }
S51='- run timing: raw 3h00m; adjusted 2h50m; blocked: person 0m, limits 10m, stalled 0m, interrupted 0m'
ck s51-run-timing-line "0 $S51" "$(rtl "$L")"
ck s51-run-timing-same-twice "0 $S51" "$(rtl "$L")"
# y's ledger is no item of the run after the merge: run-timing refuses it
OUT="$(bash "$RT" line --run-body "$RUNB" --close "$CL" --ledger "$L" --ledger "$FX/ledger-103.md" 2>/dev/null)"; ck s51-y-ledger-not-of-the-run-exit-2 2 "$?"
# the wrong forms the line tells apart
sed 's/^| W3 | limits | a120 | 2026-12-01T09:50Z | 2026-12-01T10:00Z | yes |/| W3 | limits | a120 | 2026-12-01T09:50Z | 2026-12-01T10:00Z | 103 |/' "$L" > "$T/w-item.md"
ck s51-wrong-held-item-number "0 - run timing: raw 3h00m; adjusted 3h00m; blocked: person 0m, limits 0m, stalled 0m, interrupted 0m" "$(rtl "$T/w-item.md")"
sed 's/^| W2 | person | - | 2026-12-01T09:20Z | 2026-12-01T09:30Z | no |/| W2 | person | - | 2026-12-01T09:20Z | 2026-12-01T09:30Z | yes |/' "$L" > "$T/w-w2.md"
ck s51-wrong-copied-w2-left-yes "0 - run timing: raw 3h00m; adjusted 2h40m; blocked: person 10m, limits 10m, stalled 0m, interrupted 0m" "$(rtl "$T/w-w2.md")"
sed 's/^| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | no |/| W1 | person | - | 2026-12-01T09:30Z | 2026-12-01T09:40Z | yes |/' "$L" > "$T/w-w1.md"
ck s51-wrong-own-w1-not-rejudged "0 - run timing: raw 3h00m; adjusted 2h40m; blocked: person 10m, limits 10m, stalled 0m, interrupted 0m" "$(rtl "$T/w-w1.md")"

done_
