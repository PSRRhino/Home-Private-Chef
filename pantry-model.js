const PantryModel = (() => {
  const OLD_KEY = 'home-private-chef.pantry.v1';
  const QUANTITY_KEY = 'home-private-chef.pantry.v2';
  const KEY = 'home-private-chef.pantry.v3';
  const units = new Set(['g', 'kg', 'ml', 'l', 'pieces']);
  const preparations = new Set(['unknown', 'unprepared', 'cooked']);
  const aliases = {
    tomatoes: 'tomato', carrots: 'carrot', lentils: 'lentil', chickpeas: 'chickpea', eggs: 'egg', potatoes: 'potato', onions: 'onion',
    cloves: 'garlic', 'garlic cloves': 'garlic', 'red lentils': 'lentil', 'split red lentils': 'lentil',
    'canned chickpeas': 'chickpea', 'tinned chickpeas': 'chickpea', 'kidney beans': 'beans', 'baked beans': 'beans',
    'green peas': 'peas', 'frozen peas': 'peas', 'rolled oats': 'oats', 'vegetable broth': 'vegetable stock'
  };

  function normalizeName(value) {
    if (typeof value !== 'string') return '';
    const name = value.toLowerCase().trim()
      .replace(/^(?:i have|we have|there are|there is)\s+/i, '')
      .replace(/^(?:a|an|some|one|two|three|four|five|six|seven|eight|nine|ten)\s+/i, '')
      .replace(/^\d+(?:[.,]\d+)?\s*(?:g|kg|ml|l|pieces?|pcs?|cans?)?\s+/i, '')
      .replace(/[.!?]+$/, '').trim();
    return (aliases[name] || name).slice(0, 60);
  }

  function parseNames(text) {
    return [...new Set(String(text).split(/[,;\n]+|\s+and\s+/i).map(normalizeName).filter(Boolean))];
  }

  function validQuantity(value, unit) {
    const raw = String(value ?? '').trim();
    if (!raw && !unit) return null;
    if (!raw || !units.has(unit)) throw new Error('Enter a non-negative quantity and choose a unit.');
    const number = Number(raw.replace(',', '.'));
    if (!Number.isFinite(number) || number < 0 || number > 1_000_000) throw new Error('Enter a quantity from 0 to 1,000,000.');
    return number;
  }

  function normalizeRecords(data) {
    const seen = new Set();
    const output = [];
    for (const raw of data) {
      const name = normalizeName(typeof raw === 'string' ? raw : raw?.name);
      const preparation = preparations.has(raw?.preparation) ? raw.preparation : 'unknown';
      const identity = `${name}\u0000${preparation}`;
      if (!name || seen.has(identity)) continue;
      let quantity = null;
      let unit = '';
      if (raw && typeof raw === 'object' && raw.quantity !== null && raw.quantity !== undefined) {
        try { quantity = validQuantity(raw.quantity, raw.unit); unit = raw.unit; }
        catch { continue; }
      }
      seen.add(identity);
      output.push({ name, quantity, unit, preparation });
    }
    return output;
  }

  function load(storage) {
    try {
      const current = storage.getItem(KEY) ?? storage.getItem(QUANTITY_KEY) ?? storage.getItem(OLD_KEY);
      const data = JSON.parse(current ?? '[]');
      return Array.isArray(data) ? normalizeRecords(data) : [];
    } catch { return []; }
  }

  function save(storage, items) {
    try {
      if (!Array.isArray(items)) return false;
      storage.setItem(KEY, JSON.stringify(normalizeRecords(items)));
      return true;
    } catch { return false; }
  }

  function addNames(items, names, quantity = null, unit = '', preparation = 'unknown') {
    if (!preparations.has(preparation)) throw new Error('Choose a valid preparation state.');
    const next = items.map(item => ({ ...item }));
    for (const rawName of names) {
      const name = normalizeName(rawName);
      if (!name) continue;
      const existing = next.find(item => item.name === name && item.preparation === preparation);
      if (existing) {
        if (quantity !== null) { existing.quantity = quantity; existing.unit = unit; }
      } else next.push({ name, quantity, unit, preparation });
    }
    return next;
  }

  function setAmount(items, name, preparation, quantity, unit) {
    return items.map(item => item.name === name && item.preparation === preparation ? { ...item, quantity, unit } : { ...item });
  }

  function setPreparation(items, name, from, to) {
    if (!preparations.has(to)) throw new Error('Choose a valid preparation state.');
    if (from !== to && items.some(item => item.name === name && item.preparation === to)) throw new Error('This grocery and preparation state already exists. Edit its amount instead.');
    return items.map(item => item.name === name && item.preparation === from ? { ...item, preparation: to } : { ...item });
  }

  function convertQuantity(quantity, from, to) {
    if (quantity === null || !units.has(from) || !units.has(to)) return null;
    const factors = { g: 1, kg: 1000, ml: 1, l: 1000, pieces: 1 };
    const family = unit => ['g', 'kg'].includes(unit) ? 'mass' : ['ml', 'l'].includes(unit) ? 'volume' : 'count';
    return family(from) === family(to) ? quantity * factors[from] / factors[to] : null;
  }

  return { load, save, parseNames, normalizeName, validQuantity, addNames, setAmount, setPreparation, convertQuantity };
})();

if (typeof module !== 'undefined') module.exports = PantryModel;
