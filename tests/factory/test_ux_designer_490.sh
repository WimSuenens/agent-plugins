#!/bin/bash
# #490: the ux-designer role. A row whose Adds say `designer` puts it in the role path (after the architect, before devops and the developer);
# a light item has none; it can be skipped off the path; the role is known to the scripts that list roles; the setup writes `designer` into the
# Visual result row only when the project carries or enables the design plugin; the agent file has the direction rule and the two tasks.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
FS="$PLUGIN/scripts/flow-size.sh"; PC="$PLUGIN/scripts/plan-check.sh"; SK="$PLUGIN/scripts/skip.sh"; ST="$PLUGIN/scripts/setup-table.sh"
FX="$REPO/tests/factory/fixtures"
AGENT="$PLUGIN/agents/ux-designer.md"
cd "$T" || exit 1

# ---- the role path
BASE_T="$T/base.md"; DES="$T/designer.md"
awk '/^bands: /{print "project-type: static site"; print "test-depth: proof-only"} {print}' "$FX/slice4/factory.md" >"$BASE_T"
sed 's/^| Visual result | 1 | [^|]* |/| Visual result | 1 | demo, designer |/' "$BASE_T" >"$DES"
ck fixture-designer-row "1" "$(grep -c '^| Visual result | 1 | demo, designer |' "$DES")"
size() { out="$(bash "$FS" --table "$1" "${@:2}" 2>"$T/err")"; code=$?; }
val() { printf '%s\n' "$out" | sed -n "s/^$1: //p" | head -1; }
size "$DES" "Visual result"
ck designer-row-path "ux-designer, developer, qa-engineer, runtime-proof" "$(val 'role path')"
ck designer-row-self-review yes "$(val 'ui self-review')"
size "$BASE_T" "Visual result"
ck demo-only-row-path "developer, qa-engineer, runtime-proof" "$(val 'role path')"
size "$DES" "Visual result" "Open one-way door" "Contract or interface used by others" "Deploy, pipeline or production config (project row)"
ck designer-order "product-owner, architect, ux-designer, devops, developer, qa-engineer, runtime-proof" "$(val 'role path')"

# ---- a light item has no designer: the plan-check names it as a heavy role
L="$FX/items350/light.md"
sed 's/^- role path: .*/- role path: ux-designer, developer, qa-engineer, runtime-proof/' "$L" >"$T/light-des.md"
out="$(bash "$PC" item "$T/light-des.md" 2>&1)"
ck light-with-designer-is-standard "item: standard (band Light, but its role path names ux-designer)" "$out"

# ---- skip.sh and the plan
printf 'Paths:\n- docs/a.md\nshared: none\n' >"$T/contract.md"
printf -- '- role path: developer, qa-engineer, runtime-proof\n' >"$T/plan-nodes.md"
out="$(bash "$SK" check ux-designer --reason "a copy change, no screen" --plan "$T/plan-nodes.md" "$T/contract.md" 2>&1)"; code=$?
ck skip-off-path-ok 0 "$code"; ck skip-off-path-line "skip ok ux-designer (not on the plan's role path)" "$out"
printf -- '- role path: ux-designer, developer, qa-engineer, runtime-proof\n' >"$T/plan-des.md"
out="$(bash "$SK" check ux-designer --reason "x" --plan "$T/plan-des.md" "$T/contract.md" 2>&1)"; code=$?
ck skip-on-path-refused 1 "$code"

# ---- the role is known where roles are listed
. "$PLUGIN/scripts/role-files.sh"
ck rf-roles "yes" "$(printf ' %s ' "$RF_ROLES" | grep -q ' ux-designer ' && echo yes || echo no)"
ck rf-role-of-subject "ux-designer" "$(rf_role_of_subject "#490 ux-designer: hand-over")"
has role-knowledge-list "$PLUGIN/scripts/role-knowledge.sh" 'architect ux-designer developer'
has guard-memory-list "$PLUGIN/scripts/guard-memory.sh" 'architect ux-designer developer'
has overturns-list "$PLUGIN/scripts/overturns.sh" 'architect|ux-designer|developer'
has board-role-options "$PLUGIN/scripts/board.sh" 'architect,ux-designer,developer'

# ---- the setup writes `designer` only where the design plugin is present
mk2x() { printf 'factory-state: 2\n\n# Factory\n\n## Decision-maker\n\ndecision-maker: technical\n\n## Run budget\n\nrun-budget: none\n' >"$1"; }
mkdir -p "$T/pa/plugins/design/skills" "$T/pb" "$T/pc/.claude"
echo '{}' >"$T/pa/package.json"; echo x >"$T/pa/astro.config.mjs"
echo '{}' >"$T/pb/package.json"; echo x >"$T/pb/astro.config.mjs"
echo '{}' >"$T/pc/package.json"; echo x >"$T/pc/astro.config.mjs"; echo '{"enabledPlugins":{"design@wimsuenens":true}}' >"$T/pc/.claude/settings.json"
for p in pa pb pc; do mk2x "$T/$p.md"; bash "$ST" write --dir "$T/$p" --confirmed "at setup" "$T/$p.md" >/dev/null 2>&1; done
ck setup-carries-design-plugin "demo, designer" "$(grep '^| Visual result' "$T/pa.md" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')"
ck setup-without-design-plugin "demo" "$(grep '^| Visual result' "$T/pb.md" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')"
ck setup-enabled-in-project-settings "demo, designer" "$(grep '^| Visual result' "$T/pc.md" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')"

# ---- the agent file
ck agent-name "name: ux-designer" "$(sed -n 2p "$AGENT")"
has agent-reads-protocol "$AGENT" 'Start every task by reading `${CLAUDE_PLUGIN_ROOT}/references/protocol.md`.'
has agent-direction-first "$AGENT" 'When `design/direction.md` does not exist'
has agent-stops-blocked "$AGENT" '`Status: blocked`'
has agent-two-rounds "$AGENT" 'At most 2 rounds'
has agent-states "$AGENT" 'empty, error, and with real data'
has agent-handover-headings "$AGENT" '`Fixed` (what comes from the direction'
has agent-severities "$AGENT" '`blocker`, `major`, `minor` or `polish`'
has agent-does-not-approve "$AGENT" 'You do not approve a screen'
has qa-reads-designer-critique "$PLUGIN/agents/qa-engineer.md" "ux-designer's second pass already wrote"
has router-lists-role "$PLUGIN/skills/run/SKILL.md" '`factory:ux-designer`'
has run-roles-order "$PLUGIN/references/run-roles.md" 'product-owner, architect, ux-designer, devops, developer'
has agent-shell-scope "$AGENT" "Your shell is the developer's"
done_
