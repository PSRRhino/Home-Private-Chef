const assert = require('node:assert/strict');
const PantryModel = require('../pantry-model.js');

function memory(initial = {}, failWrite = false) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: key => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => { if (failWrite) throw new Error('Storage full'); data.set(key, value); }
  };
}

const old = memory({ 'home-private-chef.pantry.v1': JSON.stringify(['Tomatoes', 'rice', 'tomatoes']) });
assert.deepEqual(PantryModel.load(old), [
  { name: 'tomato', quantity: null, unit: '', preparation: 'unknown' },
  { name: 'rice', quantity: null, unit: '', preparation: 'unknown' }
]);
assert.equal(old.getItem('home-private-chef.pantry.v3'), null);
assert.deepEqual(PantryModel.load(memory({ 'home-private-chef.pantry.v1': '["rice"]', 'home-private-chef.pantry.v2': '[]' })), []);
assert.equal(PantryModel.validQuantity('0', 'pieces'), 0);
assert.equal(PantryModel.validQuantity('', ''), null);
for (const [amount, unit] of [['-1', 'g'], ['abc', 'g'], ['2', 'cups'], ['2', '']]) {
  assert.throws(() => PantryModel.validQuantity(amount, unit));
}
const saved = [{ name: 'rice', quantity: 1, unit: 'kg', preparation: 'unprepared' }];
const store = memory();
assert.equal(PantryModel.save(store, saved), true);
assert.deepEqual(PantryModel.load(store), saved);
assert.equal(PantryModel.save(memory({}, true), saved), false);
assert.deepEqual(PantryModel.parseNames('2 kg Rice, tomatoes; rice'), ['rice', 'tomato']);
const inventory = [{ name: 'rice', quantity: null, unit: '', preparation: 'unknown' }];
assert.deepEqual(PantryModel.addNames(inventory, ['rice'], 2, 'kg'), [{ name: 'rice', quantity: 2, unit: 'kg', preparation: 'unknown' }]);
assert.deepEqual(PantryModel.addNames(inventory, ['tomato', 'egg'], null, ''), [
  { name: 'rice', quantity: null, unit: '', preparation: 'unknown' },
  { name: 'tomato', quantity: null, unit: '', preparation: 'unknown' },
  { name: 'egg', quantity: null, unit: '', preparation: 'unknown' }
]);
assert.deepEqual(PantryModel.setAmount(inventory, 'rice', 'unknown', 0, 'g'), [{ name: 'rice', quantity: 0, unit: 'g', preparation: 'unknown' }]);
assert.deepEqual(inventory, [{ name: 'rice', quantity: null, unit: '', preparation: 'unknown' }]);
assert.equal(PantryModel.convertQuantity(1, 'kg', 'g'), 1000);
assert.equal(PantryModel.convertQuantity(500, 'ml', 'l'), 0.5);
assert.equal(PantryModel.convertQuantity(2, 'pieces', 'g'), null);
assert.equal(PantryModel.convertQuantity(null, 'g', 'kg'), null);
console.log('Pantry model: migration, quantity validation, reload, and write failure passed.');
