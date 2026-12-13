const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const PantryModel = require('../pantry-model.js');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
for (const id of ['pantry-form', 'pantry-input', 'pantry-quantity', 'pantry-unit', 'pantry-items', 'pantry-error']) {
  assert(html.includes(`id="${id}"`), `Missing #${id} in the app`);
}
assert(html.indexOf('src="pantry-model.js"') < html.indexOf('src="pantry.js"'));

class Element {
  constructor(tag = 'div') { this.tag = tag; this.children = []; this.listeners = {}; this.value = ''; this.textContent = ''; this.hidden = false; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  setAttribute() {}
  focus() {}
  click() { this.listeners.click?.(); }
}

const elements = new Map();
const document = {
  querySelector(selector) { if (!elements.has(selector)) elements.set(selector, new Element()); return elements.get(selector); },
  createElement(tag) { return new Element(tag); }
};
const data = new Map([['home-private-chef.pantry.v1', '["rice"]']]);
const localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
const script = fs.readFileSync(require.resolve('../pantry.js'), 'utf8').split('const voiceButton =')[0];
vm.runInNewContext(script, { document, localStorage, PantryModel, fetch: () => { throw new Error('Unexpected API call'); } });

const items = elements.get('#pantry-items');
assert.equal(items.children[0].children[1].textContent, 'amount unknown');
elements.get('#pantry-input').value = 'rice';
elements.get('#pantry-quantity').value = '2';
elements.get('#pantry-unit').value = 'kg';
elements.get('#pantry-form').listeners.submit({ preventDefault() {} });
assert.deepEqual(JSON.parse(data.get('home-private-chef.pantry.v2')), [{ name: 'rice', quantity: 2, unit: 'kg' }]);
assert.equal(items.children[0].children[1].textContent, '2 kg');

const chip = items.children[0];
chip.children[2].click();
const editor = chip.children[3];
editor.children[0].value = '0';
editor.children[1].value = 'g';
editor.children[2].click();
assert.deepEqual(JSON.parse(data.get('home-private-chef.pantry.v2')), [{ name: 'rice', quantity: 0, unit: 'g' }]);
assert.match(elements.get('#meal-ideas').children[0].textContent, /All saved amounts are zero/);

elements.get('#pantry-input').value = 'tomato, egg';
elements.get('#pantry-form').listeners.submit({ preventDefault() {} });
assert.deepEqual(JSON.parse(data.get('home-private-chef.pantry.v2')).slice(1), [
  { name: 'tomato', quantity: null, unit: '' },
  { name: 'egg', quantity: null, unit: '' }
]);
const beforeInvalid = data.get('home-private-chef.pantry.v2');
elements.get('#pantry-input').value = 'milk';
elements.get('#pantry-quantity').value = '-2';
elements.get('#pantry-unit').value = 'l';
elements.get('#pantry-form').listeners.submit({ preventDefault() {} });
assert.match(elements.get('#pantry-error').textContent, /quantity from 0/);
assert.equal(data.get('home-private-chef.pantry.v2'), beforeInvalid);
console.log('Pantry UI: migration, add, edit, zero stock, and multi-name entry passed.');
