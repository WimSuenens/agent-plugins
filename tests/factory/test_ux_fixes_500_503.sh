#!/bin/bash
# #500 to #503: the ux-designer has the Skill tool and states its dependency on the design plugin once (#500); the ownership table gives it
# `design/` and `reviews/ui-*`, in this repository and in the setup template (#501); the hand-over assets rule (#502); the label template writes
# the plugin root with a leading `~/` (#503).
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
AGENT="$PLUGIN/agents/ux-designer.md"
AD="$PLUGIN/scripts/andon-detect.sh"
cd "$T" || exit 1

# ---- #500
ck tools-line "tools: Read, Grep, Glob, Edit, Write, Bash, Skill" "$(sed -n 4p "$AGENT")"
has dependency-section "$AGENT" '## The design plugin'
has dependency-sentence "$AGENT" 'You depend on two skills of the design plugin and on nothing else outside the factory'
ck dependency-once "1" "$(grep -c 'You depend on two skills of the design plugin' "$AGENT")"
has design-points-to-it "$AGENT" 'Work through the `screen` skill (*The design plugin*)'
has critique-points-to-it "$AGENT" 'with the `ux-review` skill (*The design plugin*)'
ck other-roles-no-skill-tool "0" "$(grep -l '^tools:.*Skill' "$PLUGIN"/agents/*.md | grep -vc 'ux-designer.md')"

# ---- #501
for f in "$REPO/docs/agents/factory.md" "$PLUGIN/skills/setup-factory-skill/assets/factory.md"; do
  n="$(basename "$(dirname "$f")")"
  ck "ownership-row-$n" "1" "$(grep -c '^| `design/` .*`reviews/ui-\*` | ux-designer |$' "$f")"
done
mkdir -p "$T/r" && git -C "$T/r" init -q && git -C "$T/r" config user.email t@t && git -C "$T/r" config user.name t
echo base >"$T/r/a"; git -C "$T/r" add a; git -C "$T/r" commit -qm base; git -C "$T/r" branch -M main
git -C "$T/r" update-ref refs/remotes/origin/main HEAD
mkdir -p "$T/r/design/screens/1" "$T/r/reviews" "$T/r/apps/site"
echo x >"$T/r/design/screens/1/handover.md"; echo x >"$T/r/reviews/ui-1.md"
git -C "$T/r" add design reviews; git -C "$T/r" commit -qm "#1 ux-designer: hand-over"
out="$(bash "$AD" kind3 --in "$T/r" --base origin/main --table "$REPO/docs/agents/factory.md" 2>&1)"
ck designer-own-paths-clean "" "$out"
echo x >"$T/r/design/screens/1/other.md"; git -C "$T/r" add design; git -C "$T/r" commit -qm "#1 developer: wrong place"
out="$(bash "$AD" kind3 --in "$T/r" --base origin/main --table "$REPO/docs/agents/factory.md" 2>&1)"
case "$out" in *"developer changed design/screens/1/other.md (owner ux-designer)"*) r=yes ;; *) r=no ;; esac
ck other-role-flagged yes "$r"

# ---- #502
has assets-rule "$AGENT" 'Keep the scripts that build the prototype and take the screenshots in the repository'
has assets-results "$AGENT" 'go on the ticket or stay outside the repository'
has handover-location "$AGENT" '`Screenshots` (where each can be found, per state and width'

# ---- #503
has label-tilde "$PLUGIN/references/hansei.md" 'written with a leading `~/` in place of the home directory'
done_
