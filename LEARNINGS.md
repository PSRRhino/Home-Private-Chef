# Learnings

## 2026-12-13 — Meal planning feature

- **Capability:** A browser can hold a weekly meal plan with structured ingredients without a backend.
- **Decision:** Start with a local application and make grocery list generation the next branch. AI assistance can be added after the core planning flow is useful.
- **Surprise:** Node and Python are not on this machine's command path, so the first feature uses no build step.
- **Reusable pattern:** Store a meal's day, slot, servings, and ingredient quantity/unit/name together so shopping features can reuse them.
- **Next experiment:** Combine ingredients from the selected week and let the user tick items off while shopping.

**Checks:** JavaScript syntax compiled successfully in a Node VM. A browser interaction check was attempted with local Edge headless mode, but it did not return a result; the add/save/reload journey remains unverified in a browser.

## 2026-12-13 — Grocery list feature

- **Capability:** Matching ingredient names and units can be combined across the selected week, then checked off or printed.
- **Decision:** Keep unit types separate, since converting household measures automatically could give an inaccurate shopping quantity.
- **Edge case:** Meals with no ingredients are called out beneath the list; invalid or zero quantities are excluded from aggregation.
- **Check:** JavaScript syntax compiled in a Node VM. A fixture with `100 g` and `50 g` spinach produced `150 g`, while `2 pieces` stayed separate. Browser interaction and print layout remain unverified.
- **Next experiment:** Let the user plan one prep session from their selected meals.
