#!/usr/bin/env bash
# The integrator's dispatch plan, computed from a snapshot of the board. It keeps no state: the same snapshot gives the same plan.
# Usage: bash integrator.sh plan <board.json>
# The snapshot is JSON: {"now": "<UTC ISO time>", "slices": [<slice>, ...], "tickets": [<ticket>, ...]}, both lists in the priority order of the lead and the person.
# A slice (an item; in a map run a slice): {"id", "status" (Backlog, Ready, Running, Waiting on you, Blocked, Done), "contracts": [<contract file>, ...],
#           "depends_on": [<id>, ...], "kind" (feature or maintenance: both rank by their place in the list), "one_way_door": true (never started), "pr", "merge_ready": true, "created", "ready_since", "closed" (UTC ISO times),
#           "build_started": true (its first developer role task exists; merge_ready counts as started), "started" (its ledger's started:, YYYY-MM-DDTHH:MMZ or YYYY-MM-DDTHH:MM:SSZ; any other value is refused when "tickets" is present)}. Every field but id and status may be left out.
# "tickets" is optional (a direct run; without it nothing is bundled and the plan is as before). A ticket: {"id", "status", "estimate" (a file with the Lead's Paths: block),
#           "depends_on": [<ticket id>, ...], "item" (the id of the slices entry whose item holds it)}. An item's path list is its contracts plus its tickets' estimates.
# Output lines, in this order:
#   merge-items <x> <y> -- overlaps on <pair> | through ticket <t>   (bundle lines, only with "tickets": two items not yet building become one, <x> the earlier started)
#   wait <id> -- <reason>                                              (an item or a Ready ticket left as it is: a build has started, a shared entry alone, no or an unreadable path list)
#   join <i>: <t> ...                                                  (Ready tickets whose estimates overlap item <i>, whose build has not started)
#   item <id>: <t> ...                                                 (a new item of the tickets whose estimates overlap, numbered after its first ticket; dependencies first)
#   merge <id> -- PR <pr> approved; merges before any start          (slices with merge_ready, dependencies first, else in priority order)
#   pause <id> -- waits for <d> (...)                                 (in place of the merge line of a merge_ready slice whose dependency is neither Done nor merging before it)
#   order: <id> ...                                                    (the Ready slices, dependencies first, else priority order)
#   advise: <id> before <id> -- <id> depends on <id>                   (only when a dependency changes the order)
#   start <id> -- <reason> | pause <id> -- <reason>                    (one per Ready slice, in the order above; one named on a merge-items line: pause <id> -- item merge pending)
#   measure waiting <id> <XhYm|not captured>                           (each Ready slice: now minus ready_since)
#   measure lead-time <id> <XhYm|not captured>                         (each Done slice: closed minus created)
#   measure batch-size <n>                                             (slices the plan starts together)
#   measure in-flight <n>                                              (Running, Waiting on you and Blocked slices)
#   measure skipped <n> roles in <n> slices                            (roles the lead skipped; slice field "skipped": [<role>, ...])
#   measure rework skipped|full <mean rounds>|not captured            (Done slices, with and without skips; slice field "rework_rounds")
#   measure band <band> n <k> lead-time <dur> agent-working <dur> waiting <dur> role-tasks <mean> rework <mean>     (#207 slice 6; Done slices grouped by band, one line per group that has a Done slice)
#       Groups, in order: Light, Normal, Heavy, any other band name, `no plan` (Done slices with no "band"), `release crossed` (slices with "release_crossed": true, kept apart from the bands).
#       Slice fields, read from the hansei record and the ledger by the lead: "band", "lead_minutes" (the hansei lead time: total), "agent_working_minutes", "waiting_minutes" (the item-held waits: person, limits,
#       stalled, interrupted, andon), "role_tasks" (rows of the ledger's Tasks table), "rework_rounds", "release_crossed". Durations are medians, <h>h<m>m like the other measures; role-tasks and rework are means (one decimal);
#       a value no slice of the group carries is `not captured`. The lead time includes waits on usage limits: read it beside agent-working, never alone.
# A slice in flight or merge-ready holds its paths until it is merged. Overlap is decided by paths.sh overlap; a shared entry alone never bundles.
# A dependency on a ticket counts as one on the item that holds it; a dependency is done when its slices entry, or else its ticket, is Done.
# Exit: 0 plan printed; 2 usage, jq missing, unreadable or malformed snapshot (malformed tickets and items, a started that is not a time among them, are named by their place, never by their value).

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ "${1:-}" = plan ] && [ $# -eq 2 ] || { echo "usage: integrator.sh plan <board.json>" >&2; exit 2; }
command -v jq >/dev/null 2>&1 || { echo "integrator: jq missing" >&2; exit 2; }
[ -r "$2" ] || { echo "integrator: $2: unreadable" >&2; exit 2; }
jq -e '(.slices | type) == "array" and all(.slices[]; (.id != null) and ((.id | tostring | length) > 0) and ((.status | type) == "string"))' "$2" >/dev/null 2>&1 ||
  { echo "integrator: $2: not a board snapshot" >&2; exit 2; }

# the tickets (a direct run): refused by place, never by value
# (an empty list is as no list: nothing to bundle)
has_t="$(jq -r 'has("tickets")' "$2")"
if [ "$has_t" = true ]; then
  why="$(jq -r '
    def ok_id: tostring | test("^[A-Za-z0-9_-]+$");
    def itm: (.item // "") | tostring;
    def ctl: tostring | explode | any(.[]; . < 32 or . == 127);
    def tm: type == "string" and test("^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(:[0-9]{2})?Z$")
      and ((if test(":[0-9]{2}:[0-9]{2}Z$") then . else sub("Z$"; ":00Z") end) | (try fromdateiso8601 catch null) != null);
    if (.tickets | type) != "array" then "tickets is not an array"
    else
      . as $root | [.slices[] | .id | tostring] as $s | .tickets as $t | ($t | length) as $n
      | [range(0; $n) as $k | $t[$k] as $x
          | (if ($x | type) != "object" or $x.id == null or ($x.status | type) != "string" then "no id or status"
             elif ($x.status | ctl) or (($x.estimate // "") | ctl) or (($x.item // "") | ctl) then "a field holds a line break or a control character"
             elif ($x.id | ok_id | not) then "malformed id"
             elif ($x.id | tostring) as $i | any($t[0:$k][]; type == "object" and (.id | tostring) == $i) then "id given twice"
             elif ($x | itm) as $i | $i != "" and (any($s[]; . == $i) | not) then "its item is not on the board"
             elif $x.status == "Ready" and ($x | itm) == "" and (($x.id | tostring) as $i | any($s[]; . == $i)) then "its id is an item'"'"'s but it is not in that item"
             elif ($x.depends_on // []) | (type != "array") or any(.[]; ok_id | not) then "malformed dependency"
             elif ($x.estimate // "") | tostring | test("[ *?\\[]") then "malformed estimate"
             else empty end)
          | "ticket \($k + 1) of \($n): \(.)"] | first
        // ([$root.slices | length as $m | range(0; $m) as $k | .[$k]
          | select(has("started") and .started != null and (.started | tm | not))
          | "item \($k + 1) of \($m): started is not a time"] | first)
        // ""
    end' "$2" 2>/dev/null)" || why="not a board snapshot"
  [ -z "$why" ] || { echo "integrator: $2: $why" >&2; exit 2; }
  [ "$(jq -r '.tickets | length' "$2")" -gt 0 ] || has_t=false
fi

# one row per slice, fields separated by the unit separator (not tab: empty tab fields would collapse): id, status, pr, merge_ready, depends (space-joined), contracts (space-joined), created, ready_since, closed, one_way_door
# with tickets, the depends also hold the tickets' dependencies (a ticket held by an item becomes that item), and the contracts also hold the tickets' estimates
rows="$(jq -r '(.tickets // []) as $t | .slices[] | (.id|tostring) as $id
  | [$t[] | select(((.item // "")|tostring) == $id)] as $mine
  | ((.depends_on // []) | map(tostring)) as $own
  | [$mine[] | (.depends_on // [])[] | tostring | . as $d | ([$t[] | select((.id|tostring) == $d) | ((.item // "")|tostring)] | first // "") as $h
     | if $h != "" then $h else $d end | select(. != $id)] as $td
  | [(.id|tostring), .status, ((.pr // "")|tostring), ((.merge_ready // false)|tostring),
  (($own + reduce $td[] as $x ([]; if any(.[]; . == $x) or any($own[]; . == $x) then . else . + [$x] end)) | join(" ")),
  (((.contracts // []) + [$mine[] | (.estimate // "") | tostring | select(. != "")]) | join(" ")), (.created // ""), (.ready_since // ""), (.closed // ""), ((.one_way_door // false)|tostring)] | join("\u001f")' "$2")"
now="$(jq -r '.now // ""' "$2")"
# one row per ticket: id, status, estimate, item, depends (space-joined)
trows="$(jq -r '(.tickets // [])[] | [(.id|tostring), .status, ((.estimate // "")|tostring), ((.item // "")|tostring), ((.depends_on // []) | map(tostring) | join(" "))] | join("\u001f")' "$2")"

secs() { [ -n "$1" ] && jq -n -r --arg t "$1" '$t | fromdateiso8601' 2>/dev/null; }
hm() { local s="$1"; [ "$s" -ge 0 ] 2>/dev/null || { echo "not captured"; return; }; echo "$((s / 3600))h$(((s % 3600) / 60))m"; }

# lookups by id through plain scans of the rows (bash 3.2: no associative arrays)
field() { printf '%s\n' "$rows" | awk -F'\037' -v id="$1" -v n="$2" '$1 == id { print $n; exit }'; }
exists() { printf '%s\n' "$rows" | awk -F'\037' -v id="$1" '$1 == id { f = 1 } END { exit f ? 0 : 1 }'; }
tfield() { printf '%s\n' "$trows" | awk -F'\037' -v id="$1" -v n="$2" '$1 == id { print $n; exit }'; }
texists() { printf '%s\n' "$trows" | awk -F'\037' -v id="$1" '$1 == id { f = 1 } END { exit f ? 0 : 1 }'; }
# dep_why <d>: nothing when the dependency is done (its slices entry, or else its ticket, is Done), else why it is not
dep_why() {
  if exists "$1"; then [ "$(field "$1" 2)" = Done ] || echo "dependency not done"
  elif texists "$1"; then [ "$(tfield "$1" 2)" = Done ] || echo "dependency not done"
  else echo "dependency not on the board"; fi
}

holders=""   # one line per slice that holds paths: id, then its contract files, unit-separator separated
add_holder() { holders="${holders}$1"$'\037'"$2"$'\n'; }
inflight=0

# deps_first <id>...: the ids in the given order, each after every dependency of it that is in the list too; a cycle keeps the given order for the rest
# (the dependencies of an id come from the function named in deps_of: a slice's by default, a new item's for the item lines)
slice_deps() { field "$1" 5; }
deps_of=slice_deps
deps_first() {
  local ordered="" remaining="$*" guard=0 pick id d blocked rest r
  while [ -n "$remaining" ] && [ $guard -lt 10000 ]; do
    guard=$((guard + 1)); pick=""
    for id in $remaining; do
      blocked=0
      for d in $($deps_of "$id"); do
        case " $remaining " in *" $d "*) [ "$d" != "$id" ] && blocked=1 ;; esac
      done
      [ $blocked = 0 ] && { pick="$id"; break; }
    done
    # a dependency cycle: keep the given order for the rest
    [ -n "$pick" ] || { set -- $remaining; pick="$1"; }
    ordered="$ordered $pick"
    rest=""; for r in $remaining; do [ "$r" = "$pick" ] || rest="$rest $r"; done
    remaining="$rest"
  done
  echo "$ordered"
}

# the bundle lines (only with "tickets"): late overlaps between items, then the Ready tickets without an item, then join and item lines
mpairs=""   # one "x y" line per merge-items line, for the start section
if [ "$has_t" = true ]; then
  listok() { bash "$here/paths.sh" list "$@" >/dev/null 2>&1; }
  # cmp <files> <files>: K is b (a bundling overlap), s (a shared entry alone) or empty; W is the answer after "overlap: yes "
  cmp() {
    local o
    # shellcheck disable=SC2086
    o="$(bash "$here/paths.sh" overlap $1 -- $2 2>/dev/null)"
    case "$o" in
      "overlap: yes shared "*) K=s; W="${o#overlap: yes shared }" ;;
      "overlap: yes "*) K=b; W="${o#overlap: yes }" ;;
      *) K=""; W="" ;;
    esac
  }
  # the live items (not Done) in start order: by started, earliest first, then those without; equal or missing times keep the board order
  lrows="$(jq -r '[.slices | to_entries[] | select(.value.status != "Done")
    | {k: .key, id: (.value.id | tostring), t: ((.value.started // "") | tostring | (if test("T[0-9]{2}:[0-9]{2}Z$") then sub("Z$"; ":00Z") else . end) | (try fromdateiso8601 catch null)),
       b: ((.value.build_started // false) == true or (.value.merge_ready // false) == true)}]
    | sort_by([(if .t == null then 1 else 0 end), (.t // 0), .k]) | .[] | [.id, (.b | tostring)] | join("\u001f")' "$2")"
  nl=0
  while IFS=$'\037' read -r lid lb; do
    [ -n "$lid" ] || continue
    f="$(field "$lid" 6)"
    if [ -z "$f" ]; then s=none; elif listok $f; then s=ok; else s=bad; fi
    L_ID[nl]="$lid"; L_B[nl]="$lb"; L_F[nl]="$f"; L_S[nl]="$s"; L_J[nl]=""; nl=$((nl + 1))
  done <<EOF2
$lrows
EOF2
  bl=""
  # 3.1: each item against the earlier ones; the first bundling overlap decides, else the first shared entry
  y=0
  while [ $y -lt $nl ]; do
    case "${L_S[y]}" in
      bad) bl="${bl}wait ${L_ID[y]} -- its path list is unreadable"$'\n' ;;
      ok)
        bx=""; bw=""; sx=""; sw=""; x=0
        while [ $x -lt $y ]; do
          if [ "${L_S[x]}" = ok ]; then
            cmp "${L_F[y]}" "${L_F[x]}"
            if [ "$K" = b ]; then bx=$x; bw="$W"; break; fi
            if [ "$K" = s ] && [ -z "$sx" ]; then sx=$x; sw="$W"; fi
          fi
          x=$((x + 1))
        done
        if [ -n "$bx" ]; then
          if [ "${L_B[bx]}" = true ] || [ "${L_B[y]}" = true ]; then
            bl="${bl}wait ${L_ID[y]} -- overlaps ${L_ID[bx]} on $bw (a build has started)"$'\n'
          else
            bl="${bl}merge-items ${L_ID[bx]} ${L_ID[y]} -- overlaps on $bw"$'\n'
            mpairs="${mpairs}${L_ID[bx]} ${L_ID[y]}"$'\n'
            L_F[bx]="${L_F[bx]} ${L_F[y]}"; L_S[y]=gone
          fi
        elif [ -n "$sx" ]; then
          bl="${bl}wait ${L_ID[y]} -- overlaps ${L_ID[sx]} on $sw (a shared entry)"$'\n'
        fi
        ;;
    esac
    y=$((y + 1))
  done
  # 3.2: the Ready tickets without an item, in board order
  bad=""; i=0
  while [ $i -lt $nl ]; do [ "${L_S[i]}" = bad ] && { bad="${L_ID[i]}"; break; }; i=$((i + 1)); done
  nt=0; nb=0
  while IFS=$'\037' read -r tid tst est titem tdep; do
    [ -n "$tid" ] || continue
    T_ID[nt]="$tid"; T_DEP[nt]="$tdep"; ti=$nt; nt=$((nt + 1))
    [ "$tst" = Ready ] && [ -z "$titem" ] || continue
    if [ -z "$est" ]; then bl="${bl}wait $tid -- no path estimate yet"$'\n'; continue; fi
    # shellcheck disable=SC2086
    listok $est || { bl="${bl}wait $tid -- its path estimate is unreadable"$'\n'; continue; }
    [ -z "$bad" ] || { bl="${bl}wait $tid -- item $bad has an unreadable path list"$'\n'; continue; }
    held=""; i=0
    while [ $i -lt $nl ]; do
      if [ "${L_S[i]}" = ok ] && [ "${L_B[i]}" = true ]; then
        cmp "$est" "${L_F[i]}"
        [ "$K" = b ] && { held="wait $tid -- overlaps ${L_ID[i]} on $W (its build has started)"; break; }
      fi
      i=$((i + 1))
    done
    [ -z "$held" ] || { bl="${bl}${held}"$'\n'; continue; }
    # S: the items not yet building, then the new items of this plan, that the ticket overlaps
    S=""; i=0
    while [ $i -lt $nl ]; do
      if [ "${L_S[i]}" = ok ] && [ "${L_B[i]}" != true ]; then cmp "$est" "${L_F[i]}"; [ "$K" = b ] && S="$S L$i"; fi
      i=$((i + 1))
    done
    j=0
    while [ $j -lt $nb ]; do
      if [ "${B_A[j]}" = 1 ]; then cmp "$est" "${B_F[j]}"; [ "$K" = b ] && S="$S B$j"; fi
      j=$((j + 1))
    done
    if [ -z "$S" ]; then
      B_T[nb]="$ti"; B_F[nb]="$est"; B_A[nb]=1; nb=$((nb + 1)); continue
    fi
    S="${S# }"; first="${S%% *}"; rest="${S#"$first"}"
    fi_="${first#?}"
    case "$first" in
      L*) L_J[fi_]="${L_J[fi_]} $ti"; L_F[fi_]="${L_F[fi_]} $est" ;;
      B*) B_T[fi_]="${B_T[fi_]} $ti"; B_F[fi_]="${B_F[fi_]} $est" ;;
    esac
    for o in $rest; do
      oi="${o#?}"
      case "$o" in
        L*)
          bl="${bl}merge-items ${L_ID[fi_]} ${L_ID[oi]} -- through ticket $tid"$'\n'
          mpairs="${mpairs}${L_ID[fi_]} ${L_ID[oi]}"$'\n'
          L_F[fi_]="${L_F[fi_]} ${L_F[oi]}"; L_J[fi_]="${L_J[fi_]}${L_J[oi]}"; L_S[oi]=gone ;;
        B*)
          case "$first" in
            L*) L_J[fi_]="${L_J[fi_]} ${B_T[oi]}"; L_F[fi_]="${L_F[fi_]} ${B_F[oi]}" ;;
            B*) B_T[fi_]="${B_T[fi_]} ${B_T[oi]}"; B_F[fi_]="${B_F[fi_]} ${B_F[oi]}" ;;
          esac
          B_A[oi]=0 ;;
      esac
    done
  done <<EOF2
$trows
EOF2
  # tickets by board place, as ids
  tids() { local k out=""; for k in $(printf '%s\n' $1 | sort -n); do out="$out ${T_ID[k]}"; done; echo "${out# }"; }
  i=0
  while [ $i -lt $nl ]; do
    [ "${L_S[i]}" = ok ] && [ -n "${L_J[i]}" ] && bl="${bl}join ${L_ID[i]}: $(tids "${L_J[i]}")"$'\n'
    i=$((i + 1))
  done
  # the new items, each numbered after its first ticket; dependencies first
  bids=""; j=0
  while [ $j -lt $nb ]; do
    if [ "${B_A[j]}" = 1 ]; then
      B_T[j]="$(printf '%s\n' ${B_T[j]} | sort -n | tr '\n' ' ')"
      k="${B_T[j]%% *}"; B_ID[j]="${T_ID[k]}"; bids="$bids ${B_ID[j]}"
    fi
    j=$((j + 1))
  done
  # bundle_deps <item id>: the new items holding a ticket that a ticket of this one depends on
  bundle_deps() {
    local j k d t u
    j=0; while [ $j -lt $nb ]; do [ "${B_A[j]}" = 1 ] && [ "${B_ID[j]}" = "$1" ] && break; j=$((j + 1)); done
    for t in ${B_T[j]}; do
      for d in ${T_DEP[t]}; do
        k=0
        while [ $k -lt $nb ]; do
          if [ $k != $j ] && [ "${B_A[k]}" = 1 ]; then
            for u in ${B_T[k]}; do [ "${T_ID[u]}" = "$d" ] && echo "${B_ID[k]}"; done
          fi
          k=$((k + 1))
        done
      done
    done
  }
  deps_of=bundle_deps
  # shellcheck disable=SC2086
  for b in $(deps_first $bids); do
    j=0; while [ $j -lt $nb ]; do [ "${B_A[j]}" = 1 ] && [ "${B_ID[j]}" = "$b" ] && break; j=$((j + 1)); done
    bl="${bl}item $b: $(tids "${B_T[j]}")"$'\n'
  done
  deps_of=slice_deps
  printf '%s' "$bl"
fi

# merges first; they and the slices in flight hold their paths
mready=""
while IFS=$'\037' read -r id st pr mr dep ctr cr rs cl dr; do
  [ -n "$id" ] || continue
  case "$st" in Running | "Waiting on you" | Blocked) inflight=$((inflight + 1)) ;; esac
  if [ "$mr" = true ]; then
    mready="$mready $id"
    add_holder "$id" "$ctr"
  else
    case "$st" in Running | "Waiting on you" | Blocked) add_holder "$id" "$ctr" ;; esac
  fi
done <<EOF
$rows
EOF
# a merge_ready slice merges after its dependencies; one whose dependency is neither Done nor merging before it pauses (and still holds its paths)
merging=""
# shellcheck disable=SC2086
for id in $(deps_first $mready); do
  reason=""
  for d in $(field "$id" 5); do
    case " $merging " in *" $d "*) continue ;; esac
    why="$(dep_why "$d")"
    [ -n "$why" ] && { reason="waits for $d ($why)"; break; }
  done
  if [ -n "$reason" ]; then
    echo "pause $id -- $reason"
  else
    pr="$(field "$id" 3)"; echo "merge $id -- PR ${pr:-?} approved; merges before any start"
    merging="$merging $id"
  fi
done

# the Ready slices in priority order, then dependencies first
ready=""
while IFS=$'\037' read -r id st pr mr dep ctr cr rs cl dr; do
  [ -n "$id" ] && [ "$st" = Ready ] && [ "$mr" != true ] && ready="$ready $id"
done <<EOF
$rows
EOF
# shellcheck disable=SC2086
ordered="$(deps_first $ready)"
echo "order:$ordered"

# advise: a Ready slice whose dependency comes after it in the priority order (the order the plan prints differs)
for id in $ready; do
  later=""; found=0
  for r in $ready; do
    [ $found = 1 ] && later="$later $r"
    [ "$r" = "$id" ] && found=1
  done
  for d in $(field "$id" 5); do
    case " $later " in *" $d "*) echo "advise: $d before $id -- $id depends on $d" ;; esac
  done
done

# start or pause, in that order. A pause gives every reason that holds: a dependency and an overlap can both.
started=0
for id in $ordered; do
  # an item named on a merge-items line waits for that merge, and still holds its paths
  mp="$(printf '%s' "$mpairs" | awk -v id="$id" '$1 == id || $2 == id { print $1 " " $2; exit }')"
  if [ -n "$mp" ]; then
    echo "pause $id -- item merge pending (merge-items $mp)"
    add_holder "$id" "$(field "$id" 6)"
    continue
  fi
  reasons=""
  for d in $(field "$id" 5); do
    why="$(dep_why "$d")"
    [ -n "$why" ] && { reasons="${reasons:+$reasons; }waits for $d ($why)"; break; }
  done
  [ "$(field "$id" 10)" = true ] && reasons="${reasons:+$reasons; }one-way door: waits for the person's decision card, not executed"
  mine="$(field "$id" 6)"; ok=1
  for f in $mine; do [ -r "$f" ] || ok=0; done
  if [ -z "$mine" ] || [ $ok = 0 ]; then
    reasons="${reasons:+$reasons; }no path list yet (the architect stage is not done)"
  else
    while IFS=$'\037' read -r hid hctr; do
      [ -n "$hid" ] && [ -n "$hctr" ] || continue
      hok=1; for f in $hctr; do [ -r "$f" ] || hok=0; done
      if [ $hok = 0 ]; then
        # an unreadable path list cannot be compared: pause rather than risk an overlap
        reasons="${reasons:+$reasons; }overlaps $hid (its path list is unreadable)"; continue
      fi
      # shellcheck disable=SC2086
      o="$(bash "$here/paths.sh" overlap $mine -- $hctr 2>/dev/null)"
      case "$o" in
        "overlap: yes shared "*) reasons="${reasons:+$reasons; }overlaps $hid on ${o#overlap: yes shared }" ;;
        "overlap: yes "*) reasons="${reasons:+$reasons; }overlaps $hid on ${o#overlap: yes }" ;;
      esac
    done <<HOLDERS
$holders
HOLDERS
  fi
  if [ -n "$reasons" ]; then
    echo "pause $id -- $reasons"
  else
    echo "start $id -- no overlap with a slice in flight or an earlier start"
    add_holder "$id" "$mine"
    started=$((started + 1))
  fi
done

# measures
while IFS=$'\037' read -r id st pr mr dep ctr cr rs cl dr; do
  [ -n "$id" ] && [ "$st" = Ready ] || continue
  a="$(secs "$now")"; b="$(secs "$rs")"
  if [ -n "$a" ] && [ -n "$b" ]; then echo "measure waiting $id $(hm $((a - b)))"; else echo "measure waiting $id not captured"; fi
done <<EOF
$rows
EOF
while IFS=$'\037' read -r id st pr mr dep ctr cr rs cl dr; do
  [ -n "$id" ] && [ "$st" = Done ] || continue
  a="$(secs "$cl")"; b="$(secs "$cr")"
  if [ -n "$a" ] && [ -n "$b" ]; then echo "measure lead-time $id $(hm $((a - b)))"; else echo "measure lead-time $id not captured"; fi
done <<EOF
$rows
EOF
echo "measure batch-size $started"
echo "measure in-flight $inflight"
# skipped roles (slice field "skipped": the roles the lead skipped) and the rework of skipped versus full Done slices (field "rework_rounds")
# measure skipped <roles> roles in <n> slices; measure rework skipped|full <mean rounds, one decimal|not captured>
jq -r '
  def mean(a): if (a | length) == 0 then "not captured" else "\((a | add) / (a | length) * 10 | round / 10 | tostring | if test("\\.") then . else . + ".0" end) (\(a | length) slices)" end;
  .slices as $s
  | ([$s[] | select(((.skipped // []) | length) > 0)]) as $sk
  | "measure skipped \([$sk[] | (.skipped | length)] | add // 0) roles in \($sk | length) slices",
    "measure rework skipped \(mean([$s[] | select(.status == "Done" and ((.skipped // []) | length) > 0 and (.rework_rounds | type) == "number") | .rework_rounds]))",
    "measure rework full \(mean([$s[] | select(.status == "Done" and ((.skipped // []) | length) == 0 and (.rework_rounds | type) == "number") | .rework_rounds]))"
' "$2"
# measures per band: the Done slices grouped by band, medians of the durations and means of the counts
jq -r '
  def med(a): if (a | length) == 0 then "not captured" else (a | sort) as $s | ($s | length) as $n
    | (if $n % 2 == 1 then $s[($n - 1) / 2] else (($s[$n / 2 - 1] + $s[$n / 2]) / 2 + 0.5 | floor) end)
    | "\(. / 60 | floor)h\(. % 60)m" end;
  def mean(a): if (a | length) == 0 then "not captured" else ((a | add) / (a | length) * 10 | round / 10 | tostring | if test("\\.") then . else . + ".0" end) end;
  def nums(f): [.[] | f | select(type == "number")];
  # a group key is a kind and a name, so a band named like a synthetic group stays a group of its own; the kind sorts the groups (known bands, other bands, no plan, release crossed)
  def grp: if (.release_crossed // false) then "4:release crossed" elif ((.band // "") | tostring) != "" then (((.band | tostring) as $b | if ["Light", "Normal", "Heavy"] | index($b) then "1:" + (["Light", "Normal", "Heavy"] | index($b) | tostring) + ":" else "2:0:" end) + (.band | tostring)) else "3:no plan" end;
  [.slices[] | select(.status == "Done")] as $d
  | ($d | map(grp) | unique) as $order
  | $order[] as $g | [$d[] | select(grp == $g)] as $m
  | ($g | sub("^[0-9]:([0-9]:)?"; "")) as $gn
  | "measure band \($gn) n \($m | length) lead-time \(med($m | nums(.lead_minutes))) agent-working \(med($m | nums(.agent_working_minutes))) waiting \(med($m | nums(.waiting_minutes))) role-tasks \(mean($m | nums(.role_tasks))) rework \(mean($m | nums(.rework_rounds)))"
' "$2"
