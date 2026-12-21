# Home Private Chef — outcome evaluation baseline

**Scope:** Current prototype on `feature/recipe-to-plan` (the default branch as observed during this documentation update). This is a starting assessment, **not** a fresh executable test run.

**Outcome:** Track household pantry quantities, discover suitable high-protein online recipes, plan meals, and generate a reviewable grocery deficit list.

**Decision:** **Improve** — the core application is implemented, but real-service/browser acceptance and backup remain incomplete.

## Acceptance checks

| ID | Criterion | Method / input | Expected | Observed evidence | Status |
| --- | --- | --- | --- | --- | --- |
| EV-01 | Pantry records remain accurate and persisted | Run `tests/pantry-model.test.cjs` and browser add/edit/reload | Separate raw/cooked amounts, unknown values and reload survive | Source and synthetic tests exist; **not re-executed for this evaluation** | Not run |
| EV-02 | Online recipe discovery considers pantry and user preferences | Synthetic service tests, authorized live service integration and UI trial | Relevant ingredient coverage, protein/exclusion filters, correct origin labels | `recipe-service.mjs` currently passes `names[0]` as `includeIngredients`; real Spoonacular integration not verified | Not run |
| EV-03 | Weekly planning yields trustworthy shopping deficits | Run `tests/shopping-model.test.cjs` plus browser plan → calculate with known/unknown stocks | Sum demand, subtract compatible stock once, flag uncertainty clearly | Calculation code and tests exist; unknown/incompatible quantities still need stricter review behavior | Not run |
| EV-04 | Household data can be backed up and restored | Export, clear local storage, import and compare data | Pantry/preferences can be restored | Feature `feature/pantry-backup` planned in approved design, not present in the inspected tree | Blocked |
| EV-05 | Mobile and keyboard use of main journey | Manual browser exercise per `docs/UI_GUIDELINES.md` | Responsive, labeled, keyboard operable and clearly announced errors | No fresh browser-level run made during this documentation change | Not run |

## Risk, limits and follow-through

- Real Spoonacular and OpenAI calls require an authorized API key and separate approval; mock responses do **not** validate the live provider.
- Local storage is scoped to browser profile and origin. Do not rely on it as sole authoritative household inventory until export/import is tested.
- Ingredient names, units, food states and provider nutritional values require user review. Food exclusion is **not** an allergy safety guarantee.
- This document sets the evaluation baseline; add dated test evidence, commands and observed results before changing any status to Pass.
- **Next improvement:** strengthen recipe discovery, uncertain shopping calculations, and backups; then run acceptance checks and record outcomes. Preserve the existing architecture and mock tests.
