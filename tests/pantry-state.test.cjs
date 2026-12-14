const assert = require('node:assert/strict');
const PantryModel = require('../pantry-model.js');

const data = new Map([['home-private-chef.pantry.v2', JSON.stringify([{ name: 'chicken breast', quantity: 1200, unit: 'g' }])]]);
const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
assert.deepEqual(PantryModel.load(storage), [{ name: 'chicken breast', quantity: 1200, unit: 'g', preparation: 'unknown' }]);
assert.equal(data.has('home-private-chef.pantry.v3'), false);

const raw = PantryModel.addNames([], ['chicken breast'], 1200, 'g', 'unprepared');
const both = PantryModel.addNames(raw, ['chicken breast'], 500, 'g', 'cooked');
assert.equal(both.length, 2);
assert.deepEqual(both.map(item => item.preparation), ['unprepared', 'cooked']);
assert.deepEqual(PantryModel.setAmount(both, 'chicken breast', 'cooked', 400, 'g').map(item => item.quantity), [1200, 400]);
assert.throws(() => PantryModel.setPreparation(both, 'chicken breast', 'cooked', 'unprepared'), /already exists/);
assert.equal(PantryModel.save(storage, both), true);
assert.deepEqual(PantryModel.load(storage), both);
console.log('Pantry state: migration and separate raw/cooked stock passed.');
