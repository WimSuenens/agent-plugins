#!/usr/bin/env bash
# Runs the project's release hook, when the project declares one. The plugin knows nothing about what a release is: a project that
# wants a step at *Open PR*, in the merge train or at the run close puts one line at column 0 of its docs/agents/factory.md:
#   release-hook: <path of a script in the repository>
# and no such line means no release step and nothing printed.
# Usage: bash release-hook.sh <phase> <worktree> <id> <base> [<extra>]     (id is `-` when there is none; base defaults to origin/main)
#        bash release-hook.sh declared <worktree> [<base>]
# The declaration is read from docs/agents/factory.md at <base> first, so a branch cannot drop the line that judges it; only
# where <base> has no such line is the worktree's own file read (the branch that introduces a hook). The release mode
# (`release: per-run | per-item`, factory-config.sh release; no line is per-run) is read from the same file as the declaration.
# The hook is run as `bash <worktree>/<path> <phase> <worktree> <id> <base> [<extra>]` with the worktree as the current directory.
# Phases: check (before a PR opens and before the merge; exit 0 pass, 1 refuse, 2 unusable), resolve <file> (a clash during the
# rebase; exit 0 resolved and staged, 1 not the hook's), prepare (after the rebase, before the merge; exit 4 a problem),
# tag <branch> (after the merge; tag only when the version changed; exit 1 failed), cut <tickets> (at the run close, in the run
# close's worktree, <id> the run ticket's number, <tickets> numbers separated by commas: on the worktree's branch one commit that
# raises the version and writes one changelog entry naming every ticket; its own lines on stdout; exit 0 also when there is
# nothing to release, with no commit; any other exit is a problem). The hook's own lines and exit code are passed through.
# The gate by mode: under per-run, check and prepare do not run the hook (they print the per-run line and exit 0) and cut runs it;
# under per-item, cut does not run the hook (every merge was released) and every other phase runs it. resolve and tag run in both.
# Exit: the hook's; 0 and no output when none is declared (`resolve`: 1; `declared`: 1); 2 usage, the declared hook is unusable,
#       or the release mode is not per-run or per-item.
phase="${1:-}"; w="${2:-}"
[ -n "$phase" ] && [ -d "$w" ] || { echo "usage: release-hook.sh <phase> <worktree> <id> <base> [<extra>]" >&2; exit 2; }
w="$(cd "$w" && pwd)"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ "$phase" = declared ]; then base="${3:-origin/main}"; else base="${4:-origin/main}"; fi
decl() { sed -n 's/^release-hook:[[:space:]]*//p' | head -n1 | sed 's/[[:space:]]*$//'; }
src="$(mktemp)" || exit 2
trap 'rm -f "$src"' EXIT
git -C "$w" show "$base:docs/agents/factory.md" >"$src" 2>/dev/null || : >"$src"
hook="$(decl <"$src")"
if [ -z "$hook" ] && [ -f "$w/docs/agents/factory.md" ]; then
  cat "$w/docs/agents/factory.md" >"$src"; hook="$(decl <"$src")"
fi
if [ -z "$hook" ]; then
  case "$phase" in declared | resolve) exit 1 ;; *) exit 0 ;; esac
fi
[ "$phase" != declared ] || { echo "$hook"; exit 0; }
case "$hook" in /* | ../* | */../* | *..) echo "release-hook: '$hook' must be a path inside the repository" >&2; exit 2 ;; esac
[ -f "$w/$hook" ] && [ ! -L "$w/$hook" ] || { echo "release-hook: no script (a regular file) at '$hook'" >&2; exit 2; }
mode="$(bash "$here/factory-config.sh" release "$src" 2>/dev/null)" \
  || { echo "release-hook: docs/agents/factory.md: release must be per-run or per-item" >&2; exit 2; }
case "$mode:$phase" in
  per-run:check | per-run:prepare) echo "release: per-run (the release is cut at the run close)"; exit 0 ;;
  per-item:cut) echo "release: per-item (every merge was released; nothing to cut)"; exit 0 ;;
esac
rm -f "$src"; trap - EXIT
shift 2
cd "$w" || exit 2
exec bash "$w/$hook" "$phase" "$w" "${1:--}" "${2:-origin/main}" "${3:-}"
