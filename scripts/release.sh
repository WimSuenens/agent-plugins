#!/usr/bin/env bash
# Dev-repo tooling, not part of the factory plugin (moved here by #210): the release hook of the repository that develops the factory.
# docs/agents/factory.md declares it with `release-hook: scripts/release.sh`; the plugin's merge train calls it through
# plugins/factory/scripts/release-hook.sh and knows nothing else about releases.
# Usage: bash scripts/release.sh <phase> <worktree> <id> <base> [<extra>]     (base is origin/main)
#   check    the bump check (check-bump.sh) in the worktree: its line and exit code (0 pass, 1 refuse, 2 unusable). The id is not used
#            (a frontier or settle branch passes `-`).
#   resolve  <file>: a clash in the manifest or the changelog during the rebase. Exit 0 resolved and staged (the line says how),
#            1 not a file of this hook (the merge train reports the clash).
#   prepare  after the rebase: `check` must pass; when it refuses, the manifest version is raised to the level it names and the
#            changelog entry `## factory <version> (#<id>)` follows. A missing entry, or two entries for one version, is reported,
#            never dropped. Exit 0, or 4 a bump or changelog problem.
#   tag      <branch>: after the merge, tags `factory-v<version>` on the merge commit when the version changed and pushes the tag.
#            Exit 0, or 1 when the tag failed (the lead reports it). After an item's merge under release: per-run no version
#            changed, so it tags nothing.
#   cut      <tickets>: the run's release at the run close (release: per-run; the plugin runs it in the run close's worktree, the
#            id is the run ticket's number, <tickets> numbers separated by commas). The last release is the tag
#            `factory-v<version at base>`; check-bump.sh against that tag names the level; the manifest version is raised once and
#            the `## factory unreleased (#<id>)` entries become one `## factory <version> (#<a>, #<b>)` entry with its `Release:`
#            line and the fingerprints, in one commit. Exit 0 (also when nothing changed since the tag: no commit), 2 usage, 4 a
#            release problem (nothing committed that the plugin pushes). Contract 347-release-mode section 5.
# See contracts/113-merge-train.md in this repository.
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
. "$here/release-lib.sh"
phase="${1:-}"; w="${2:-}"; id="${3:-}"; base="${4:-}"; extra="${5:-}"
[ -n "$phase" ] && [ -d "$w" ] && [ -n "$base" ] || { echo "usage: release.sh <check|resolve|prepare|tag|cut> <worktree> <id> <base> [<extra>]" >&2; exit 2; }
pj="$rel_pj"
cl="CHANGELOG.md"
semver_re='^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'
version_in() { sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1; }

do_check() { ( cd "$w" && bash "$here/check-bump.sh" "$base" ); }

do_resolve() {
  f="$extra"
  case "$f" in
    "$pj")
      # a clash in more than the version line is reported, not resolved
      if git -C "$w" diff REBASE_HEAD~ REBASE_HEAD -- "$pj" | grep '^[+-][^+-]' | grep -qv '"version"'; then return 1; fi
      git -C "$w" checkout --ours -- "$f" && git -C "$w" add -- "$f"
      echo "resolved $f: took the version of $base; bump raises it again" ;;
    "$cl")
      awk '
        /^<<<<<<< /{s=1; next}
        /^\|\|\|\|\|\|\| / && s==1 {s=3; next}
        /^=======$/ && (s==1 || s==3) {s=2; next}
        s==3 {next}
        /^>>>>>>> / && s==2 {printf "%s%s", theirs, ours; ours=""; theirs=""; s=0; next}
        s==1 {ours = ours $0 "\n"; next}
        s==2 {theirs = theirs $0 "\n"; next}
        {print}' "$w/$f" >"$w/$f.release" && mv "$w/$f.release" "$w/$f" && git -C "$w" add -- "$f"
      echo "resolved $f: kept both entries, the branch's above $base's" ;;
    *) return 1 ;;
  esac
}

# do_changelog <new>: the entry of this item (found by its id) takes the version <new>
do_changelog() {
  heading="$(grep -E "^## factory [^ ]+ \(#$id\)\$" "$w/$cl" 2>/dev/null | head -n1)"
  if [ -z "$heading" ]; then
    echo "changelog: no entry '## factory <version> (#$id)' in $cl; the docs-writer adds it before the merge"
    exit 4
  fi
  old="$(printf '%s' "$heading" | sed 's/^## factory \([^ ]*\) .*/\1/')"
  awk -v old="$old" -v new="$1" -v id="$id" '
    $0 == "## factory " old " (#" id ")" {print "## factory " new " (#" id ")"; inside=1; next}
    /^## / {inside=0}
    inside && index($0, "Release: `" old "`") == 1 {sub("`" old "`", "`" new "`")}
    {print}' "$w/$cl" >"$w/$cl.release" && mv "$w/$cl.release" "$w/$cl"
  git -C "$w" add -- "$cl"
  echo "changelog: entry for #$id moved from $old to $1"
}

