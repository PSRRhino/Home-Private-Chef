const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const PantryModel = require('../pantry-model.js');
const PreferencesModel = require('../preferences-model.js');

class Element {
  constructor() { this.children = []; this.listeners = {}; this.textContent = ''; this.disabled = false; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  setAttribute() {}
}
const elements = new Map();
const document = {
  querySelector(selector) { if (!elements.has(selector)) elements.set(selector, new Element()); return elements.get(selector); },
  createElement() { return new Element(); }, addEventListener() {}
};
const data = new Map([['home-private-chef.pantry.v3', JSON.stringify([{ name: 'chicken breast', quantity: 500, unit: 'g', preparation: 'unprepared' }])]]);
const localStorage = { getItem: key => data.get(key) ?? null };
const sample = { id: 1, title: 'Demo bowl', servings: 2, sourceName: 'Synthetic demo', sourceUrl: '', nutrition: { calories: 500, protein: 42, carbs: 50, fat: 12 }, ingredients: [{ display: 'chicken breast', required: 400, unit: 'g', status: 'enough', shortage: 0 }], steps: ['Cook chicken.'] };
const fetch = async path => path === '/api/status'
  ? { ok: true, json: async () => ({ recipeMode: 'mock' }) }
  : { ok: true, json: async () => ({ source: 'mock', recipes: [sample] }) };
vm.runInNewContext(fs.readFileSync(require.resolve('../recipes.js'), 'utf8'), { document, localStorage, PantryModel, PreferencesModel, fetch, location: { protocol: 'http:' } });
(async () => {
  await new Promise(resolve => setImmediate(resolve));
  const button = elements.get('#find-online-recipes');
  assert.equal(button.disabled, false);
  await button.listeners.click();
  assert.match(elements.get('#recipe-status').textContent, /Synthetic demo/);
  assert.equal(elements.get('#online-recipe-results').children[0].children[0].textContent, 'Demo bowl');
  console.log('Online recipe UI: mock search and labeled result passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
