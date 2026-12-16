import RecipeModel from './recipe-model.js';
import PantryModel from './pantry-model.js';
import PreferencesModel from './preferences-model.js';

const demoRecipe = {
  id: 900001, title: 'Demo ginger chicken rice bowls', servings: 2, readyInMinutes: 35,
  sourceName: 'Synthetic demo', sourceUrl: '', cuisines: ['Asian'],
  analyzedInstructions: [{ steps: [{ step: 'Cook the rice.' }, { step: 'Cook the chicken until fully cooked, then add ginger and vegetables.' }] }],
  extendedIngredients: [
    { name: 'chicken breast', original: '400 g chicken breast', measures: { metric: { amount: 400, unitShort: 'g' } } },
    { name: 'rice', original: '200 g rice', measures: { metric: { amount: 200, unitShort: 'g' } } },
    { name: 'ginger', original: '20 g ginger', measures: { metric: { amount: 20, unitShort: 'g' } } }
  ],
  nutrition: { nutrients: [
    { name: 'Calories', amount: 520 }, { name: 'Protein', amount: 42 },
    { name: 'Carbohydrates', amount: 55 }, { name: 'Fat', amount: 12 }
  ] }
};

function cleanInventory(raw) {
  if (!Array.isArray(raw)) throw new Error('Add groceries to your pantry first.');
  return raw.slice(0, 100).flatMap(item => {
    if (!item || typeof item.name !== 'string') return [];
    const name = PantryModel.normalizeName(item.name);
    if (!name) return [];
    const preparation = ['unknown', 'unprepared', 'cooked'].includes(item.preparation) ? item.preparation : 'unknown';
    try {
      const quantity = PantryModel.validQuantity(item.quantity, item.unit);
      return [{ name, quantity, unit: quantity === null ? '' : item.unit, preparation }];
    } catch { return []; }
  });
}

export function createRecipeService({ mock = false, key = process.env.SPOONACULAR_API_KEY, fetcher = fetch } = {}) {
  async function details(payload) {
    const ids = payload?.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 8 || ids.some(id => !Number.isSafeInteger(id) || id <= 0)) throw new Error('Choose between 1 and 8 valid online recipes.');
    if (!mock && !key?.trim()) throw Object.assign(new Error('Set SPOONACULAR_API_KEY in the local server environment to calculate online recipe groceries.'), { status: 503 });
    const recipes = [];
    for (const id of [...new Set(ids)]) {
      let raw;
      if (mock) {
        if (id !== demoRecipe.id) throw new Error('That demo recipe is unavailable.');
        raw = demoRecipe;
      } else {
        const url = new URL(`https://api.spoonacular.com/recipes/${id}/information`);
        url.searchParams.set('includeNutrition', 'false');
        const response = await fetcher(url, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(30_000) });
        if (response.status === 402 || response.status === 429) throw Object.assign(new Error('Recipe service quota or rate limit reached. Try again later.'), { status: 429 });
        if (!response.ok) throw Object.assign(new Error(`Recipe service returned HTTP ${response.status}.`), { status: 502 });
        raw = await response.json();
      }
      const recipe = RecipeModel.shoppingRecipe(raw);
      if (!recipe || recipe.id !== id) throw new Error(`Recipe ${id} has incomplete ingredient amounts.`);
      recipes.push(recipe);
    }
    return { source: mock ? 'mock' : 'spoonacular', recipes };
  }
  async function search(payload) {
    const inventory = cleanInventory(payload?.inventory);
    const preferences = PreferencesModel.validate(payload?.preferences);
    if (!inventory.some(item => item.quantity === null || item.quantity > 0)) throw new Error('Add at least one grocery with stock or an unknown amount first.');
    let rawRecipes;
    if (mock) rawRecipes = [demoRecipe];
    else {
      if (!key?.trim()) throw Object.assign(new Error('Set SPOONACULAR_API_KEY in the local server environment to search online recipes.'), { status: 503 });
      const url = new URL('https://api.spoonacular.com/recipes/complexSearch');
      const params = url.searchParams;
      const names = [...new Set(inventory.filter(item => item.quantity === null || item.quantity > 0).map(item => item.name))];
      params.set('includeIngredients', names[0]);
      params.set('excludeIngredients', preferences.excluded.join(','));
      const cuisines = preferences.cuisines.filter(value => value.toLowerCase() !== 'fusion');
      if (cuisines.length) params.set('cuisine', cuisines.join(','));
      params.set('minProtein', String(preferences.minProtein));
      params.set('instructionsRequired', 'true');
      params.set('addRecipeInformation', 'true');
      params.set('addRecipeInstructions', 'true');
      params.set('addRecipeNutrition', 'true');
      params.set('sort', 'max-used-ingredients');
      params.set('number', '12');
      const response = await fetcher(url, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(30_000) });
      if (response.status === 402 || response.status === 429) throw Object.assign(new Error('Recipe service quota or rate limit reached. Try again later.'), { status: 429 });
      if (!response.ok) throw Object.assign(new Error(`Recipe service returned HTTP ${response.status}. Check the Spoonacular key and service status.`), { status: 502 });
      const body = await response.json();
      rawRecipes = Array.isArray(body.results) ? body.results : [];
    }
    const recipes = rawRecipes.map(raw => RecipeModel.normalizeRecipe(raw, inventory, preferences))
      .filter(recipe => recipe && (mock || recipe.sourceUrl) && recipe.ingredients.some(item => item.status !== 'missing'))
      .sort((a, b) => b.ingredients.filter(item => item.status === 'enough').length - a.ingredients.filter(item => item.status === 'enough').length || b.nutrition.protein - a.nutrition.protein)
      .slice(0, 6);
    return { source: mock ? 'mock' : 'spoonacular', recipes };
  }

  return { search, details };
}
