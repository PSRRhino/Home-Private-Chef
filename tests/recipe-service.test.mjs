import assert from 'node:assert/strict';
import { createRecipeService } from '../recipe-service.mjs';

const inventory = [{ name: 'chicken breast', quantity: 500, unit: 'g', preparation: 'unprepared' }];
const preferences = { cuisines: ['Indian', 'Asian'], excluded: ['fish', 'beef', 'pork'], minProtein: 30, servings: 2, officeLunches: true };
const mock = createRecipeService({ mock: true });
const demo = await mock.search({ inventory, preferences });
assert.equal(demo.source, 'mock');
assert(demo.recipes.length > 0);
const demoDetails = await mock.details({ ids: [900001] });
assert.equal(demoDetails.recipes[0].ingredients[0].quantity, 400);

let requested;
const provider = createRecipeService({ key: 'test-key', fetcher: async (url, options) => {
  requested = { url: String(url), options };
  return { ok: true, json: async () => ({ results: [] }) };
} });
await provider.search({ inventory, preferences });
const url = new URL(requested.url);
assert.equal(url.searchParams.get('includeIngredients'), 'chicken breast');
assert.equal(url.searchParams.get('minProtein'), '30');
assert.equal(url.searchParams.get('excludeIngredients'), 'fish,beef,pork');
assert.equal(requested.options.headers['x-api-key'], 'test-key');
assert(!requested.url.includes('test-key'));
await provider.search({ inventory: [...inventory, { name: 'rice', quantity: 1, unit: 'kg', preparation: 'unprepared' }], preferences });
assert.equal(new URL(requested.url).searchParams.get('includeIngredients'), 'chicken breast');
const sample = {
  id: 501, title: 'Chicken and rice', servings: 2, sourceName: 'Test source', sourceUrl: 'https://example.com/recipe',
  analyzedInstructions: [{ steps: [{ step: 'Cook the chicken.' }] }],
  extendedIngredients: [{ name: 'chicken breast', measures: { metric: { amount: 400, unitShort: 'g' } } }],
  nutrition: { nutrients: [{ name: 'Protein', amount: 40 }, { name: 'Calories', amount: 450 }, { name: 'Carbohydrates', amount: 42 }, { name: 'Fat', amount: 12 }] }
};
const live = createRecipeService({ key: 'test-key', fetcher: async () => ({ ok: true, json: async () => ({ results: [sample, { ...sample, id: 502, extendedIngredients: [{ name: 'fish sauce' }] }] }) }) });
const liveResult = await live.search({ inventory, preferences });
assert.equal(liveResult.source, 'spoonacular');
assert.deepEqual(liveResult.recipes.map(recipe => recipe.id), [501]);
let detailsUrl;
const detailService = createRecipeService({ key: 'test-key', fetcher: async (url, options) => {
  detailsUrl = String(url);
  assert.equal(options.headers['x-api-key'], 'test-key');
  return { ok: true, json: async () => sample };
} });
assert.equal((await detailService.details({ ids: [501] })).recipes[0].ingredients[0].quantity, 400);
assert.match(detailsUrl, /\/recipes\/501\/information/);
await assert.rejects(() => detailService.details({ ids: [0] }), /valid online recipes/);
await assert.rejects(() => createRecipeService({}).search({ inventory, preferences }), /SPOONACULAR_API_KEY/);
await assert.rejects(() => createRecipeService({ key: 'test-key', fetcher: async () => ({ ok: false, status: 402 }) }).search({ inventory, preferences }), /quota/);
console.log('Recipe service: mock, server-side key, filters, and missing-key error passed.');
