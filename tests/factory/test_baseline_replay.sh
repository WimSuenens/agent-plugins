#!/bin/bash
# #57 AC-1..AC-8, AC-11, AC-14, AC-15: the written rules of references/baseline.md and references/a3.md replayed step by step on synthetic
# controls (tests/factory/fixtures/baseline/). The expectations in expected.tsv and a3-expected.tsv were committed before the replay
# (see fixtures/baseline/controls.md). The reading of the text is tests/factory/baseline_replay.py; its  # READING:  comments mark each
# place where the text was silent or ambiguous. Known text defects are named skips (QA-57 finding Fn), not red checks.
. "$(dirname "$0")/lib.sh"
TP="$PLUGIN/skills/setup-factory-skill/references/issue-tracker-github.factory.md"
FX="$REPO/tests/factory/fixtures/baseline"
PY="$REPO/tests/factory/baseline_replay.py"
command -v python3 >/dev/null || { echo "skip: python3 missing"; exit 0; }

# --- the Find records filter, cut out of the template verbatim and run on a comment list
fr="$(grep -F -- '- **Find records**' "$TP")"
filt="${fr#*--jq \'}"; filt="${filt%%\'\`. One paginated*}"
filt="${filt//\'\"\$me\"\'/lead-qa}"
ck find-records-filter-extracted 1 "$([ -n "$filt" ] && printf '%s' "$filt" | grep -qF 'factory:hansei v' && echo 1 || echo 0)"
filt_a3="${filt//factory:hansei/factory:a3}"
fa="$(grep -F -- '- **Find A3s**' "$TP")"
ck find-a3s-is-the-same-call-with-a3 1 "$(printf '%s' "$fa" | grep -cF 'the same call as *Find records* with `factory:a3` in place of `factory:hansei`')"

mkjson() {  # mkjson <names, comma separated> -> a JSON array of comments, in the given order
  for n in $(echo "$1" | tr ',' ' '); do
    row="$(grep -E "^$n	" "$FX/comments.tsv")"
    id="$(echo "$row" | cut -f2)"; it="$(echo "$row" | cut -f3)"; ca="$(echo "$row" | cut -f4)"; us="$(echo "$row" | cut -f5)"
    jq -n --arg id "$id" --arg url "https://example.invalid/shop/issues/$it#issuecomment-$id" --arg ca "$ca" --arg us "$us" --rawfile body "$FX/records/$n.md" \
      '{id: ($id|tonumber), html_url: $url, created_at: $ca, user: {login: $us}, body: $body}'
  done | jq -s '.'
}
run_sc() {  # run_sc <scenario> -> $T/out-<scenario>.md
  row="$(grep -E "^$1	" "$FX/scenarios.tsv")"
  rel="$(echo "$row" | cut -f2)"; names="$(echo "$row" | cut -f3)"; mainf="$(echo "$row" | cut -f4)"; cstd="$(echo "$row" | cut -f5)"; [ -n "$cstd" ] && [ "$cstd" != "-" ] || cstd=""
  mkjson "$names" > "$T/c-$1.json"
  jq -c "$filt" "$T/c-$1.json" > "$T/r-$1.jsonl"
  jq -c "$filt_a3" "$T/c-$1.json" > "$T/a-$1.jsonl"
  [ "$mainf" = "-" ] && mp="-" || mp="$FX/$mainf"
  python3 -I "$PY" body "$T/r-$1.jsonl" "$rel" "$mp" "$T/a-$1.jsonl" $cstd > "$T/out-$1.md"
}
for s in W W2 W3 A Ap B Bp C D E1 E2 F1 F2 F3 G I J K L M N S3 S3e S3p S3cal P Q R R2 R3 S T; do run_sc "$s"; done

