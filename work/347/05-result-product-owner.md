# Result: product-owner — 347
Status: needs-decision
Abnormality: none
Progress:
  Done: brief #353 checked (author and marker match); result started (d8ff909); decision card and role-file note (this commit)
  Next: on the person's choice, the lead records it on #347 and the architect sets ADR 0027 to accepted (with C, amends decision 2 first)
Summary:
- Card for the person: who may make the run's one release, and is a protected rule (fence F6) changed for it.
- Options A (no text change), B (the fenced integrator line names the run's release), C (the lead cuts it; reopens ADR 0027 decision 2, stated as the person's to choose).
- Shared ground above the options: one release per run and the person's yes before every release (F1) hold in all three.
- Recommendation B, same as the architect's leaning: keeps the person's decision and makes the fence say what happens.
- B's undo is about an hour; the card says the lasting part is the wider protected rule, not the edit.
- Time figures (A none, B about an hour, C about half a day, C undo about a day) are my estimates from the architect's qualitative costs.
Artifacts: docs/agents/roles/product-owner.md
Decisions: none
Open questions:
- Architect: confirm the card's time figures (B about an hour; C about half a day before building, about a day to undo) before the lead posts it.
- Lead/architect: with B, the release role task is a sub-issue of the run ticket, which protocol *Messages* does not name; decide whether one more sentence in *Messages* is needed (moves the protocol-minus-tests fixture). Left out of the card as mechanism.
Decision card: work/347/04-decision-card-product-owner.md
