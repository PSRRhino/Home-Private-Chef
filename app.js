const STORAGE_KEY = 'home-private-chef.meals.v1';
const SHOPPING_KEY = 'home-private-chef.shopping.v1';
const PREP_KEY = 'home-private-chef.prep.v1';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const today = new Date();
const state = { weekStart: startOfWeek(today), meals: loadMeals(), checked: loadChecked(), prepTasks: loadPrepTasks() };
let calculationVersion = 0;

const grid = document.querySelector('#week-grid');
const weekLabel = document.querySelector('#week-label');
const status = document.querySelector('#status');
const dialog = document.querySelector('#meal-dialog');
const form = document.querySelector('#meal-form');
const dateSelect = document.querySelector('#meal-date');
const ingredientRows = document.querySelector('#ingredient-rows');
const formError = document.querySelector('#form-error');
const shoppingItems = document.querySelector('#shopping-items');
const shoppingCount = document.querySelector('#shopping-count');
const shoppingProgress = document.querySelector('#shopping-progress');
const missingIngredients = document.querySelector('#missing-ingredients');
const prepForm = document.querySelector('#prep-form');
const prepMeal = document.querySelector('#prep-meal');
const prepItems = document.querySelector('#prep-items');
const prepCount = document.querySelector('#prep-count');
const prepProgress = document.querySelector('#prep-progress');
const prepError = document.querySelector('#prep-error');

function localDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date, count) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + count);
  return next;
}

function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

function loadMeals() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(data) ? data.filter(meal => meal && typeof meal.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(meal.date) && typeof meal.title === 'string' && Array.isArray(meal.ingredients)) : [];
  } catch {
    return [];
  }
}

function saveMeals(meals) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
    state.meals = meals;
    return true;
  } catch {
    return false;
  }
}

function loadChecked() {
  try {
    const data = JSON.parse(localStorage.getItem(SHOPPING_KEY) || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

function saveChecked() {
  try {
    localStorage.setItem(SHOPPING_KEY, JSON.stringify(state.checked));
    return true;
  } catch {
    return false;
  }
}

function loadPrepTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(PREP_KEY) || '[]');
    return Array.isArray(data) ? data.filter(task => task && typeof task.id === 'string' && typeof task.week === 'string' && typeof task.title === 'string' && typeof task.done === 'boolean') : [];
  } catch {
    return [];
  }
}

function savePrepTasks(tasks) {
  try {
    localStorage.setItem(PREP_KEY, JSON.stringify(tasks));
    state.prepTasks = tasks;
    return true;
  } catch {
    return false;
  }
}

function showStatus(message) {
  status.textContent = message;
}

function formatWeek() {
  const end = addDays(state.weekStart, 6);
  const options = { month: 'short', day: 'numeric' };
  const startText = state.weekStart.toLocaleDateString(undefined, options);
  const endText = end.toLocaleDateString(undefined, { ...options, year: 'numeric' });
  weekLabel.textContent = `${startText} – ${endText}`;
  document.querySelector('#shopping-week').textContent = `Ingredients for ${weekLabel.textContent}, combined into one list.`;
}

function makeElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function render() {
  calculationVersion += 1;
  const calculated = document.querySelector('#calculated-shopping-items');
  if (calculated) {
    calculated.replaceChildren();
    document.querySelector('#calculated-shopping-status').textContent = 'Calculate for the current plan and pantry amounts.';
  }
  formatWeek();
  grid.replaceChildren();
  DAYS.forEach((name, index) => {
    const date = addDays(state.weekStart, index);
    const dateKey = localDate(date);
    const day = makeElement('article', 'day-card');
    if (dateKey === localDate(today)) day.classList.add('today');
    const heading = makeElement('div', 'day-header');
    heading.append(makeElement('span', 'day-name', name), makeElement('span', 'day-number', String(date.getDate())));
    const list = makeElement('div', 'meal-list');
    const meals = state.meals.filter(meal => meal.date === dateKey).sort((a, b) => ['Breakfast', 'Lunch', 'Dinner'].indexOf(a.slot) - ['Breakfast', 'Lunch', 'Dinner'].indexOf(b.slot));
    if (!meals.length) list.append(makeElement('p', 'empty-day', 'Nothing planned yet.'));
    meals.forEach(meal => {
      const card = makeElement('div', 'meal');
      card.append(makeElement('div', 'meal-slot', meal.slot), makeElement('div', 'meal-title', meal.title));
      const count = meal.ingredients.length;
      card.append(makeElement('div', 'meal-meta', meal.recipeId ? `${meal.servings} serving${meal.servings === 1 ? '' : 's'} · Online recipe` : `${meal.servings} serving${meal.servings === 1 ? '' : 's'} · ${count} ingredient${count === 1 ? '' : 's'}`));
      const remove = makeElement('button', 'meal-remove', 'Remove meal');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${meal.title} from ${name}`);
      remove.addEventListener('click', () => {
        if (saveMeals(state.meals.filter(item => item.id !== meal.id))) {
          render();
          showStatus(`${meal.title} removed.`);
        }
      });
      card.append(remove);
      list.append(card);
    });
    const add = makeElement('button', 'day-add', '+ Add meal');
    add.type = 'button';
    add.addEventListener('click', () => openDialog(dateKey));
    day.append(heading, list, add);
    grid.append(day);
  });
  renderShopping();
  renderPrep();
}

function weeklyMeals() {
  const start = localDate(state.weekStart);
  const end = localDate(addDays(state.weekStart, 6));
  return state.meals.filter(meal => meal.date >= start && meal.date <= end);
}

function groceryItems(meals) {
  const combined = new Map();
  for (const meal of meals) {
    for (const ingredient of meal.ingredients) {
      if (!ingredient || typeof ingredient !== 'object') continue;
      const name = String(ingredient.name || '').trim().toLowerCase();
      const unit = String(ingredient.unit || '').trim();
      const quantity = Number(ingredient.quantity);
      if (!name || !Number.isFinite(quantity) || quantity <= 0) continue;
      const key = JSON.stringify([name, unit]);
      const existing = combined.get(key);
      if (existing) existing.quantity += quantity;
      else combined.set(key, { name, unit, quantity });
    }
  }
  return [...combined.values()].sort((a, b) => a.name.localeCompare(b.name) || a.unit.localeCompare(b.unit));
}

function formatQuantity(quantity) {
  return Number(quantity.toFixed(2)).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function renderShopping() {
  const meals = weeklyMeals();
  const items = groceryItems(meals);
  const weekKey = localDate(state.weekStart);
  const checked = Array.isArray(state.checked[weekKey]) ? state.checked[weekKey] : [];
  shoppingItems.replaceChildren();
  shoppingCount.textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;
  shoppingProgress.textContent = `${items.filter(item => checked.includes(JSON.stringify([item.name, item.unit, item.quantity]))).length} picked up`;
  if (!items.length) shoppingItems.append(makeElement('p', 'shopping-empty', 'Add ingredients to this week’s meals to make your list.'));
  for (const item of items) {
    const key = JSON.stringify([item.name, item.unit, item.quantity]);
    const label = makeElement('label', 'shopping-item');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = checked.includes(key);
    checkbox.addEventListener('change', () => {
      const previous = Array.isArray(state.checked[weekKey]) ? [...state.checked[weekKey]] : [];
      state.checked[weekKey] = checkbox.checked ? [...new Set([...previous, key])] : previous.filter(value => value !== key);
      if (!saveChecked()) {
        state.checked[weekKey] = previous;
        checkbox.checked = !checkbox.checked;
        showStatus('This browser could not save your shopping progress.');
      }
      renderShopping();
    });
    label.append(checkbox, makeElement('span', 'shopping-name', item.name), makeElement('span', 'shopping-amount', `${formatQuantity(item.quantity)}${item.unit ? ` ${item.unit}` : ''}`));
    shoppingItems.append(label);
  }
  const missing = meals.filter(meal => !meal.recipeId && meal.ingredients.length === 0);
  missingIngredients.textContent = missing.length ? `${missing.length} planned meal${missing.length === 1 ? '' : 's'} ${missing.length === 1 ? 'has' : 'have'} no ingredients yet: ${missing.map(meal => meal.title).join(', ')}.` : '';
}

function renderPrep() {
  const weekKey = localDate(state.weekStart);
  const meals = weeklyMeals();
  const tasks = state.prepTasks.filter(task => task.week === weekKey);
  prepMeal.replaceChildren(new Option('General prep', ''));
  meals.forEach(meal => prepMeal.add(new Option(`${meal.title} (${meal.date})`, meal.id)));
  prepItems.replaceChildren();
  prepCount.textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'}`;
  prepProgress.textContent = `${tasks.filter(task => task.done).length} done`;
  if (!tasks.length) prepItems.append(makeElement('p', 'prep-empty', 'No prep tasks yet. Add a job you can do before cooking.'));
  tasks.forEach(task => {
    const row = makeElement('div', 'prep-item');
    const label = makeElement('label', 'prep-check');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      const updated = state.prepTasks.map(item => item.id === task.id ? { ...item, done: checkbox.checked } : item);
      if (savePrepTasks(updated)) renderPrep();
      else { checkbox.checked = task.done; showStatus('This browser could not save your prep progress.'); }
    });
    const text = makeElement('span', 'prep-text', task.title);
    const meal = meals.find(item => item.id === task.mealId);
    if (meal) text.append(makeElement('small', 'prep-related', `For ${meal.title}`));
    label.append(checkbox, text);
    const remove = makeElement('button', 'prep-remove', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove prep task ${task.title}`);
    remove.addEventListener('click', () => {
      if (savePrepTasks(state.prepTasks.filter(item => item.id !== task.id))) renderPrep();
      else showStatus('This browser could not remove that prep task.');
    });
    row.append(label, remove);
    prepItems.append(row);
  });
}

function addIngredientRow() {
  const row = document.querySelector('#ingredient-template').content.firstElementChild.cloneNode(true);
  row.querySelector('.remove-ingredient').addEventListener('click', () => row.remove());
  ingredientRows.append(row);
}

function openDialog(selectedDate = localDate(today)) {
  form.reset();
  formError.textContent = '';
  dateSelect.replaceChildren();
  DAYS.forEach((name, index) => {
    const date = addDays(state.weekStart, index);
    const option = new Option(`${name}, ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`, localDate(date));
    dateSelect.add(option);
  });
  dateSelect.value = selectedDate;
  ingredientRows.replaceChildren();
  addIngredientRow();
  dialog.showModal();
  form.elements.title.focus();
}

function readIngredients() {
  const ingredients = [];
  for (const row of ingredientRows.children) {
    const quantityText = row.querySelector('.ingredient-quantity').value.trim();
    const quantity = Number(quantityText);
    const unit = row.querySelector('.ingredient-unit').value;
    const name = row.querySelector('.ingredient-name').value.trim();
    if (!quantityText && !name && !unit) continue;
    if (!name || !quantityText || !Number.isFinite(quantity) || quantity <= 0) {
      throw new Error('Each ingredient needs a name and a quantity greater than zero.');
    }
    ingredients.push({ name, quantity, unit });
  }
  return ingredients;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  formError.textContent = '';
  const title = form.elements.title.value.trim();
  const servings = Number(form.elements.servings.value);
  if (!title || !Number.isInteger(servings) || servings < 1 || servings > 30) {
    formError.textContent = 'Add a meal name and a serving count from 1 to 30.';
    return;
  }
  let ingredients;
  try {
    ingredients = readIngredients();
  } catch (error) {
    formError.textContent = error.message;
    return;
  }
  const meal = { id: crypto.randomUUID(), date: dateSelect.value, slot: form.elements.slot.value, title, servings, ingredients };
  if (saveMeals([...state.meals, meal])) {
    dialog.close();
    render();
    showStatus(`${title} added to your plan.`);
  } else {
    formError.textContent = 'This browser could not save your plan. Check its storage settings.';
  }
});

document.querySelector('#add-meal').addEventListener('click', () => openDialog());
document.querySelector('#add-ingredient').addEventListener('click', addIngredientRow);
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#previous-week').addEventListener('click', () => { state.weekStart = addDays(state.weekStart, -7); render(); showStatus(''); });
document.querySelector('#next-week').addEventListener('click', () => { state.weekStart = addDays(state.weekStart, 7); render(); showStatus(''); });
document.querySelector('#load-sample').addEventListener('click', () => {
  const dates = [0, 1, 2, 4].map(index => localDate(addDays(state.weekStart, index)));
  if (state.meals.some(meal => dates.includes(meal.date))) {
    showStatus('This week already has meals on sample days. Choose an empty week to try the sample.');
    return;
  }
  const sample = [
    { date: dates[0], slot: 'Dinner', title: 'Roast vegetable bowls', servings: 2, ingredients: [{ name: 'sweet potato', quantity: 2, unit: 'pieces' }, { name: 'chickpeas', quantity: 400, unit: 'g' }, { name: 'spinach', quantity: 100, unit: 'g' }] },
    { date: dates[1], slot: 'Lunch', title: 'Leftover veggie bowls', servings: 2, ingredients: [{ name: 'spinach', quantity: 50, unit: 'g' }] },
    { date: dates[2], slot: 'Dinner', title: 'Tomato pasta', servings: 2, ingredients: [{ name: 'pasta', quantity: 200, unit: 'g' }, { name: 'tomatoes', quantity: 400, unit: 'g' }] },
    { date: dates[3], slot: 'Dinner', title: 'Simple lentil soup', servings: 4, ingredients: [{ name: 'red lentils', quantity: 250, unit: 'g' }, { name: 'carrots', quantity: 3, unit: 'pieces' }] }
  ].map(meal => ({ id: crypto.randomUUID(), ...meal }));
  if (saveMeals([...state.meals, ...sample])) { render(); showStatus('Sample meals added. They are saved in this browser.'); }
  else showStatus('This browser could not save your plan. Check its storage settings.');
});
document.querySelector('#print-list').addEventListener('click', () => window.print());
document.addEventListener('plan-online-recipe', event => {
  const chosen = event.detail;
  if (!Number.isSafeInteger(chosen?.recipeId) || chosen.recipeId <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(chosen.date) || !['Breakfast', 'Lunch', 'Dinner'].includes(chosen.slot) || !Number.isInteger(chosen.servings) || chosen.servings < 1 || chosen.servings > 12) return;
  const meal = { id: crypto.randomUUID(), date: chosen.date, slot: chosen.slot, title: String(chosen.title).slice(0, 120), servings: chosen.servings, ingredients: [], recipeId: chosen.recipeId, image: String(chosen.image || '').slice(0, 500) };
  if (!saveMeals([...state.meals, meal])) { showStatus('This browser could not save your plan.'); return; }
  state.weekStart = startOfWeek(new Date(`${chosen.date}T12:00:00`));
  render();
  showStatus(`${meal.title} added to your plan.`);
});

const calculatedButton = document.querySelector('#calculate-shopping');
const calculatedStatus = document.querySelector('#calculated-shopping-status');
const calculatedItems = document.querySelector('#calculated-shopping-items');
calculatedButton.addEventListener('click', async () => {
  const meals = weeklyMeals();
  if (!meals.length) { calculatedStatus.textContent = 'Plan a meal first.'; calculatedItems.replaceChildren(); return; }
  calculatedButton.disabled = true;
  const version = calculationVersion;
  calculatedStatus.textContent = 'Calculating grocery amounts…';
  calculatedItems.replaceChildren();
  try {
    const ids = [...new Set(meals.filter(meal => meal.recipeId).map(meal => meal.recipeId))];
    let recipes = [];
    if (ids.length) {
      const response = await fetch('/api/recipes/details', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load recipe ingredients.');
      recipes = result.recipes;
    }
    if (version !== calculationVersion) return;
    const { items, unavailable } = ShoppingModel.calculate(meals, recipes, PantryModel.load(localStorage));
    const buy = items.filter(item => item.status !== 'enough');
    for (const item of buy) {
      const amount = `${formatQuantity(item.shortage)} ${item.unit || 'units'}`;
      const note = item.status === 'check' ? 'Check pantry amount or food state' : 'To buy';
      calculatedItems.append(makeElement('div', 'shopping-item', `${item.name}: ${amount} · ${note}`));
    }
    calculatedStatus.textContent = unavailable.length ? `Could not load: ${unavailable.join(', ')}.` : buy.length ? `${buy.length} grocery item${buy.length === 1 ? '' : 's'} to buy or check. Calculated from current pantry stock.` : 'Your pantry covers every ingredient with known quantities.';
  } catch (error) { calculatedStatus.textContent = error.message || 'Could not calculate groceries.'; }
  finally { calculatedButton.disabled = false; }
});
document.addEventListener('pantry-changed', () => { calculationVersion += 1; calculatedItems.replaceChildren(); calculatedStatus.textContent = 'Pantry changed. Calculate again for current amounts.'; });
prepForm.addEventListener('submit', event => {
  event.preventDefault();
  prepError.textContent = '';
  const title = prepForm.elements.title.value.trim();
  if (!title) { prepError.textContent = 'Write a prep task before adding it.'; return; }
  const task = { id: crypto.randomUUID(), week: localDate(state.weekStart), title, mealId: prepMeal.value || null, done: false };
  if (savePrepTasks([...state.prepTasks, task])) {
    prepForm.reset();
    renderPrep();
    showStatus(`${title} added to your prep list.`);
  } else prepError.textContent = 'This browser could not save your prep task.';
});

render();
