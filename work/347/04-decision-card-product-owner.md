---
door: one-way
asked: decision-maker
since: 2026-11-29T22:00:00Z
options:
  - Change nothing in the protected rules
  - Write the release into the protected rule
  - Let the lead make the release
---
## Decision: Who may make the one release at the end of a run, and do we change a protected rule for it?

**Why now:** In the earlier session (ADR 0027) you chose one release per run, made by the integrator (the helper that merges finished work into the main version). But one of the protected rules (a short list of safety rules that no project setting may loosen; only you can change them) says the integrator may only merge single pieces of work. A whole run's release is not a single piece of work. Until you choose, this ticket cannot be built: the plan for the release step depends on the answer.

**Same in all options:**
- One release per run stays, as you decided: one version number, one changelog entry with every ticket of the run, one tag.
- Nothing is released without your explicit yes at the end of the run. No option changes that.
- The build work for this ticket is about the same in each option.

### Option A: Change nothing in the protected rules
- **For users:** The integrator makes the release, as you decided. The written rule still says "single pieces of work only", so what happens and what is written differ. A later safety review, or a future reader, may see the integrator doing something the rule does not allow, and stop the work to ask why.
- **Cost and time:** No extra work now.
- **Undoing it later:** Small: about an hour to write the rule down properly (Option B) when the confusion shows up. The real cost is the stop and the questions on the day someone notices.

### Option B: Write the release into the protected rule
- **For users:** The integrator makes the release, as you decided. The protected rule now says it in plain words: the integrator may merge single pieces of work, **or make the run's release after the lead has asked you and you said yes**. What happens and what is written match.
- **Cost and time:** About an hour, inside this ticket: one sentence in the rule and one test copy of it.
- **Undoing it later:** About an hour: put the old sentence back. **What this option makes lasting is that a protected rule is wider than before**; it gives the integrator one more task, always behind your yes.

### Option C: Let the lead make the release
- **For users:** The lead (the coordinator that runs the work and talks to you) makes the release itself, as it already merges the end-of-run tidy-up. No protected rule changes. **This reverses part of what you decided in ADR 0027** ("the integrator makes the release"); only you may do that.
- **Cost and time:** About half a day more before building starts: the plan and the ADR are rewritten, and the lead gets one more job at the end of each run. The step that raises the version number and sets the tag now lives in one place (the integrator); this option needs it in a second place too.
- **Undoing it later:** About a day: move the release back to the integrator and change the ADR again.

**Recommendation:** B, because it keeps what you already decided and makes the protected rule say exactly what happens, with your yes still required before every release. The architect leans the same way.
**If we're wrong:** If you later feel the integrator should not have this task, choosing C then costs about a day of rework and one more ADR change; nothing already released has to be redone.

**Want to dig deeper?** Reply with a number:
1. **Ask me** — I explain with an example or comparison until it is clear.
2. **Look it up** — `/research` writes a sourced report on the options.
3. **Show me** — `/prototype` builds a throwaway version you can look at or click through.
4. **Question me** — `/grilling` asks you questions until your own answer is clear.
