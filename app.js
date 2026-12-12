const STORAGE_KEY = 'home-private-chef.meals.v1';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const today = new Date();
const state = { weekStart: startOfWeek(today), meals: loadMeals() };

const grid = document.querySelector('#week-grid');
const weekLabel = document.querySelector('#week-label');
const status = document.querySelector('#status');
const dialog = document.querySelector('#meal-dialog');
const form = document.querySelector('#meal-form');
const dateSelect = document.querySelector('#meal-date');
const ingredientRows = document.querySelector('#ingredient-rows');
const formError = document.querySelector('#form-error');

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

function showStatus(message) {
  status.textContent = message;
}

function formatWeek() {
  const end = addDays(state.weekStart, 6);
  const options = { month: 'short', day: 'numeric' };
  const startText = state.weekStart.toLocaleDateString(undefined, options);
  const endText = end.toLocaleDateString(undefined, { ...options, year: 'numeric' });
  weekLabel.textContent = `${startText} – ${endText}`;
}

function makeElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function render() {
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
      card.append(makeElement('div', 'meal-meta', `${meal.servings} serving${meal.servings === 1 ? '' : 's'} · ${count} ingredient${count === 1 ? '' : 's'}`));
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

render();
