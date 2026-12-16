const assert = require('node:assert/strict');
const RecipeModel = require('../recipe-model.js');

const provider = {
  id: 101, title: 'Chicken rice bowl', image: 'https://img.example/bowl.jpg', servings: 2, readyInMinutes: 30,
  sourceName: 'Example Kitchen', sourceUrl: 'https://example.com/bowl', cuisines: ['Asian'],
  analyzedInstructions: [{ steps: [{ step: 'Cook the rice.' }, { step: 'Cook the chicken thoroughly.' }] }],
  extendedIngredients: [
    { name: 'chicken breasts', original: '400 g chicken breasts', measures: { metric: { amount: 400, unitShort: 'g' } } },
    { name: 'rice', original: '200 g rice', measures: { metric: { amount: 200, unitShort: 'g' } } },
    { name: 'soy sauce', original: '2 tbsp soy sauce', measures: { metric: { amount: 2, unitShort: 'tbsp' } } }
  ],
  nutrition: { nutrients: [
    { name: 'Calories', amount: 510 }, { name: 'Protein', amount: 42 },
    { name: 'Carbohydrates', amount: 48 }, { name: 'Fat', amount: 13 }
  ] }
};
const stock = [
  { name: 'chicken breast', quantity: 500, unit: 'g', preparation: 'cooked' },
  { name: 'chicken breast', quantity: 300, unit: 'g', preparation: 'unprepared' },
  { name: 'rice', quantity: 1, unit: 'kg', preparation: 'unprepared' }
];
const prefs = { excluded: ['fish', 'beef', 'pork', 'lemongrass'], minProtein: 30, servings: 2 };
const result = RecipeModel.normalizeRecipe(provider, stock, prefs);
assert.equal(RecipeModel.shoppingRecipe(provider).ingredients[0].quantity, 400);
assert.equal(RecipeModel.shoppingRecipe({ ...provider, extendedIngredients: [{ name: 'rice' }] }), null);
assert.equal(result.nutrition.protein, 42);
assert.equal(result.ingredients[0].status, 'short');
assert.equal(result.ingredients[0].shortage, 100);
assert.equal(result.ingredients[1].status, 'enough');
assert.equal(result.ingredients[2].status, 'missing');
assert.equal(RecipeModel.normalizeRecipe({ ...provider, extendedIngredients: [{ name: 'fish sauce' }] }, stock, prefs), null);
assert.equal(RecipeModel.normalizeRecipe({ ...provider, title: 'Beef and rice bowls', extendedIngredients: [{ name: 'broth', amount: 100 }, { name: 'rice', amount: 100 }] }, stock, prefs), null);
assert.equal(RecipeModel.normalizeRecipe({ ...provider, extendedIngredients: [{ name: 'chicken breast', amount: 400 }, { name: 'rice' }] }, stock, prefs), null);
assert.equal(RecipeModel.normalizeRecipe({ ...provider, nutrition: { nutrients: [{ name: 'Protein', amount: 20 }] } }, stock, prefs), null);
assert.equal(RecipeModel.normalizeRecipe({ ...provider, analyzedInstructions: [] }, stock, prefs), null);
console.log('Recipe model: protein, steps, exclusions, and pantry quantity matching passed.');
