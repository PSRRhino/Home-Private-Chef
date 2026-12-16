const RecipeModel = (() => {
  const pantryModel = typeof PantryModel !== 'undefined' ? PantryModel : require('./pantry-model.js');
  const unitNames = { g: 'g', gram: 'g', grams: 'g', kg: 'kg', kilogram: 'kg', kilograms: 'kg', ml: 'ml', milliliter: 'ml', milliliters: 'ml', l: 'l', liter: 'l', liters: 'l', piece: 'pieces', pieces: 'pieces' };

  function canonicalName(value) {
    let name = String(value || '').toLowerCase().replace(/\b(?:fresh|boneless|skinless|raw|cooked|grilled|chopped|diced)\b/g, '').replace(/\s+/g, ' ').trim();
    if (/\bchicken breasts?\b/.test(name)) name = 'chicken breast';
    if (/\bbasmati rice\b/.test(name)) name = 'rice';
    if (/\bedamame soybeans\b/.test(name)) name = 'edamame';
    return pantryModel.normalizeName(name);
  }

  function forbidden(recipe, excluded) {
    const text = [recipe.title || '', recipe.summary || '', ...(recipe.extendedIngredients || []).map(item => `${item.name || ''} ${item.originalName || ''} ${item.original || ''}`)].join(' ').toLowerCase();
    return excluded.some(raw => {
      const word = String(raw).toLowerCase().trim();
      if (!word) return false;
      if (word === 'fish') return /\b(?:fish|salmon|tuna|shrimp|prawns?|anchov(?:y|ies)|oysters?|crab|cod|sardines?)\b/.test(text);
      if (word === 'beef') return /\b(?:beef|veal|steak)\b/.test(text);
      if (word === 'pork') return /\b(?:pork|bacon|ham|pancetta|lard)\b/.test(text);
      return text.includes(word);
    });
  }

  function safeUrl(value) {
    try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
    catch { return ''; }
  }

  function normalizeRecipe(raw, inventory, preferences) {
    if (!raw || !Number.isInteger(raw.id) || !raw.title || !Array.isArray(raw.extendedIngredients) || !raw.extendedIngredients.length) return null;
    if (forbidden(raw, preferences.excluded || [])) return null;
    const steps = (raw.analyzedInstructions || []).flatMap(group => group.steps || []).map(step => String(step.step || '').replace(/<[^>]*>/g, '').trim()).filter(Boolean);
    if (!steps.length) return null;
    const nutrient = name => Number(raw.nutrition?.nutrients?.find(item => item.name === name)?.amount);
    const nutrition = { calories: nutrient('Calories'), protein: nutrient('Protein'), carbs: nutrient('Carbohydrates'), fat: nutrient('Fat') };
    if (Object.values(nutrition).some(value => !Number.isFinite(value)) || nutrition.protein < preferences.minProtein) return null;
    const baseServings = Number(raw.servings);
    if (!Number.isFinite(baseServings) || baseServings <= 0) return null;
    const servings = Number(preferences.servings) || baseServings;
    const ingredients = raw.extendedIngredients.map(item => {
      const display = String(item.originalName || item.name || '').trim();
      const name = canonicalName(item.name || display);
      const metric = item.measures?.metric;
      const amount = Number(metric?.amount ?? item.amount);
      const unit = unitNames[String(metric?.unitShort || item.unit || '').toLowerCase()] || String(metric?.unitShort || item.unit || '').toLowerCase();
      const required = Number.isFinite(amount) && amount > 0 ? Math.round(amount * servings / baseServings * 100) / 100 : null;
      const cooked = /\b(?:cooked|grilled|roasted|leftover)\b/i.test(`${item.original || ''} ${item.originalName || ''} ${item.name || ''}`);
      const state = cooked ? 'cooked' : 'unprepared';
      const exact = inventory.find(stock => canonicalName(stock.name) === name && stock.preparation === state);
      const uncertain = inventory.some(stock => canonicalName(stock.name) === name);
      let status = 'missing';
      let shortage = required;
      if (exact) {
        const have = pantryModel.convertQuantity(exact.quantity, exact.unit, unit);
        if (required === null || have === null) { status = 'check'; shortage = null; }
        else if (have >= required) { status = 'enough'; shortage = 0; }
        else { status = 'short'; shortage = Math.round((required - have) * 100) / 100; }
      } else if (uncertain) { status = 'check'; shortage = null; }
      return { name, display, required, unit, state, status, shortage };
    });
    if (ingredients.some(item => !item.name || item.required === null)) return null;
    return {
      id: raw.id, title: String(raw.title).slice(0, 120), image: safeUrl(raw.image),
      sourceName: String(raw.sourceName || 'Original recipe'), sourceUrl: safeUrl(raw.sourceUrl || raw.spoonacularSourceUrl),
      baseServings, servings, readyMinutes: Number(raw.readyInMinutes) || null,
      cuisines: Array.isArray(raw.cuisines) ? raw.cuisines.filter(value => typeof value === 'string').slice(0, 8) : [],
      steps, nutrition, ingredients
    };
  }

  function shoppingRecipe(raw) {
    if (!raw || !Number.isInteger(raw.id) || !Array.isArray(raw.extendedIngredients) || !raw.extendedIngredients.length || !Number.isFinite(Number(raw.servings)) || Number(raw.servings) <= 0) return null;
    const ingredients = raw.extendedIngredients.map(item => {
      const name = canonicalName(item.name || item.originalName);
      const metric = item.measures?.metric;
      const amount = Number(metric?.amount ?? item.amount);
      const unit = unitNames[String(metric?.unitShort || item.unit || '').toLowerCase()] || String(metric?.unitShort || item.unit || '').toLowerCase();
      const state = /\b(?:cooked|grilled|roasted|leftover)\b/i.test(`${item.original || ''} ${item.originalName || ''} ${item.name || ''}`) ? 'cooked' : 'unprepared';
      return { name, quantity: amount, unit, state };
    });
    if (ingredients.some(item => !item.name || !Number.isFinite(item.quantity) || item.quantity <= 0)) return null;
    return { id: raw.id, servings: Number(raw.servings), ingredients };
  }

  return { normalizeRecipe, shoppingRecipe, canonicalName };
})();

if (typeof module !== 'undefined') module.exports = RecipeModel;
