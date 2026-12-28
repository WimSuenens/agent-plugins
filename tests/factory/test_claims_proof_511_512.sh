#!/bin/bash
# #511, #512: the developer's Done list checks a document's claims against the owning file and lists them in the result; the verdict
# rule states that each criterion links a proof item of the artefact's kind, as merge-gate.sh already requires.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
DEV="$PLUGIN/agents/developer.md"
RR="$PLUGIN/references/run-roles.md"

# ---- #511
has claims-checked "$DEV" 'each such claim was read against the file that owns it'
has claims-place "$DEV" 'as indented lines under `Progress` after `Next`, headed `Claims:` (never in the Summary)'
ck claims-in-done "1" "$(sed -n '/^## Done/,$p' "$DEV" | grep -c 'headed `Claims:`')"

# ---- #512
has proof-kind-rule "$RR" 'Every criterion, in a light and in a standard verdict, links at least one proof item of the artefact'\''s kind'
ck old-rule-gone "0" "$(grep -c 'Every criterion links at least one proof item, every item' "$RR")"
done_
