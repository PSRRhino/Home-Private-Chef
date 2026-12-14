const recipeButton = document.querySelector('#find-online-recipes');
const recipeStatus = document.querySelector('#recipe-status');
const recipeResults = document.querySelector('#online-recipe-results');
let recipeMode = 'checking';

function recipeElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function showRecipes(recipes) {
  recipeResults.replaceChildren();
  for (const recipe of recipes) {
    const card = recipeElement('article', 'idea-card online-recipe-card');
    card.append(recipeElement('h4', '', recipe.title));
    card.append(recipeElement('p', 'idea-count', `${recipe.nutrition.protein} g protein per serving · ${recipe.servings} servings${recipe.readyMinutes ? ` · ${recipe.readyMinutes} min` : ''}`));
    card.append(recipeElement('p', '', `Estimated per serving: ${recipe.nutrition.calories} kcal · ${recipe.nutrition.carbs} g carbs · ${recipe.nutrition.fat} g fat`));
    if (recipe.sourceUrl) {
      const link = recipeElement('a', 'recipe-source', `Original recipe: ${recipe.sourceName}`);
      link.href = recipe.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      card.append(link);
    } else card.append(recipeElement('p', 'recipe-source', 'Synthetic demo recipe'));
    card.append(recipeElement('h5', '', 'Ingredients'));
    const ingredients = recipeElement('ul', 'recipe-ingredients');
    for (const item of recipe.ingredients) {
      const amount = item.required === null ? 'amount unclear' : `${item.required} ${item.unit || 'units'}`;
      const note = item.status === 'enough' ? 'enough on hand' : item.status === 'short' ? `need ${item.shortage} ${item.unit} more` : item.status === 'check' ? 'check amount or food state' : 'missing';
      ingredients.append(recipeElement('li', `recipe-${item.status}`, `${amount} ${item.display} — ${note}`));
    }
    card.append(ingredients, recipeElement('h5', '', 'Steps'));
    const steps = recipeElement('ol', 'recipe-steps');
    recipe.steps.forEach(step => steps.append(recipeElement('li', '', step)));
    card.append(steps);
    recipeResults.append(card);
  }
}

recipeButton.addEventListener('click', async () => {
  const inventory = PantryModel.load(localStorage);
  if (!inventory.some(item => item.quantity === null || item.quantity > 0)) { recipeStatus.textContent = 'Add groceries to your pantry first.'; return; }
  recipeButton.disabled = true;
  recipeResults.replaceChildren();
  recipeStatus.textContent = 'Finding recipes for your pantry and preferences…';
  try {
    const response = await fetch('/api/recipes/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ inventory, preferences: PreferencesModel.load(localStorage) }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Recipe search failed.');
    if (!result.recipes?.length) { recipeStatus.textContent = 'No recipes with complete steps and nutrition matched. Adjust your preferences or pantry and search again.'; return; }
    recipeStatus.textContent = result.source === 'mock' ? 'Synthetic demo recipes. These are not internet results.' : 'Online recipes matched to your pantry. Nutrition is estimated; check ingredients and food labels.';
    showRecipes(result.recipes);
  } catch (error) { recipeStatus.textContent = error.message || 'Recipe search failed.'; }
  finally { recipeButton.disabled = !['ready', 'mock'].includes(recipeMode); }
});

async function checkRecipeService() {
  if (location.protocol !== 'http:') { recipeMode = 'file'; recipeStatus.textContent = 'Open the local server to search online recipes.'; return; }
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    if (!response.ok) throw new Error('Recipe service unavailable.');
    recipeMode = (await response.json()).recipeMode || 'unavailable';
    recipeButton.disabled = !['ready', 'mock'].includes(recipeMode);
    recipeStatus.textContent = recipeMode === 'ready' ? 'Search online recipes using your saved pantry and preferences.' : recipeMode === 'mock' ? 'Demo mode: searches return synthetic recipes.' : 'Set SPOONACULAR_API_KEY in the local server environment to search online recipes.';
  } catch { recipeMode = 'unavailable'; recipeStatus.textContent = 'The local recipe service is unavailable.'; }
}

document.addEventListener('preferences-changed', () => { recipeResults.replaceChildren(); recipeStatus.textContent = 'Preferences changed. Search again to refresh recipes.'; });
document.addEventListener('pantry-changed', () => { recipeResults.replaceChildren(); recipeStatus.textContent = 'Pantry changed. Search again to refresh recipes.'; });
checkRecipeService();
