# Home Private Chef — outcome evaluation baseline

**Created:** 2026-12-16  
**Scope:** Current prototype in `feature/recipe-to-plan` (baseline for future feature acceptance)  
**Audience:** Household cook planning meals and groceries  
**Decision:** **Improve** — the primary workflows have documented implementation and synthetic tests, but live-provider and complete browser end-to-end behavior remain unverified.

This file records the evidence boundary from the repository audit. It does **not** claim tests were executed in this documentation-only change.

## Acceptance checks

| ID | Criterion | Method / expected behavior | Observed evidence | Status |
| --- | --- | --- | --- | --- |
| EV-01 | Maintain stock amounts and preparation state | Enter/edit 0 and positive quantities; reload without silent conversion | Pantry model and UI test fixtures exist; `LEARNINGS.md` reports earlier synthetic checks | Not run |
| EV-02 | Discover suitable high-protein online recipes using available pantry | More than one pantry ingredient influences discovery; correct preferences, steps, nutrition and excluded-food handling | `recipe-service.mjs` currently sends only `names[0]` as `includeIngredients`; live Spoonacular request not verified | Fail |
| EV-03 | Calculate weekly grocery deficits conservatively | Aggregate repeated meal demand, deduct compatible stock once, mark unknown/incompatible quantities for review | `shopping-model.js` and synthetic fixture exist; incomplete stock can still produce numeric shortage marked `check` | Not run |
| EV-04 | Preserve household inventory through backup | Export and restore pantry/preferences with validation; no unintended overwrite | Export/import not implemented; data is stored in one browser profile | Fail |
| EV-05 | Demonstrate the complete main journey | Browser: pantry → online recipe → plan → deficit list → reload; include failure state | Real provider and browser walkthrough not recorded as executed | Not run |
| EV-06 | Follow UI guidance when changing screens | Inspect responsive layout, labels, focus, errors and empty states against `UI_GUIDELINES.md` | UI guidance added; no UI implementation changed by this branch | Not run |

**Status key:** Pass = executed and observed; Fail = existing implementation fails documented criterion; Not run = not checked in this evaluation; Blocked = prevented by explicit dependency. Earlier test claims in `LEARNINGS.md` are historical evidence, not tests rerun here.

## Known limitations and risks

- No live Spoonacular or OpenAI service verification; mock behavior is not a substitute.
- No complete real-browser interaction check for responsive, keyboard and screen-reader behavior.
- Recipe filter is not an allergy-safety guarantee; nutrition is provider-estimated.
- Browser storage is device/profile specific; no export/import or account sync currently.
- Current branch has no established release/production-readiness claim.

## Decision and next steps

- **Improve.** Fix multi-ingredient discovery and conservative shopping uncertainty, implement backup, then verify all affected unit/UI tests and run one complete browser journey in approved mock mode. Real provider checks require separate authorization.
- Treat this evaluation as a living log: record test inputs, date, exact observed results and evidence links. Never upgrade a status solely because code or a test fixture exists.
