# Quantity pantry and online high protein recipes

## Intent

Make Home Private Chef useful in both directions: discover meal prep recipes from groceries actually on hand, then generate a grocery list for the recipes chosen for the meal plan. The user wants to maintain quantities, discover recipes from the internet, and see ingredients, cooking steps, and nutrition. They prefer Indian, Asian, and fusion food; they avoid fish, beef, and pork; high protein is a priority. Manual pantry entry is the input for this iteration; OCR is out of scope.

## Approaches considered

1. **Built-in recipe library:** reliable quantity comparison and no recipe account, but limited variety. Rejected because the user explicitly wants online discovery.
2. **TheMealDB development API:** real online recipes without a new key during development, but its free API filters one ingredient at a time and does not provide the requested nutrition detail. Not the primary source.
3. **Spoonacular API:** online ingredient search, recipe details, steps, and per-serving nutrition. Selected by the user. Requires a separate Spoonacular key and has a daily request quota. The app will not initiate paid calls or create an account for the user.

## Product behavior

1. **Pantry inventory:** Add, edit, and remove groceries with name, amount, and unit. Start with g, kg, ml, l, and pieces. Convert only compatible units. Show an amount as *unknown* if the current name-only pantry is migrated. Never treat unknown as zero or sufficient. Keep this data in browser storage, with an explicit export/import backup before relying on it as the sole inventory record.
2. **Preferences:** Store preferred cuisines, excluded foods, desired protein minimum per serving, and target servings. Initial defaults: Indian and Asian cuisines, 30 g protein per serving, 2 servings; exclude fish, beef, and pork. Chicken, eggs, and dairy are provisionally allowed because they were not excluded. Users can change all of these. Fusion means showing recipes from multiple preferred cuisines or deliberate combinations where the source supports them; do not relabel an unrelated recipe as fusion.
3. **Online suggestions:** On user action, send pantry ingredient names and search preferences to Spoonacular through the existing local server, with `SPOONACULAR_API_KEY` in the server environment. Fetch candidate recipes and details. Show only recipes with ingredient amounts, steps, and nutrition values. Screen excluded foods in recipe ingredients and source metadata. Rank results using available pantry amounts, protein per serving, and cuisine preference. Clearly separate *enough on hand*, *not enough*, and *amount unknown*. Show missing quantities and link to the original recipe. Treat provider nutrition as estimates and display the source and per-serving basis.
4. **Planning and shopping:** Allow a selected online recipe to be added to the existing weekly meal prep plan. Aggregate ingredients across chosen recipes, compare the total demand with pantry quantities once, and put only deficits on the grocery list when recipe and pantry units are comparable. If units cannot be compared, show a review-needed line instead of silently buying zero or double-counting. Planning alone does not deduct pantry stock; a later explicit cooked/used action can do that. Keep both paths visible: *What can I cook from my pantry?* and *What should I buy for my plan?*
5. **Failure handling:** Empty pantry, unknown quantities, missing API key, quota exhaustion, incomplete recipe data, and network errors get clear messages. No synthetic recipe is presented as an internet result. Existing text entry and weekly planning continue to work without the recipe key. OCR work is paused for this iteration.

## Branch sequence and acceptance checks

1. `feature/quantity-pantry`: migrate existing names safely, enter/edit quantities, and persist them. Check migration, unit conversion, invalid amounts, and reload.
2. `feature/pantry-backup`: export and import a pantry backup. Check round-trip, invalid file handling, and safe merge or replace confirmation.
3. `feature/meal-preferences`: save and edit cuisines, exclusions, protein target, and servings. Check that defaults and changes persist.
4. `feature/online-recipes`: connect Spoonacular, display real recipes with steps, ingredient amounts, nutrition, and source links; rank and screen results against pantry and preferences. Use mock provider responses for development and error-path checks; test a real call only after the user supplies a key and authorizes any potential API usage.
5. `feature/recipe-to-plan`: send a chosen recipe to the weekly plan and calculate shopping deficits, with explicit review for incomparable units.

## Constraints and evidence

- No OpenAI key is required for these branches. API keys stay server-side; do not commit them.
- Browser storage is device/profile-specific. Export/import is necessary for a useful pantry backup; account sync is outside this iteration.
- Recipe ingredient names and units can be inconsistent. The app must be honest when a comparison is uncertain. Exclusion screening is a preference filter, not an allergy guarantee.
- Spoonacular documents ingredient-based search, recipe information with instructions, nutrition per serving, and a free on-site plan with a quota. Sources: https://spoonacular.com/food-api/docs and https://spoonacular.com/food-api/pricing . TheMealDB API limitations: https://www.themealdb.com/api.php .
