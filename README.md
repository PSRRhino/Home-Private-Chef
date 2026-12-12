# Home Private Chef

A small browser application for planning home meals. The first feature lets you place meals on a weekly calendar and record servings and ingredients. The grocery list is the next planned feature.

## Try it

Open `index.html` in a current desktop or mobile browser. Select **Try a sample week** to see a filled plan, or **Add a meal** to create your own. Use the arrows to change weeks. Meals are saved in that browser's local storage.

## Current status

- **Real:** weekly planning, meal creation and removal, ingredient entry, sample meals, browser storage.
- **Planned:** combined grocery list, meal prep guidance, recipes, and optional AI assistance.
- **Limits:** data stays in one browser profile and is lost if that profile's site data is cleared. There is no account, sync, backend, or grocery list yet. No employer or customer data is needed.

## Verified result

See `LEARNINGS.md` for checks run on this branch. The app uses plain HTML, CSS, and JavaScript with no package installation or external service.

## Lesson

Saving ingredient names, quantities, and units with each meal makes a later grocery list possible without changing the meal planner's data format.