# do_changelog_check: a factory change needs one entry for this item, and no two entries for one version
do_changelog_check() {
  [ -n "$(cd "$w" && git -c core.quotePath=false diff --no-renames --name-only "$base...HEAD" -- plugins/factory/)" ] || return 0
  ver="$(version_in <"$w/$pj")"
  grep -q "^## factory $ver (#$id)\$" "$w/$cl" 2>/dev/null || { echo "changelog: no entry '## factory $ver (#$id)' in $cl; the docs-writer adds it before the merge"; exit 4; }
  [ "$(grep -c "^## factory $ver " "$w/$cl")" -le 1 ] || { echo "changelog: two entries for factory $ver; one slice must take another version"; exit 4; }
}

do_prepare() {
  out="$(do_check 2>&1)"; rc=$?
  case "$rc" in
    0) echo "bump ok: $out" ;;
    1)
      suggested="$(printf '%s\n' "$out" | sed -n '1s/.*(\([0-9.]*\))$/\1/p')"
      old="$(version_in <"$w/$pj")"
      printf '%s' "$suggested" | grep -Eq "$semver_re" || { echo "bump: cannot read the level from: $out"; exit 4; }
      sed "s/\"version\"\([[:space:]]*\):\([[:space:]]*\)\"[^\"]*\"/\"version\"\1:\2\"$suggested\"/" "$w/$pj" >"$w/$pj.release" && mv "$w/$pj.release" "$w/$pj"
      git -C "$w" add -- "$pj"
      echo "bump: $old -> $suggested ($(printf '%s\n' "$out" | sed -n '1s/^refuse: //p'))"
      hits="$(cd "$w" && git grep -lF -- "\"$old\"" -- tests 2>/dev/null | tr '\n' ' ')"
      [ -z "$hits" ] || echo "note: $hits name the version $old; the developer moves such pins and the changelog fingerprints"
      do_changelog "$suggested"
      git -C "$w" commit -q -m "#$id factory: version bump after the rebase ($suggested)" || exit 4
      do_check >/dev/null 2>&1 || { echo "bump: the check still refuses after the bump"; exit 4; }
      ;;
    *) echo "bump: check-bump failed: $out"; exit 4 ;;
  esac
  do_changelog_check
}

do_tag() {
  branch="$extra"
  main="$(git -C "$w" worktree list --porcelain | awk '/^worktree /{print substr($0,10); exit}')"
  old="$(git -C "$w" show "$base:$pj" 2>/dev/null | version_in)"
  new="$(version_in <"$w/$pj")"
  [ -n "$new" ] && [ "$new" != "$old" ] || return 0
  printf '%s' "$new" | grep -Eq "$semver_re" || { echo "version '$new' is not MAJOR.MINOR.PATCH; no tag; tell the person"; return 0; }
  if [ -n "$(git -C "$main" ls-remote --tags origin "factory-v$new")" ]; then
    echo "tag factory-v$new exists already; skipped"
    return 0
  fi
  git -C "$main" fetch -q origin main
  sha="$(gh pr view "$branch" --json mergeCommit --jq .mergeCommit.oid 2>/dev/null)"
  if [ -n "$sha" ] && git -C "$main" tag "factory-v$new" "$sha" && git -C "$main" push -q origin "factory-v$new"; then
    echo "tag factory-v$new"
  else
    # a local tag whose push failed would make the retry stop at "already exists"
    [ -n "$(git -C "$main" ls-remote --tags origin "factory-v$new")" ] || git -C "$main" tag -d "factory-v$new" >/dev/null 2>&1
    echo "tag factory-v$new failed; the lead reports it"; return 1
  fi
}

