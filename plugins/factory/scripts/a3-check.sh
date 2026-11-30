#!/bin/bash
# a3-check.sh: the check before Post A3 and before an Edit A3 that rewrites a v2, v3 or v4 A3 (references/a3.md section 9).
# Usage: bash a3-check.sh <file | ->
# Reads the A3 body, decides the version by the marker on the first line, applies that version's checks.
# Exit 0 prints "ok v1", "ok v2", "ok v3" or "ok v4"; exit 1 prints "refused: <key> (<reason>)" per finding, in template order;
# exit 2 prints a usage line on stderr; exit 3 prints "skipped: ..." (no marker, or a version not 1, 2, 3 or 4).
# v4 is v3 plus four lines (run timing, discipline, run compared, guardrails) after calibration experiments and before still uncertain.
# The order is checked in two tracks: the v1 to v3 keys among themselves (a v4 key never moves their position), and the four v4 keys from the
# position after calibration experiments up to the first line of the first key present after them.
# It also checks the optional v4 interim releases line (after guardrails), and, when the countermeasure is a plugin change, the
# releases of the counted items (references/a3.md sections 2.3 and 12).
# Changes no file, reads nothing but its argument, makes no network call.

if [ $# -ne 1 ]; then
  echo "usage: a3-check.sh <file | ->" >&2
  exit 2
fi
if [ "$1" != "-" ] && { [ ! -f "$1" ] || [ ! -r "$1" ]; }; then
  echo "usage: a3-check.sh <file | ->  (cannot read: $1)" >&2
  exit 2
fi

if [ "$1" = "-" ]; then
  awk_in=/dev/stdin
else
  case "$1" in /*) awk_in="$1" ;; *) awk_in="./$1" ;; esac # ./ keeps awk from reading name=value as an assignment
fi

awk -v EM='—' '
function trim(s) { sub(/^[ \t]+/, "", s); sub(/[ \t]+$/, "", s); return s }
function typeidx(t,   i) { for (i = 1; i <= 8; i++) if (T[i] == t) return i; return 0 }
function paretook(v,   body, parts, np, i, ty, ct, idx, pc, pi, seen) {
  if (v !~ /; untagged (none|[1-9][0-9]*)$/) return 0
  body = v; sub(/; untagged (none|[1-9][0-9]*)$/, "", body)
  if (body == "") return 0
  np = split(body, parts, ", ")
  pc = 0; pi = 0
  for (i = 1; i <= np; i++) {
    if (parts[i] !~ /^[a-z-]+ [1-9][0-9]*$/) return 0
    split(parts[i], kv, " ")
    ty = kv[1]; ct = kv[2] + 0
    idx = typeidx(ty)
    if (idx == 0 || (ty in seen)) return 0
    seen[ty] = 1
    if (i > 1 && (ct > pc || (ct == pc && idx < pi))) return 0
    pc = ct; pi = idx
  }
  return 1
}
function noneshape(v) { return (v ~ /^none \(.*[^ ].*\)$/) }
function nonereason(v,   r) { r = v; sub(/^none \(/, "", r); sub(/\)$/, "", r); return r }
function notcaptured(v,   r) {
  if (v !~ /^not captured \([^()]+\)$/) return 0
  r = v; sub(/^not captured \(/, "", r); sub(/\)$/, "", r)
  return (length(r) >= 1 && length(r) <= 80)
}
function emit(key, why) { out[++nf] = "refused: " key " (" why ")" }
# slotlen: the length of a <dur> (or, when allownc, a `not captured (<1 to 80 chars, no parentheses>)`) at the start of s; 0 when there is none
function slotlen(s, allownc) {
  if (allownc && match(s, /^not captured \([^()]*\)/)) return (RLENGTH >= 16 && RLENGTH <= 95) ? RLENGTH : 0
  if (match(s, /^[1-9][0-9]*h[0-5][0-9]m/)) return RLENGTH
  if (match(s, /^[1-5][0-9]m/)) return RLENGTH
  if (match(s, /^[0-9]m/)) return RLENGTH
  return 0
}
function durmin(d,   h) { if (d ~ /h/) { h = d; sub(/h.*/, "", h); d = substr(d, index(d, "h") + 1) } else h = 0; sub(/m$/, "", d); return h * 60 + d }
# runtiming: "" when the measured or whole-line form holds and its figures agree, else the refusal reason
function runtiming(v,   pre, i, n, sl, vals, isnc, anync, sum) {
  if (v ~ /^not captured/) return notcaptured(v) ? "" : "not in its grammar"
  split("raw |; adjusted |; blocked: person |, limits |, stalled |, interrupted ", pre, "|")
  for (i = 1; i <= 6; i++) {
    if (index(v, pre[i]) != 1) return "not in its grammar"
    v = substr(v, length(pre[i]) + 1)
    n = slotlen(v, i > 1); if (n == 0) return "not in its grammar"
    sl = substr(v, 1, n); v = substr(v, n + 1)
    vals[i] = sl; isnc[i] = (sl ~ /^not captured/)
  }
  if (v != "") return "not in its grammar"
  anync = (isnc[3] || isnc[4] || isnc[5] || isnc[6])
  if (anync && !isnc[2]) return "adjusted measured while a blocked kind is not captured"
  if (!anync && isnc[2]) return "adjusted not captured while every blocked kind is measured"
  if (anync) return ""
  sum = durmin(vals[3]) + durmin(vals[4]) + durmin(vals[5]) + durmin(vals[6])
  if (sum > durmin(vals[1])) return "blocked minutes exceed raw"
  if (durmin(vals[2]) != durmin(vals[1]) - sum) return "adjusted is not raw less the blocked minutes"
  return ""
}
# semver helpers: SV is the pattern of a semver, compared as numbers (major, minor, patch)
function semcmp(a, b,   x, y, i) {
  split(a, x, "."); split(b, y, ".")
  for (i = 1; i <= 3; i++) { if (x[i] + 0 < y[i] + 0) return -1; if (x[i] + 0 > y[i] + 0) return 1 }
  return 0
}
# below S: another major than the series S (M.N), or the same major and a lower minor
function outside(r, s,   x, y) { split(r, x, "."); split(s, y, "."); return (x[1] + 0 != y[1] + 0 || x[2] + 0 < y[2] + 0) }
function pcemit(key, why) { if (!((key, why) in pcseen)) { pcseen[key, why] = 1; pc[key] = pc[key] "\n" why } }
# itemlist: 1 when l is none or #<n>[ (<semver>)] entries joined by ", "; fills the global arrays IR (releases, "" when none) and ni
function itemlist(l, pfx,   parts, np, i, e) {
  ni[pfx] = 0
  if (l == "none") return 1
  np = split(l, parts, ", ")
  for (i = 1; i <= np; i++) {
    e = parts[i]
    if (e ~ ("^#[0-9]+$")) { ni[pfx]++; IR[pfx, ni[pfx]] = ""; continue }
    if (e !~ ("^#[0-9]+ \\(" SV "\\)$")) return 0
    sub(/^#[0-9]+ \(/, "", e); sub(/\)$/, "", e)
    ni[pfx]++; IR[pfx, ni[pfx]] = e
  }
  return 1
}
# plugincheck: the checks of references/a3.md section 12 for a plugin-change countermeasure; fills pc[<key>]
function plugincheck(   cm, sr, S, C, ic, rest, b, d, a, i, r, outa, kn, knv) {
  cm = val["countermeasure"]
  if (cm !~ ("^plugin change in factory " SV " \\(proposed in A3 https://[^ ()]+\\)$")) { pcemit("countermeasure", "not in its grammar"); return }
  C = cm; sub(/^plugin change in factory /, "", C); sub(/ .*$/, "", C)
  if (cnt["series and release"] == 0 || val["series and release"] == "") return   # already refused as missing or blank
  sr = val["series and release"]
  if (sr !~ ("^[0-9]+\\.[0-9]+; factory " SV "(;|$)")) { pcemit("series and release", "not in its grammar"); P2FAIL = 1; return }
  S = sr; sub(/;.*$/, "", S)
  if (cnt["measure targeted"] > 0 && val["measure targeted"] ~ /^none/) pcemit("measure targeted", "plugin-change experiment without a measure")
  if (cnt["before"] > 0 && val["before"] != "") {
    if (val["before"] !~ ("^[^ ()]+ \\(([1-9][0-9]*) of ([1-9][0-9]*); items #[0-9]+(, #[0-9]+)*; factory " SV "(, " SV ")*\\)$")) pcemit("before", "plugin-change experiment without a before reading")
    else {   # P11: k measured above n counted, as numbers
      kn = val["before"]; sub(/^[^(]*\(/, "", kn); sub(/;.*$/, "", kn); split(kn, knv, " of ")
      if (knv[1] + 0 > knv[2] + 0) pcemit("before", "more items measured than counted")
    }
  }
  if (cnt["items counted"] == 0 || val["items counted"] == "") return
  ic = val["items counted"]
  if (index(ic, "before ") != 1) { pcemit("items counted", "not in its grammar"); return }
  rest = substr(ic, 8); i = index(rest, "; during ")
  if (i == 0) { pcemit("items counted", "not in its grammar"); return }
  b = substr(rest, 1, i - 1); rest = substr(rest, i + 9); i = index(rest, "; after ")
  if (i == 0) { pcemit("items counted", "not in its grammar"); return }
  d = substr(rest, 1, i - 1); a = substr(rest, i + 8)
  if (!itemlist(b, "b") || !itemlist(d, "d") || !itemlist(a, "a")) { pcemit("items counted", "not in its grammar"); return }
  if (ni["b"] == 0) pcemit("items counted", "plugin-change experiment without a before-item")
  outa = 0
  for (i = 1; i <= ni["a"]; i++) if (IR["a", i] != "" && outside(IR["a", i], S)) outa = 1
  if (outa && cnt["change"] > 0 && index(val["change"], "not comparable (release moved from ") != 1) pcemit("change", "after-item outside the A3\047s series")
  for (i = 1; i <= ni["b"]; i++) if (IR["b", i] == "") pcemit("items counted", "item without its release")
  for (i = 1; i <= ni["a"]; i++) if (IR["a", i] == "") pcemit("items counted", "item without its release")
  for (i = 1; i <= ni["b"]; i++) if (IR["b", i] != "" && outside(IR["b", i], S)) pcemit("items counted", "before-item outside the A3\047s series")
  for (i = 1; i <= ni["b"]; i++) if (IR["b", i] != "" && semcmp(IR["b", i], C) >= 0) pcemit("items counted", "before-item not on a release before the carrying release")
  for (i = 1; i <= ni["a"]; i++) if (IR["a", i] != "" && semcmp(IR["a", i], C) < 0) pcemit("items counted", "after-item not on the carrying release or later")
}
function emitpc(key,   n, ws, j) { if (!(key in pc)) return; n = split(substr(pc[key], 2), ws, "\n"); for (j = 1; j <= n; j++) emit(key, ws[j]) }
# interim: "" when the interim releases value (references/a3.md section 2.3) holds, else the refusal reason
function interim(v, S,   tail, p, k, ent, np, parts, i, nums, j, r, ser) {
  if (v ~ /^not captured/) return (v ~ /^not captured \([^()]+\)$/) ? "" : "not in its grammar"
  if (!match(v, " " EM " runs with one: [0-9]+ of [0-9]+ in series [0-9]+\\.[0-9]+$")) return "not in its grammar"
  tail = substr(v, RSTART + length(" " EM " runs with one: ")); ent = substr(v, 1, RSTART - 1)
  p = index(ent, ": ")
  if (p == 0) return "not in its grammar"
  k = substr(ent, 1, p - 1); ent = substr(ent, p + 2)
  if (k !~ /^[1-9][0-9]*$/ || ent == "") return "not in its grammar"
  np = split(ent, parts, "; ")
  for (i = 1; i <= np; i++) if (parts[i] !~ /^[0-9A-Za-z][0-9A-Za-z.+-]* #[0-9]+( #[0-9]+)* \([^;()|]+\)$/) return "not in its grammar"
  split(tail, nums, " ")   # <j> of <r> in series <M.N>
  j = nums[1] + 0; r = nums[3] + 0; ser = nums[6]
  if (k + 0 != np) return "count does not match the entries"
  if (j > r || j == 0) return "more runs with one than runs"
  if (S == "") return P2FAIL ? "" : "no series on the series and release line"   # after a P2 refusal: one fault, one line
  if (ser != S) return "series differs from the series and release line"
  return ""
}

BEGIN {
  SV = "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)"
  nk = split("run|series and release|problem|evidence|waste|gemba (targeted)|5 whys|CHAIN|process item to change|countermeasure|measure targeted|before|after|change|target|items counted|events|issues filed during the run|not detectable from records|calibration experiments|run timing|discipline|run compared|guardrails|interim releases|still uncertain|other problems seen|other overrides|standard changes proposed|baseline|answer", K, "|")
  split("transport inventory motion waiting overproduction over-processing defects skills", T, " ")
  skip = ""; nf = 0; firstnum = 0; nwl = 0; whysl = 0; cite = 0; nev = 0; evbad = 0; evfa = 0; nexp = 0
}
{ sub(/\r$/, "") }
NR == 1 {
  if ($0 !~ /^<!-- factory:a3 v[0-9]+ -->$/) { skip = "skipped: no A3 marker on the first line"; exit_code = 3; next }
  ver = $0; sub(/^<!-- factory:a3 v/, "", ver); sub(/ -->$/, "", ver)
  if (ver != "1" && ver != "2" && ver != "3" && ver != "4") { skip = "skipped: A3 marker v" ver " (version not known)"; exit_code = 3; next }
  next
}
skip != "" { next }
{
  if (index($0, "  process item to change:") == 1) {
    cnt["CHAIN"]++
    if (cnt["CHAIN"] == 1) first["CHAIN"] = NR
  }
  if (index($0, "  experiment: ") == 1) { nexp++; expl[nexp] = $0 }
  if (index($0, "  event: ") == 1) {
    nev++
    cp = index($0, " " EM " cause:")
    ct = (cp > 0) ? trim(substr($0, cp + length(" " EM " cause:"))) : ""
    if (ct == "" || ct == "?") evbad++
    else if (ct ~ /^false alarm/ && ct !~ /^false alarm \([^()]*[^ ()][^()]*\)$/) evfa++
  }
  if ($0 ~ /^  [0-9]+\. /) {
    if (firstnum == 0) firstnum = NR
    if (index($0, "evidence: gemba ") > 0) cite = 1
  }
  if (index($0, "  gemba: no walk (") == 1 && nwl == 0) nwl = NR
  for (i = 1; i <= nk; i++) {
    if (K[i] == "CHAIN") continue
    p = "- " K[i] ":"
    if (index($0, p) == 1) {
      cnt[K[i]]++
      if (cnt[K[i]] == 1) { first[K[i]] = NR; val[K[i]] = trim(substr($0, length(p) + 1)) }
      if (K[i] == "5 whys" && cnt[K[i]] == 1) whysl = NR
      break
    }
  }
}
END {
  if (NR == 0 && skip == "") skip = "skipped: no A3 marker on the first line"
  if (skip != "") { print skip; exit 3 }
  v2 = (ver == "2" || ver == "3" || ver == "4"); v3 = (ver == "3" || ver == "4"); v4 = (ver == "4")
  multi = (cnt["5 whys"] > 0 && val["5 whys"] == "")
  prev = 0
  # the upper bound of the v4 track: the first line of the first key present after the four
  ub = 0; after = 0
  for (i = 1; i <= nk; i++) { if (K[i] == "guardrails") { after = 1; continue } if (after && K[i] != "interim releases" && cnt[K[i]] > 0) { ub = first[K[i]]; break } }
  if (val["countermeasure"] ~ /^plugin change/) plugincheck()
  SER = ""; if (val["series and release"] ~ /^[0-9]+\.[0-9]+;/) { SER = val["series and release"]; sub(/;.*$/, "", SER) }
  D = "([0-9]m|[1-5][0-9]m|[1-9][0-9]*h[0-5][0-9]m)"; KN = "[0-9]+ of [0-9]+ runs"
  DIFF = "(0m|[+-]([1-9]m|[1-5][0-9]m|[1-9][0-9]*h[0-5][0-9]m))"
  RCM = "^raw " D " \\(" KN "\\), this run " D ", difference " DIFF "; adjusted " D " \\(" KN "\\), this run " D ", difference " DIFF "$"
  for (i = 1; i <= nk; i++) {
    if (i > 1) emitpc(K[i - 1])   # the plugin-change refusals of the key before, after its own
    k = K[i]
    if (k == "interim releases") {   # optional, v4 only, in the v4 track after guardrails
      if (!v4) { for (j = 0; j < cnt[k]; j++) emit(k, "not part of v" ver); continue }
      if (cnt[k] == 0) continue
      if (cnt[k] > 1) emit(k, "repeated")
      if (val[k] == "") emit(k, "blank")
      if ((cnt["guardrails"] > 0 && first[k] < first["guardrails"]) || (prev4 > 0 && first[k] < prev4) || (ub > 0 && first[k] > ub)) emit(k, "out of order")
      if (val[k] != "") { r = interim(val[k], SER); if (r != "") emit(k, r) }
      continue
    }
    isnew =(k == "waste" || k == "gemba (targeted)" || k == "target")
    kname = (k == "CHAIN") ? "process item to change (chain)" : k
    if (isnew && !v2) {
      for (j = 0; j < cnt[k]; j++) emit(kname, "not part of v1")
      continue
    }
    isv3 = (k == "events" || k == "issues filed during the run" || k == "not detectable from records" || k == "calibration experiments")
    if (isv3 && !v3) {
      for (j = 0; j < cnt[k]; j++) emit(kname, "not part of v" ver)
      continue
    }
    isv4 = (k == "run timing" || k == "discipline" || k == "run compared" || k == "guardrails")
    if (isv4 && !v4) {
      for (j = 0; j < cnt[k]; j++) emit(kname, "not part of v" ver)
      continue
    }
    if (isv4) {
      if (k == "run timing") prev4 = prev
      if (cnt[k] == 0) { emit(kname, "missing"); continue }
      if (cnt[k] > 1) emit(kname, "repeated")
      if (val[k] == "") emit(kname, "blank")
      if ((prev4 > 0 && first[k] < prev4) || (ub > 0 && first[k] > ub)) emit(kname, "out of order")
      prev4 = first[k]
      if (val[k] == "") continue
      v = val[k]
      if (k == "run timing") { r = runtiming(v); if (r != "") emit(kname, r) }
      else if (k == "discipline") { if (v != "off" && v != "on") emit(kname, "not off or on") }
      else if (k == "run compared") {
        if (v ~ /^none \(.*\)$/) {
          r = nonereason(v)
          if (r != "run timing not captured" && r !~ /^no run with discipline off in series [0-9]+\.[0-9]+$/) emit(kname, "reason not in the table")
        } else if (v !~ /^not comparable \(release moved from [0-9]+\.[0-9]+ to [0-9]+\.[0-9]+\)(: .+)?$/ && v !~ RCM) emit(kname, "not in its grammar")
      } else if (k == "guardrails") {
        g1 = "(([0-9]+ of [0-9]+ items passed first time(, [1-9][0-9]* not captured)?)|(not captured \\([0-9]+ of [0-9]+ items\\)))"
        g2 = "(([0-9]+(, [0-9]+)* \\([0-9]+ of [0-9]+ items(, [1-9][0-9]* not captured)?\\))|(not captured \\([0-9]+ of [0-9]+ items\\)))"
        if (v !~ ("^first-pass yield " g1 "; rework per item " g2 "$")) emit(kname, "not in its grammar")
        else {
          rw = v; sub(/^.*; rework per item /, "", rw)
          if (rw !~ /^not captured/) {
            lst = rw; sub(/ \(.*$/, "", lst); kk = rw; sub(/^[^(]*\(/, "", kk); sub(/ of .*$/, "", kk)
            if (split(lst, tmpv, ", ") != kk + 0) emit(kname, "rework list does not match its count")
          }
        }
      }
      continue
    }
    if (k == "CHAIN" && !multi) continue
    if (k == "calibration experiments" && cnt[k] == 0) { if (nexp > 0) emit(kname, "experiment lines without a calibration experiments line"); continue }   # the line may be left out when the run has no experiment (references/a3.md section 11)
    if (cnt[k] == 0) { emit(kname, "missing"); continue }
    if (cnt[k] > 1) emit(kname, "repeated")
    if (k != "5 whys" && k != "CHAIN" && val[k] == "") emit(kname, "blank")
    if (prev > 0 && first[k] < prev) emit(kname, "out of order")
    prev = first[k]
    if (k == "5 whys" && v2 && multi && cnt["gemba (targeted)"] > 0) {
      g = val["gemba (targeted)"]
      if (g ~ /^item #[0-9]+ row [0-9]+ /) {
        if (!cite) emit("5 whys", "gemba cite missing")
      } else if (g ~ /^none/ || g ~ /^not captured/) {
        if (!(nwl > whysl && (firstnum == 0 || nwl < firstnum))) emit("5 whys", "gemba no-walk line missing")
      }
    }
    if (!v2 || k == "CHAIN" || val[k] == "") continue
    v = val[k]
    if (k == "events") {
      if (v ~ /^none/) {
        if (!noneshape(v)) emit(kname, "none needs a reason in parentheses")
        else if (nev > 0) emit(kname, "count does not match the event lines")
      } else if (v !~ /^[1-9][0-9]*$/ || v + 0 != nev) emit(kname, "count does not match the event lines")
      else if (evbad > 0) emit(kname, "event without a cause")
      else if (evfa > 0) emit(kname, "false alarm needs a reason in parentheses")
    } else if (k == "issues filed during the run") {
      if (v ~ /^none/) { if (!noneshape(v)) emit(kname, "none needs a reason in parentheses") }
      else if (v !~ /^[1-9][0-9]*: ./) emit(kname, "not in its grammar")
    } else if (k == "calibration experiments") {
      if (v ~ /^none/) {
        if (!noneshape(v)) emit(kname, "none needs a reason in parentheses")
        else if (nexp > 0) emit(kname, "count does not match the experiment lines")
      } else if (v !~ /^[1-9][0-9]*$/ || v + 0 != nexp) emit(kname, "count does not match the experiment lines")
      else for (e = 1; e <= nexp; e++) {
        np = split(expl[e], sg, " " EM " ")
        if (sg[1] !~ /^  experiment: (row|band) [^ ]/) { emit(kname, "experiment must name row <name> or band <name>"); continue }
        if (sg[2] !~ /^before: [+-]?[0-9]+(\.[0-9]+)? \([0-9]+ of [0-9]+ slices, band [^()]+\)$/) { emit(kname, "experiment without a before reading"); continue }
        if (sg[3] !~ /^to measure: [0-3] of 3 slices$/) { emit(kname, "experiment without the slices still to measure"); continue }
        if (sg[4] !~ /^clean: (yes|no \(standard changed\))$/) emit(kname, "experiment without clean: yes or no (standard changed)")
      }
    } else if (k == "not detectable from records") {
      if (v ~ /^none/ && !noneshape(v)) emit(kname, "none needs a reason in parentheses")
    }
    if (k == "waste") {
      if (v ~ /^none/) {
        if (!noneshape(v)) emit(kname, "none needs a reason in parentheses")
        else { r = nonereason(v); if (r != "no tagged entry" && r != "no andon or wait in the run\047s items") emit(kname, "reason not in the table") }
      } else if (v ~ /^not captured/) { if (!notcaptured(v)) emit(kname, "not in its grammar") }
      else if (!paretook(v)) emit(kname, "not in its grammar")
    } else if (k == "target") {
      if (v ~ /^none/) {
        if (!noneshape(v)) emit(kname, "none needs a reason in parentheses")
        else {
          r = nonereason(v)
          if (!(r == "no target set" || r == "after reading not captured" || r == "readings not comparable" || r == "no problem chosen" || r == "needs a plugin change" || r == "no countermeasure was tried" || r == "no measure with a captured before-reading" || r ~ /^no closed item in series [0-9]+\.[0-9]+ to measure against$/ || r ~ /^refused at the fence \(.+\)$/)) emit(kname, "reason not in the table")
        }
      } else if (v !~ ("^[0-9]+(\\.[0-9]+)? " EM " (reached|not reached)$")) emit(kname, "not in its grammar")
    } else if (k == "gemba (targeted)") {
      if (v ~ /^none/) {
        if (!noneshape(v)) emit(kname, "none needs a reason in parentheses")
        else { r = nonereason(v); if (r != "no problem chosen" && r != "problem points at no stage or role") emit(kname, "reason not in the table") }
      } else if (v ~ /^not captured/) { if (!notcaptured(v)) emit(kname, "not in its grammar") }
      else if (v !~ /^item #[0-9]+ row [0-9]+ /) emit(kname, "not in its grammar")
    }
  }
  if (nf == 0) { print "ok v" ver; exit 0 }
  for (i = 1; i <= nf; i++) print out[i]
  exit 1
}
' "$awk_in"
exit $?
