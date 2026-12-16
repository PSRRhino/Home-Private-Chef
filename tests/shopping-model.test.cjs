const assert = require('node:assert/strict');
const ShoppingModel = require('../shopping-model.js');

const meals = [
  { title: 'Chicken bowls', recipeId: 7, servings: 2, ingredients: [] },
  { title: 'Chicken bowls again', recipeId: 7, servings: 1, ingredients: [] },
  { title: 'Manual rice', servings: 2, ingredients: [{ name: 'rice', quantity: 100, unit: 'g' }] }
];
const recipes = [{ id: 7, servings: 2, ingredients: [{ name: 'chicken breast', quantity: 400, unit: 'g', state: 'unprepared' }, { name: 'rice', quantity: 0.2, unit: 'kg', state: 'unprepared' }] }];
const pantry = [{ name: 'chicken breast', quantity: 0.5, unit: 'kg', preparation: 'unprepared' }, { name: 'rice', quantity: 250, unit: 'g', preparation: 'unprepared' }];
const result = ShoppingModel.calculate(meals, recipes, pantry);
assert.deepEqual(result.items.map(item => [item.name, item.required, item.have, item.shortage, item.status]), [
  ['chicken breast', 600, 500, 100, 'buy'],
  ['rice', 400, 250, 150, 'buy']
]);
const uncertain = ShoppingModel.calculate([{ title: 'Soup', ingredients: [{ name: 'lentils', quantity: 200, unit: 'g' }] }], [], [{ name: 'lentils', quantity: 300, unit: 'g', preparation: 'cooked' }]);
assert.equal(uncertain.items[0].status, 'check');
assert.equal(uncertain.items[0].shortage, 200);
assert.deepEqual(ShoppingModel.calculate([{ title: 'Missing', recipeId: 9, ingredients: [] }], [], []).unavailable, ['Missing']);
console.log('Shopping model: aggregated demand, stock deduction, and uncertain food state passed.');