# do_cut: the run's release over everything merged since the last release's tag
do_cut() {
  case "$id" in '' | *[!0-9]*) echo "usage: release.sh cut <worktree> <run> <base> <tickets>   (run: a number)" >&2; exit 2 ;; esac
  printf '%s\n' "$extra" | grep -Eqx '[0-9]+(,[0-9]+)*' && [ "$(printf '%s\n' "$extra" | wc -l)" -eq 1 ] \
    || { echo "usage: release.sh cut <worktree> <run> <base> <tickets>   (tickets: numbers separated by commas)" >&2; exit 2; }
  old="$(git -C "$w" show "$base:$pj" 2>/dev/null | version_in)"
  printf '%s' "$old" | grep -Eq "$semver_re" || { echo "cut: the version at $base is not MAJOR.MINOR.PATCH"; exit 4; }
  last="factory-v$old"
  if ! git -C "$w" rev-parse -q --verify "refs/tags/$last" >/dev/null; then
    git -C "$w" fetch -q origin "refs/tags/$last:refs/tags/$last" >/dev/null 2>&1
    git -C "$w" rev-parse -q --verify "refs/tags/$last" >/dev/null || { echo "cut: no tag $last; cannot tell what is unreleased"; exit 4; }
  fi
  out="$(cd "$w" && bash "$here/check-bump.sh" "$last" 2>&1)"; rc=$?
  first="$(printf '%s\n' "$out" | head -n1)"
  if [ "$rc" = 0 ] && [ "$first" = "pass: no factory paths changed" ]; then
    echo "cut: no factory change since $last; nothing to release"; return 0
  fi
  new="$(printf '%s\n' "$first" | sed -n 's/^refuse: .*; needs at least a [a-z]* bump (\([0-9.]*\))$/\1/p')"
  level="$(printf '%s\n' "$first" | sed -n 's/^refuse: .*; needs at least a \([a-z]*\) bump ([0-9.]*)$/\1/p')"
  what="$(printf '%s\n' "$first" | sed -n 's/^refuse: \(.*\); plugin\.json version .*$/\1/p')"
  if [ "$rc" != 1 ] || [ -z "$what" ] || [ -z "$level" ] || ! printf '%s' "$new" | grep -Eq "$semver_re"; then
    echo "cut: check-bump failed: $first"; exit 4
  fi
  ids="$(sed -n 's/^## factory unreleased (#\([0-9][0-9]*\))$/\1/p' "$w/$cl" 2>/dev/null)"
  [ -n "$ids" ] || { echo "changelog: no '## factory unreleased (#<id>)' entry in $cl; the docs-writer adds one per item"; exit 4; }
  names="$( { printf '%s\n' "$ids"; printf '%s\n' "$extra" | tr ',' '\n'; } | sed 's/^0*\([0-9]\)/\1/' | sort -n -u)"
  heading="## factory $new ($(printf '%s\n' "$names" | sed 's/^/#/' | paste -sd, - | sed 's/,/, /g'))"
  # the manifest first: the fingerprints are those of the released plugin
  sed "s/\"version\"\([[:space:]]*\):\([[:space:]]*\)\"[^\"]*\"/\"version\"\1:\2\"$new\"/" "$w/$pj" >"$w/$pj.release" && mv "$w/$pj.release" "$w/$pj"
  fp="$(bash "$w/plugins/factory/scripts/fingerprint.sh" "$w/plugins/factory" 2>/dev/null)" || { echo "cut: fingerprint failed"; exit 4; }
  std="$(printf '%s\n' "$fp" | sed -n 's/^standard: //p')"; tool="$(printf '%s\n' "$fp" | sed -n 's/^tooling: //p')"
  [ -n "$std" ] && [ -n "$tool" ] || { echo "cut: fingerprint failed"; exit 4; }
  REL_HEAD="$heading" \
  REL_LINE="Release: \`$new\`, a **$level** release cut at the close of run #$id ($what)." \
  REL_FP="Fingerprints for this release, from \`plugins/factory/scripts/fingerprint.sh plugins/factory\` on $(date -u +%F): standard \`$std\`, tooling \`$tool\`." \
  awk '
    function flush() { if (cur != "") { sub(/^\n+/, "", body); sub(/\n+$/, "", body); parts = parts "### #" cur "\n\n" body "\n\n" } cur = ""; body = "" }
    /^## / {
      if ($0 ~ /^## factory unreleased \(#[0-9]+\)$/) {
        flush(); cur = substr($0, 25, length($0) - 25)
        if (!placed) { placed = 1; n++; out[n] = "\001" }
        inside = 1; next
      }
      flush(); inside = 0
    }
    inside { body = body $0 "\n"; next }
    { n++; out[n] = $0 }
    END {
      flush()
      for (i = 1; i <= n; i++) {
        if (out[i] == "\001") {
          printf "%s\n\n%s\n\n%s%s\n", ENVIRON["REL_HEAD"], ENVIRON["REL_LINE"], parts, ENVIRON["REL_FP"]
          if (i < n) print ""
        } else print out[i]
      }
    }' "$w/$cl" >"$w/$cl.release" && mv "$w/$cl.release" "$w/$cl"
  git -C "$w" add -- "$pj" "$cl" && git -C "$w" commit -q -m "#$id factory: release $new (run #$id)" -- "$pj" "$cl" || { echo "cut: the release does not check after the commit"; exit 4; }
  if ! (cd "$w" && bash "$here/check-bump.sh" "$last" >/dev/null 2>&1) || [ "$(grep -c "^## factory $new " "$w/$cl")" != 1 ] \
    || grep -q '^## factory unreleased' "$w/$cl"; then
    echo "cut: the release does not check after the commit"; exit 4
  fi
  echo "cut: $old -> $new ($what), tickets $(printf '%s\n' "$names" | sed 's/^/#/' | paste -sd' ' -)"
}

case "$phase" in
  check) do_check ;;
  resolve) do_resolve ;;
  prepare) do_prepare ;;
  tag) do_tag ;;
  cut) do_cut ;;
  *) echo "release.sh: unknown phase '$phase'" >&2; exit 2 ;;
esac
