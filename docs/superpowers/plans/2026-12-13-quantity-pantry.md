# Quantity Pantry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Save a grocery name with an exact available quantity and unit, while retaining existing name-only pantry entries as amount unknown.

**Architecture:** Add a pure pantry model for validation and v1-to-v2 migration. The existing pantry UI will add one item with optional quantity, show editable quantity controls for each saved item, and continue passing names to the current meal idea features.

**Tech Stack:** Plain browser JavaScript, localStorage, existing HTML/CSS, Node-compatible model tests using VS Code's bundled runtime.

**Spec:** `docs/superpowers/specs/2026-12-13-quantity-pantry-online-recipes-design.md` (first branch only).

## Global Constraints

- One user-visible feature on `feature/quantity-pantry`; no OCR work or paid API calls.
- Use g, kg, ml, l, and pieces. Do not equate incompatible units or unknown quantity with sufficient stock.
- Keep the v1 storage key intact; save v2 separately. Local pantry data stays in browser storage.

## Review Focus

- An existing name-only pantry must migrate to unknown quantity, not zero.
- A zero quantity must remain valid and must not count as available stock.
- A failed localStorage write must not erase the in-memory pantry or old v1 data.
- Existing voice/document/photo text imports must still be addable as names with unknown amounts.
- Existing meal ideas and AI suggestion requests must still receive ingredient names, not inventory objects.

---

### Task 1: Inventory model

**Files:** Create `pantry-model.js`, `tests/pantry-model.test.cjs`; modify `index.html` and `server.mjs` to load/serve the model.

**Interfaces:** `PantryModel.load(storage)` returns a normalized array of `{name, quantity, unit}`; `PantryModel.parseNames(text)` returns unique names; `PantryModel.validQuantity(value, unit)` returns a number or `null` for blank, throwing on invalid input; `PantryModel.save(storage, items)` writes v2 and returns success.

- [x] Write model tests for v1 migration, v2 reload, empty v2 precedence, valid zero, invalid negative/NaN/unit, deduplication, and failed write.
- [x] Run tests and observe failure because the module is absent.
- [x] Implement the smallest model and wire it into browser/server script lists.
- [x] Run model tests and syntax checks; expect all pass.
- [x] Commit model and tests in the feature branch.

### Task 2: Quantity editing UI

**Files:** Modify `pantry.js`, `index.html`, `styles.css`, `README.md`, `LEARNINGS.md`.

**Interfaces:** UI reads/writes `PantryModel` records. The existing multiline text box adds names; optional quantity+unit inputs apply only when exactly one name is entered. Each saved item has inline edit controls. `rankedIdeas` and `/api/suggest` receive names of entries with unknown or positive amount, excluding zero.

- [x] Write a failing focused model/UI test for adding quantity, editing it, rejecting invalid input, and keeping name-only entries unknown.
- [x] Run it and observe failure.
- [x] Add form controls and edit flow. Show quantity or “amount unknown” beside every item. Keep existing meal idea and AI name flow working.
- [x] Run focused tests, syntax checks, and a static HTML reference check. Update usage docs and learning note.
- [x] Commit the feature branch.