# --- Find records returns the lead's own markers by first line only (AC-2: C39 and C49 are never returned)
ck ac2-find-records-A "x2 x5 x5d x5e x5f x5c" "$(jq -r '.id' "$T/r-A.jsonl" | while read -r i; do grep -E "	$i	" "$FX/comments.tsv" | cut -f1; done | paste -sd' ' -)"
ck ac2-find-records-skips-other-author 0 "$(jq -c 'select(.id == 9112)' "$T/r-A.jsonl" | grep -c .)"
printf '%s' '[{"id":1,"html_url":"u","created_at":"2026-01-01T00:00:00Z","user":{"login":"lead-qa"},"body":"<!-- factory:hansei v4 -->\r\n## Hansei: #1 crlf\r\n"},{"id":2,"html_url":"u","created_at":"2026-01-01T00:00:00Z","user":{"login":"lead-qa"},"body":"intro line\n<!-- factory:hansei v4 -->\n"},{"id":3,"html_url":"u","created_at":"2026-01-01T00:00:00Z","user":{"login":"lead-qa"},"body":"<!-- factory:hansei v4 --> trailing\n"},{"id":4,"html_url":"u","created_at":"2026-01-01T00:00:00Z","user":{"login":"lead-qa"},"body":"<!-- factory:hansei v12 -->\n"}]' > "$T/edge.json"
ck ac2-find-records-first-line-only "1 4" "$(jq -r '.id' <(jq -c "$filt" "$T/edge.json") | paste -sd' ' -)"
ck ac2-find-a3s-matches-a3 "9003" "$(jq -r '.id' "$T/a-K.jsonl" | paste -sd' ' -)"
ck ac2-find-a3s-ignores-hansei 0 "$(jq -c "$filt_a3" "$T/c-A.json" | grep -c .)"

# --- expectations written before the replay
chk() {  # chk <scenario> <kind> <text>
  case "$2" in
    line) if grep -qxF -- "$3" "$T/out-$1.md"; then echo "ok   replay-$1: $(printf '%s' "$3" | cut -c1-70)"; passed=$((passed + 1)); else echo "FAIL replay-$1: line not found: $3"; fail=1; fi ;;
    absent) if grep -qF -- "$3" "$T/out-$1.md"; then echo "FAIL replay-$1: unexpected text: $3"; fail=1; else echo "ok   replay-$1 absent: $3"; passed=$((passed + 1)); fi ;;
  esac
}
while IFS="$(printf '\t')" read -r sc kind text; do
  [ -n "$sc" ] || continue
  chk "$sc" "$kind" "$text"
done < "$FX/expected.tsv"

