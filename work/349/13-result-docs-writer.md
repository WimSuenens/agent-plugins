# Result: docs-writer — 349
Status: done
Abnormality: none
Progress:
  Done: rework brief checked (author WimSuenens, marker docs-writer 2, issue #400); finding 1 fixed (reference line 9 comma); finding 2 fixed (fingerprints recomputed at the head with developer rework 4a5ca5d; start-gate.sh added to the Release line; refusals bullet added) (272437c); role file unchanged in this round
  Next: none. QA and security re-verify. Any further plugin change needs the fingerprints recomputed again.
Summary:
- Finding 1: docs/factory/reference.md line 9 reads "…and the release), three from 3.15.0 …and three from 3.16.0", as T18 gives.
- Finding 2: CHANGELOG.md 3.16.0 fingerprints recomputed (2026-11-30): standard `ed48b17591164727acc2106fd4ea959175183408b50f51a9e5acbdf8838cb70b`, tooling `0bdbc2fa15792a9364f63756c9d20f27f778471d967ba3fa79a312cee09cf8ec`.
- The entry's Release line names `scripts/start-gate.sh` as changed tooling; a new bullet states the malformed-board refusals (exit 2, names the ticket, never the value).
- Checks: `bash tests/factory/test_items_349.sh` 163 of 163; `bash tests/run.sh` ALL PASSED with 21 named skips and no failure; link check unchanged (two site-route examples also on main).
- Not run: no install, deploy or tracker step; no push, tag or remote touched.
Artifacts: CHANGELOG.md, docs/factory/reference.md
Decisions:
- Fingerprints taken at the head with the developer's rework (4a5ca5d), not at the first round's head / rejected keeping the first values, which the ac19 check rejects / one line to undo.
Open questions:
- The fingerprints go stale on any further change under plugins/factory/; recompute and amend the 3.16.0 entry's last line after QA and security.
Missing: none
