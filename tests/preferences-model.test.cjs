const assert = require('node:assert/strict');
const PreferencesModel = require('../preferences-model.js');
const data = new Map();
const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };

assert.deepEqual(PreferencesModel.load(storage), {
  cuisines: ['Indian', 'Asian', 'Fusion'],
  excluded: ['fish', 'beef', 'pork', 'lemongrass'],
  minProtein: 30,
  servings: 2,
  officeLunches: true
});
const next = PreferencesModel.validate({ cuisines: 'Indian, Thai', excluded: 'fish, pork, fish', minProtein: '40', servings: '2', officeLunches: false });
assert.deepEqual(next.excluded, ['fish', 'pork']);
assert.equal(PreferencesModel.save(storage, next), true);
assert.deepEqual(PreferencesModel.load(storage), next);
assert.throws(() => PreferencesModel.validate({ ...next, servings: 0 }), /servings/);
assert.throws(() => PreferencesModel.validate({ ...next, minProtein: -1 }), /protein/);
console.log('Meal preferences: defaults, validation, and persistence passed.');
