const ShoppingModel = (() => {
  const pantryModel = typeof PantryModel !== 'undefined' ? PantryModel : require('./pantry-model.js');
  const recipeModel = typeof RecipeModel !== 'undefined' ? RecipeModel : require('./recipe-model.js');
  const baseUnit = { kg: 'g', l: 'ml' };

  function baseAmount(quantity, unit) {
    const target = baseUnit[unit] || unit;
    const amount = pantryModel.convertQuantity(quantity, unit, target);
    return { amount: amount === null ? quantity : amount, unit: target };
  }

  function calculate(meals, recipes, pantry) {
    const details = new Map(recipes.map(recipe => [recipe.id, recipe]));
    const demand = new Map();
    const unavailable = [];
    for (const meal of meals) {
      const recipe = Number.isSafeInteger(meal.recipeId) ? details.get(meal.recipeId) : null;
      if (meal.recipeId && !recipe) { unavailable.push(meal.title); continue; }
      const ingredients = recipe ? recipe.ingredients.map(item => ({ ...item, quantity: item.quantity * meal.servings / recipe.servings })) : meal.ingredients || [];
      for (const item of ingredients) {
        const name = recipeModel.canonicalName(item.name);
        const quantity = Number(item.quantity);
        if (!name || !Number.isFinite(quantity) || quantity <= 0) continue;
        const state = item.state || 'unprepared';
        const converted = baseAmount(quantity, item.unit || '');
        const key = JSON.stringify([name, state, converted.unit]);
        const old = demand.get(key);
        demand.set(key, { name, state, unit: converted.unit, required: (old?.required || 0) + converted.amount });
      }
    }
    const items = [...demand.values()].map(item => {
      const matches = pantry.filter(stock => recipeModel.canonicalName(stock.name) === item.name);
      const exact = matches.filter(stock => stock.preparation === item.state);
      let have = 0;
      let uncertain = false;
      for (const stock of exact) {
        if (stock.quantity === null) { uncertain = true; continue; }
        const amount = pantryModel.convertQuantity(stock.quantity, stock.unit, item.unit);
        if (amount === null) uncertain = true;
        else have += amount;
      }
      if (matches.some(stock => stock.preparation !== item.state && (stock.quantity === null || stock.quantity > 0))) uncertain = true;
      const shortage = Math.max(0, Math.round((item.required - have) * 100) / 100);
      return { ...item, required: Math.round(item.required * 100) / 100, have: Math.round(have * 100) / 100, shortage, status: uncertain ? 'check' : shortage > 0 ? 'buy' : 'enough' };
    }).sort((a, b) => a.name.localeCompare(b.name) || a.unit.localeCompare(b.unit));
    return { items, unavailable };
  }

  return { calculate };
})();
if (typeof module !== 'undefined') module.exports = ShoppingModel;