# --- S3: text read back is data. Reasons are cut at 120 characters, then neutralised, then put in a code span (baseline.md section 1)
ck s3-no-at-sign-survives 0 "$(cat "$T/out-S3.md" "$T/out-S3e.md" | grep -c '@')"
ck s3-no-lt-survives-past-the-marker 0 "$(cat "$T/out-S3.md" "$T/out-S3e.md" | grep -v '^<!-- factory:baseline v1 -->$' | grep -c '<')"
ck s3-cut-then-neutralise-not-the-other-way 1 "$(grep -c "agent working not captured (1 of 1 items: \`A(at)B(lt)C'Dx\{113\}…\`)" "$T/out-S3.md")"
ck s3-cut-first-keeps-both-at-signs 1 "$(grep -c "andon not captured (1 of 1 items: \`x\{118\}(at)(at)…\`)" "$T/out-S3.md")"
ck s3-the-skipped-record-is-in-no-section 0 "$(grep -E '^- items:' "$T/out-S3.md" | grep -c '#121')"
# --- O3: an empty reference section reads `not captured (no items in section)` on every field (7 lead time + 3 yield + 8 rework + 1 escaped + 16 tokens + 5 touches + 1 doors)
ref="$(awk '/^#### Section — whole-item overrides: runner-line — reference/ {f=1; next} /^####|^## / {f=0} f' "$T/out-N.md")"
ck o3-empty-reference-every-field-reads-no-items-in-section 41 "$(printf '%s\n' "$ref" | grep -o 'not captured (no items in section)' | wc -l | tr -d ' ')"
ck o3-empty-reference-no-zero-no-series-text 0 "$(printf '%s\n' "$ref" | grep -v '^- items: 0 items$' | grep -cE ' 0( |;|$)|no items in series')"
# --- O4: the optional `- records:` line sits right after `not in any section`, only for a series that holds v3 and v4 records
ck o4-records-line-after-not-in-any-section "- not in any section: none
- records: schema v3 and v4 read together" "$(grep -B1 '^- records:' "$T/out-M.md")"
ck o4-one-schema-series-have-none 0 "$(cat "$T/out-C.md" "$T/out-I.md" "$T/out-S3.md" | grep -c '^- records:')"

# --- AC-4: a calibration record never changes a figure or an item list of a release section
blk() { awk -v s="### Series 1.1 " 'index($0, s)==1 {f=1} f && /^## / {exit} f {print}' "$1"; }
ck ac4-series-1.1-identical "$(blk "$T/out-E1.md")" "$(blk "$T/out-E2.md")"
ck ac4-calibration-listed-only-under-calibration 1 "$(awk '/^## Calibration/ {f=1; next} /^## / {f=0} f' "$T/out-E2.md" | grep -c '#108')"
ck ac4-calibration-not-in-items 0 "$(grep -E '^- items:' "$T/out-E2.md" | grep -c '#10[68]')"
ck ac4-c39t-calibration-record-is-calibration 1 "$(grep -c '^- #108 .* — factory `9147301f75c3' "$T/out-E2.md")"

# --- AC-5: S5, S5d, then S5c arrives in a new series (#348: the person's start `new series from 1.2`, A3 fixture ns12; a minor alone
#     starts none, F3): series 1.1 keeps every figure; only its heading and section label move
figs() { grep -E '^(- (lead time|first-pass yield|rework|escaped defects|person|doors)|  - )' "$1" | awk '/^### Series 1.1/ {f=1} {print}' ; }
f1="$(awk '/^### Series 1.1 / {f=1; next} /^### Series 1.2/ {f=0} /^## / {f=0} f && /^(- (lead time|first-pass yield|rework|escaped defects|person|doors)|  )/' "$T/out-F1.md")"
f2="$(awk '/^### Series 1.1 / {f=1; next} /^### Series 1.2/ {f=0} /^## / {f=0} f && /^(- (lead time|first-pass yield|rework|escaped defects|person|doors)|  )/' "$T/out-F2.md")"
ck ac5-old-series-figures-unchanged "$f1" "$f2"
ck ac5-f1-has-figures 1 "$([ -n "$f1" ] && echo 1 || echo 0)"
chk F1 line '### Series 1.1 — current'
chk F1 line '- releases: factory 1.1.0, 1.1.1'
chk F1 line '- items: 2 items: #101 https://example.invalid/shop/issues/101#issuecomment-9101; #104 https://example.invalid/shop/issues/104#issuecomment-9104'
chk F2 line '### Series 1.1 — replaced 2026-11-05 by 1.2'
chk F2 line '#### Section — whole-item overrides: none — history (series replaced)'
chk F2 line '- items: 2 items: #101 https://example.invalid/shop/issues/101#issuecomment-9101; #104 https://example.invalid/shop/issues/104#issuecomment-9104'
# #348 (ADR 0030): without the person's start, S5c (1.2.0) joins series 1.1 and the 1.1 records' figures are read with it
chk F3 line '### Series 1.1 — current'
chk F3 line '- releases: factory 1.1.0, 1.1.1, 1.2.0'
chk F3 line '- items by release: factory 1.1.0: #101; factory 1.1.1: #104; factory 1.2.0: #103'
chk F3 absent '### Series 1.2'
ck ac5-patch-starts-no-series 0 "$(grep -c '^### Series 1.1.1' "$T/out-F1.md")"
ck ac5-one-series-heading-per-mn 1 "$(grep -c '^### Series 1.1 ' "$T/out-A.md")"
ck ac2-no-item-in-two-series 0 "$(grep -E '^- items:' "$T/out-A.md" | grep -o '#10[0-9]' | sort | uniq -d | wc -l | tr -d ' ')"

# --- AC-7: running the update twice gives the same text (a pure function of the records)
python3 -I "$PY" body "$T/r-A.jsonl" 1.2.0 - "$T/a-A.jsonl" > "$T/again-A.md"
ck ac7-recompute-is-identical "$(cat "$T/out-A.md")" "$(cat "$T/again-A.md")"
# the same records in another order give the same text
revlines < "$T/r-A.jsonl" > "$T/r-A-rev.jsonl"
python3 -I "$PY" body "$T/r-A-rev.jsonl" 1.2.0 - "$T/a-A.jsonl" > "$T/rev-A.md"
ck ac7-record-order-does-not-matter "$(cat "$T/out-A.md")" "$(cat "$T/rev-A.md")"

# --- AC-7: the run-start repair check (baseline.md section 8.2): a record whose item number appears in no list of the body
#     means the previous run stopped before its update. Body written for X5 only; X5b has closed since.
listed="$(grep -oE '#[0-9]+' "$T/out-C.md" | sort -u)"
unlisted=0; for i in $(jq -r '.body' "$T/r-D.jsonl" | sed -nE 's/^## Hansei: (#[0-9]+) .*/\1/p'); do printf '%s\n' "$listed" | grep -qx -- "$i" || unlisted=$((unlisted + 1)); done
ck ac7-repair-finds-the-record-the-body-does-not-list 1 "$unlisted"
python3 -I "$PY" body "$T/r-D.jsonl" 1.1.0 - "$T/a-D.jsonl" > "$T/repaired-D.md"
listed="$(grep -oE '#[0-9]+' "$T/repaired-D.md" | sort -u)"
unlisted=0; for i in $(jq -r '.body' "$T/r-D.jsonl" | sed -nE 's/^## Hansei: (#[0-9]+) .*/\1/p'); do printf '%s\n' "$listed" | grep -qx -- "$i" || unlisted=$((unlisted + 1)); done
ck ac7-after-the-update-nothing-unlisted 0 "$unlisted"

# --- AC-8: nothing in the body without a source record; no raw record text, no 5 Whys
ck ac8-no-updated-at-line 0 "$(grep -ciE 'updated at|last updated' "$T/out-A.md")"
ck ac8-no-record-text 0 "$(grep -c 'Synthetic' "$T/out-C.md")"
ck ac8-no-hex-outside-series-lines 0 "$(grep -E '[0-9a-f]{64}' "$T/out-C.md" | grep -cvE '^- (standard|tooling):')"
ck ac8-every-item-named-has-a-record 1 "$(for i in $(grep -E '^- items:' "$T/out-D.md" | grep -o '#[0-9]*' | tr -d '#'); do grep -c "^## Hansei: #$i " "$FX"/records/*.md | grep -vc ':0$' | grep -q . && echo ok; done | sort -u | wc -l | tr -d ' ')"

# --- AC-2/AC-3: honesty rule in every reading: a not-captured field never shows 0, blank, or a bare median without its k of n
R1OK=' ([0-9][0-9a-z.]* \([0-9]+ of [0-9]+ items(, [0-9]+ not captured)?(, [0-9]+ n/a)?\)|not captured \(.*\)|n/a \(did not run in any of [0-9]+ items\))$'
for s in A B C D G I; do
  ck "ac3-every-quantity-has-k-of-n-$s" 0 "$(grep -E '^(- lead time|- rework|- person|  - [a-z-]+: spend)' "$T/out-$s.md" | sed -E 's/^(- [^:]*: |  - [a-z-]+: )//' | sed -E 's/; (spend|peak context|total|agent working|waiting|stalled|interrupted|andon|product|architect|developer|qa|security|devops|docs|overturned|decision|demos|approvals|overturns|other)/\
\1/g' | grep -vE "$R1OK" | grep -c .)"
done
ck ac3-g-no-zero-for-missing 0 "$(grep -E '^- lead time' "$T/out-G.md" | grep -cE '(agent working|waiting for the person|andon) 0m')"
ck ac3-b-empty-series-never-zero 0 "$(awk '/^### Series 1.2/ {f=1} /^## History/ {f=0} f' "$T/out-B.md" | grep -E '^- (lead time|rework|person)' | grep -cE ' 0( |;|$)')"

# --- AC-11, AC-14, AC-15 on ledgers
A3="$FX/a3"
exp() { grep -E "^$1	$2	" "$FX/a3-expected.tsv" | cut -f3; }
for c in R1 R2 R3 R4 R5 R6; do
  out="$(python3 -I "$PY" a3problem "$A3/$c.json")"
  ck "ac11-$c-problem" "$(exp $c problem)" "$(printf '%s' "$out" | jq -r .problem)"
  want="$(exp $c other)"; [ -n "$want" ] && ck "ac11-$c-other" "$want" "$(printf '%s' "$out" | jq -r .other)"
  want="$(exp $c count)"; [ -n "$want" ] && ck "ac11-$c-count" "$want" "$(printf '%s' "$out" | jq -r .count)"
done
out="$(python3 -I "$PY" a3classify "$A3/P.json")"
for k in before during after neither; do ck "ac14-P-$k" "$(exp P $k)" "$(printf '%s' "$out" | jq -r ".$k | map(\"#\" + (.|tostring)) | join(\",\")")"; done
# AC-14, the fixed order of a3.md section 6 (P2: during-item of another series, after-item of another series, calibration first)
out="$(python3 -I "$PY" a3classify "$A3/P2.json")"
for k in before during after neither; do ck "ac14-P2-$k" "$(exp P2 $k)" "$(printf '%s' "$out" | jq -r ".$k | map(\"#\" + (.|tostring)) | join(\",\")")"; done
for c in Q1 Q3 Q3b Q4 Q5 Q6a Q6b Q6c Q6d Q6e; do
  ck "ac15-$c-change" "$(exp $c change)" "$(python3 -I "$PY" a3change "$A3/$c.json" | jq -r .change)"
done
ck ac15-Q1-after "$(exp Q1 after)" "$(python3 -I "$PY" a3change "$A3/Q1.json" | jq -r .after)"
# AC-15 "the release moved": the requirement's own example. a3.md section 6 rule 3 keeps a series 1.3 after-item an after-item,
# so section 7 item 2 sees it (feedback round 1, F1).
ck ac15-Q2-release-moved "$(exp Q2 change)" "$(python3 -I "$PY" a3change "$A3/Q2.json" | jq -r .change)"
ck ac15-Q2-after-item-is-the-1.3-one "8" "$(python3 -I "$PY" a3classify "$A3/Q2.json" | jq -r '.after | join(",")')"
# #348 (pin row 10): P, P2 and Q2 state releases; 1.3 is a series only by the person's start. Without it (the n contrasts), 1.3.0 joins
# series 1.2: the Q2 change is measured, and a 1.3 record without X becomes a before-item (P #8, P2 #13)
for c in P P2 Q2; do jq '.experiment.starts = ["1.2"]' "$A3/$c.json" > "$T/${c}n.json"; done
ck ac15-Q2n-no-start-change-measured "$(exp Q2n change)" "$(python3 -I "$PY" a3change "$T/Q2n.json" | jq -r .change)"
for c in Pn P2n; do
  out="$(python3 -I "$PY" a3classify "$T/$c.json")"
  for k in before during after neither; do ck "ac14-$c-$k" "$(exp $c $k)" "$(printf '%s' "$out" | jq -r ".$k | map(\"#\" + (.|tostring)) | join(\",\")")"; done
done

# ---------- #60 AC-8: hansei v5 beside v3 and v4 (the gemba line is counted for presence, never read) ----------
# fixtures x5 (v3, #101), x5v4 (v4, #130), x5v5 (v5, #131), x5v5alt and x5v5alt2 (the same record with another gemba line), x5v5dup (two gemba lines, #132), x5v5none (none, #133)
ck v5-p-three-schemas-records-line "- records: schema v3, v4 and v5 read together" "$(grep '^- records:' "$T/out-P.md")"
ck v5-p-three-items-in-the-series 1 "$(grep -c '^- items: 3 items: #101 .*; #130 .*; #131 ' "$T/out-P.md")"
ck v5-q-v4-and-v5-records-line "- records: schema v4 and v5 read together" "$(grep '^- records:' "$T/out-Q.md")"
ck v5-r-one-schema-no-records-line 0 "$(grep -c '^- records:' "$T/out-R.md")"
ck v5-m-v3-and-v4-line-unchanged "- records: schema v3 and v4 read together" "$(grep '^- records:' "$T/out-M.md")"
# v3 with v5 and no v4 cannot arise from release series (baseline.md, section 7: said in one sentence; QA-60 F5 closed). The replay still writes a line for the set.
ck v5-t-v3-and-v5-set-is-written-by-the-replay-in-ascending-order "- records: schema v3 and v5 read together" "$(grep '^- records:' "$T/out-T.md")"
# a v5 record's measures enter its series exactly as the same v4 record's would (same measures, x5v4 and x5v5)
fig() { grep -E '^(- (lead time|first-pass yield|rework|escaped defects|person|doors)|  - )' "$1"; }
mkjson x5v4 > "$T/c-v4only.json"; jq -c "$filt" "$T/c-v4only.json" > "$T/r-v4only.jsonl"; python3 -I "$PY" body "$T/r-v4only.jsonl" 1.1.0 - /dev/null > "$T/out-v4only.md"
ck v5-r-figures-equal-the-v4-record-figures "$(fig "$T/out-v4only.md")" "$(fig "$T/out-R.md")"
# the content of a gemba line changes nothing: the same record with another line gives the same text, but for the record's own comment URL (same id here)
ck v5-r2-other-gemba-content-same-baseline "$(cat "$T/out-R.md")" "$(cat "$T/out-R2.md")"
ck v5-r3-no-role-stage-line-same-baseline "$(cat "$T/out-R.md")" "$(cat "$T/out-R3.md")"
ck v5-no-gemba-content-in-any-baseline-output 0 "$(cat "$T"/out-*.md | grep -ci 'found nothing\|no role stage ran\|transcript and commits unreadable\|brief not found\|read transcript')"
ck v5-gemba-appears-in-an-output-only-as-a-skip-reason 0 "$(cat "$T"/out-*.md | grep -i 'gemba' | grep -vc '^- skipped: #13[23] .* (gemba line \(missing\|repeated\))$')"
# presence check: none and two-or-more are skipped whole and named; a v3 or v4 record is never asked for the line
ck v5-s-missing-line-named "- skipped: #133 https://example.invalid/shop/issues/133#issuecomment-9133 (gemba line missing)" "$(grep 'gemba line missing' "$T/out-S.md")"
ck v5-s-repeated-line-named "- skipped: #132 https://example.invalid/shop/issues/132#issuecomment-9132 (gemba line repeated)" "$(grep 'gemba line repeated' "$T/out-S.md")"
ck v5-s-skipped-records-in-no-section 0 "$(grep -E '^- items:' "$T/out-S.md" | grep -c '#13[23]')"
ck v5-s-the-good-record-is-read 1 "$(grep -E '^- items:' "$T/out-S.md" | grep -c '#131')"
ck v5-v3-and-v4-records-create-no-gemba-entry 0 "$(cat "$T/out-M.md" "$T/out-P.md" | grep -ci 'gemba')"
ck v5-v7-record-still-skipped-by-version 1 "$(printf '%s' '[{"id":9,"html_url":"u","created_at":"2026-01-01T00:00:00Z","user":{"login":"lead-qa"},"body":"<!-- factory:hansei v7 -->\n## Hansei: #9 later\n"}]' > "$T/v7.json"; jq -c "$filt" "$T/v7.json" > "$T/v7.jsonl"; python3 -I "$PY" body "$T/v7.jsonl" 1.1.0 - /dev/null | grep -c 'skipped: #9 u (schema v7)')"   # #309: v6 is readable now
# the baseline text: version list, item 7, no field reads the line
has v5-text-item-2-reads-v3-v4-v5 "$PLUGIN/references/baseline.md" '`v3`, `v4`, `v5` and `v6` are readable. Any other version is **skipped and named**'
has v5-text-item-7-presence-only "$PLUGIN/references/baseline.md" 'The check counts those lines and never reads their content: no baseline or A3 field reads, parses or counts what a gemba line says, and no script reads it.'
has v5-text-item-7-v3-v4-no-entry "$PLUGIN/references/baseline.md" 'A v3 or v4 record has no such line and is read without one; no `not captured` entry is created for it.'
has v5-text-gemba-line-missing "$PLUGIN/references/baseline.md" '`skipped: #<id> <url> (gemba line missing)`'
has v5-text-gemba-line-repeated "$PLUGIN/references/baseline.md" 'two or more is `skipped: #<id> <url> (gemba line repeated)`'
# 2.3.0 (#94): a3.md now names the A3's `gemba (targeted)` line; the rule that survives is that nothing reads a walk's content (baseline.md item 7 extends to it)
has v5-a3-md-gemba-targeted-line-is-presence-checked "$PLUGIN/references/baseline.md" 'The A3'"'"'s `gemba (targeted)` line'
ck v5-a3-md-no-gemba-line-content-read 0 "$(grep -i 'gemba' "$PLUGIN/references/a3.md" | grep -ci 'parse\|sum of\|mean of\|average')"
# 2.3.0: scripts/a3-check.sh tests the prefix of the `gemba (targeted)` line and is the one script that may name it; no hook and no other script does
ck v5-no-script-or-hook-mentions-gemba 0 "$(grep -rIli 'gemba' "$PLUGIN/scripts" "$PLUGIN/hooks" 2>/dev/null | grep -v '/scripts/a3-check\.sh$' | wc -l | tr -d ' ')"
ck v5-no-hoshin-view-anywhere-in-the-plugin 0 "$(grep -rIli 'hoshin' "$PLUGIN" | wc -l | tr -d ' ')"
ck v5-no-found-nothing-count-in-baseline-or-a3 0 "$(cat "$PLUGIN/references/baseline.md" "$PLUGIN/references/a3.md" | grep -ci 'found nothing\|gemba line over\|differences against')"
done_
