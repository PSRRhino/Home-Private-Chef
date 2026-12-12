# Home Private Chef

A small browser application for planning home meals, preparing a grocery list, and tracking prep jobs.

## Try it

Open `index.html` in a current desktop or mobile browser. Select **Try a sample week** to see a filled plan, or **Add a meal** to create your own. Use the arrows to change weeks. The grocery list below the plan combines ingredients for the selected week. Tick off items as you shop, or select **Print list**. Add prep tasks below the grocery list, optionally tying each task to a planned meal. Meals, shopping progress, and prep tasks are saved in that browser's local storage.

## Current status

- **Real:** weekly planning, meal creation and removal, ingredient entry, combined grocery list, shopping checkboxes, print view, prep task checklist, sample meals, browser storage.
- **Planned:** recipes and optional AI assistance to suggest plans or prep jobs.
- **Limits:** data stays in one browser profile and is lost if that profile's site data is cleared. There is no account, sync, or backend. Ingredient names must match after case and surrounding spaces are removed to combine; different units stay separate. No employer or customer data is needed.

## Verified result

See `LEARNINGS.md` for checks run on this branch. The app uses plain HTML, CSS, and JavaScript with no package installation or external service.

## Lesson

Saving ingredient names, quantities, and units with each meal lets the grocery list combine repeated ingredients. A changed quantity makes a new checklist item so an old tick does not falsely mark it as bought.

Prep tasks are user-written, since meal names and ingredients alone do not tell the app what cooking steps are safe or useful to do ahead.
