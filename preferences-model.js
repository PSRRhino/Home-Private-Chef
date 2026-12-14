const PreferencesModel = (() => {
  const KEY = 'home-private-chef.preferences.v1';
  const defaults = Object.freeze({ cuisines: ['Indian', 'Asian', 'Fusion'], excluded: ['fish', 'beef', 'pork', 'lemongrass'], minProtein: 30, servings: 2, officeLunches: true });

  function list(value, lower = false) {
    const items = Array.isArray(value) ? value : String(value ?? '').split(/[,;\n]+/);
    return [...new Set(items.map(item => String(item).trim()).filter(item => item && item.length <= 40).map(item => lower ? item.toLowerCase() : item))].slice(0, 20);
  }

  function validate(raw) {
    const cuisines = list(raw?.cuisines);
    const excluded = list(raw?.excluded, true);
    const minProtein = Number(raw?.minProtein);
    const servings = Number(raw?.servings);
    if (!cuisines.length) throw new Error('Choose at least one preferred cuisine.');
    if (!Number.isInteger(minProtein) || minProtein < 0 || minProtein > 100) throw new Error('Enter a protein target from 0 to 100 g per serving.');
    if (!Number.isInteger(servings) || servings < 1 || servings > 12) throw new Error('Enter 1 to 12 servings.');
    return { cuisines, excluded, minProtein, servings, officeLunches: Boolean(raw.officeLunches) };
  }

  function load(storage) {
    try { return validate(JSON.parse(storage.getItem(KEY)) || defaults); }
    catch { return validate(defaults); }
  }

  function save(storage, raw) {
    try { storage.setItem(KEY, JSON.stringify(validate(raw))); return true; }
    catch { return false; }
  }

  return { load, save, validate };
})();

if (typeof module !== 'undefined') module.exports = PreferencesModel;
