const PANTRY_KEY = 'home-private-chef.pantry.v1';
const pantryRecipes = [
  { title: 'Tomato pasta', ingredients: ['pasta', 'tomato', 'garlic', 'onion'], idea: 'A quick tomato sauce tossed through pasta.' },
  { title: 'Carrot and lentil soup', ingredients: ['carrot', 'lentil', 'onion', 'vegetable stock'], idea: 'A warming batch of soup for more than one meal.' },
  { title: 'Chickpea and spinach curry', ingredients: ['chickpea', 'spinach', 'tomato', 'coconut milk'], idea: 'A simple curry to serve with rice or bread.' },
  { title: 'Vegetable fried rice', ingredients: ['rice', 'egg', 'carrot', 'peas'], idea: 'Use cooked rice with vegetables and egg.' },
  { title: 'Spinach and cheese omelette', ingredients: ['egg', 'spinach', 'cheese'], idea: 'A fast meal with a salad or toast on the side.' },
  { title: 'Bean and cheese jacket potatoes', ingredients: ['potato', 'beans', 'cheese'], idea: 'Bake potatoes and add a warm bean topping.' },
  { title: 'Overnight oats', ingredients: ['oats', 'milk', 'yogurt', 'banana'], idea: 'Mix ahead for an easy breakfast.' }
];
const pantryAliases = {
  tomatoes: 'tomato', carrots: 'carrot', lentils: 'lentil', chickpeas: 'chickpea', eggs: 'egg', potatoes: 'potato', onions: 'onion', cloves: 'garlic', 'garlic cloves': 'garlic', 'red lentils': 'lentil', 'split red lentils': 'lentil', 'canned chickpeas': 'chickpea', 'tinned chickpeas': 'chickpea', 'kidney beans': 'beans', 'baked beans': 'beans', 'green peas': 'peas', 'frozen peas': 'peas', 'rolled oats': 'oats', 'vegetable broth': 'vegetable stock'
};
const pantryForm = document.querySelector('#pantry-form');
const pantryInput = document.querySelector('#pantry-input');
const pantryItems = document.querySelector('#pantry-items');
const mealIdeas = document.querySelector('#meal-ideas');
const pantryError = document.querySelector('#pantry-error');
const ideaCount = document.querySelector('#idea-count');
let pantry = loadPantry();

function normalizePantryItem(value) {
  const cleaned = value.toLowerCase().trim().replace(/^\d+(?:[.,]\d+)?\s*(?:g|kg|ml|l|pieces?|pcs?|cans?)?\s+/i, '').replace(/[.!?]+$/, '').trim();
  return pantryAliases[cleaned] || cleaned;
}

function parsePantryInput(value) {
  return [...new Set(value.split(/[,;\n]+/).map(normalizePantryItem).filter(item => item && item.length <= 60))];
}

function loadPantry() {
  try {
    const data = JSON.parse(localStorage.getItem(PANTRY_KEY) || '[]');
    return Array.isArray(data) ? [...new Set(data.filter(item => typeof item === 'string').map(normalizePantryItem).filter(Boolean))] : [];
  } catch {
    return [];
  }
}

function savePantry(next) {
  try {
    localStorage.setItem(PANTRY_KEY, JSON.stringify(next));
    pantry = next;
    return true;
  } catch {
    return false;
  }
}

function pantryElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function rankedIdeas(ingredients) {
  const have = new Set(ingredients);
  return pantryRecipes.map(recipe => {
    const matched = recipe.ingredients.filter(item => have.has(item));
    const missing = recipe.ingredients.filter(item => !have.has(item));
    return { ...recipe, matched, missing };
  }).filter(recipe => recipe.matched.length > 0).sort((a, b) => b.matched.length / b.ingredients.length - a.matched.length / a.ingredients.length || b.matched.length - a.matched.length || a.title.localeCompare(b.title));
}

function renderPantry() {
  pantryItems.replaceChildren();
  if (!pantry.length) pantryItems.append(pantryElement('p', 'pantry-empty', 'Your pantry is empty. Add a few ingredients to get ideas.'));
  pantry.forEach(item => {
    const chip = pantryElement('span', 'pantry-chip');
    chip.append(pantryElement('span', '', item));
    const remove = pantryElement('button', '', '×');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${item} from pantry`);
    remove.addEventListener('click', () => {
      if (savePantry(pantry.filter(value => value !== item))) renderPantry();
      else pantryError.textContent = 'This browser could not save your pantry.';
    });
    chip.append(remove);
    pantryItems.append(chip);
  });

  const ideas = rankedIdeas(pantry).slice(0, 6);
  ideaCount.textContent = ideas.length ? `${ideas.length} ideas` : '';
  mealIdeas.replaceChildren();
  if (!ideas.length) mealIdeas.append(pantryElement('p', 'pantry-empty', pantry.length ? 'No close matches yet. Add another ingredient to see more ideas.' : 'Your ideas will appear here.'));
  ideas.forEach(recipe => {
    const card = pantryElement('article', 'idea-card');
    const count = pantryElement('p', 'idea-count', `${recipe.matched.length} of ${recipe.ingredients.length} key ingredients on hand`);
    card.append(count, pantryElement('h4', '', recipe.title), pantryElement('p', 'idea-description', recipe.idea));
    card.append(pantryElement('p', 'idea-have', `Use: ${recipe.matched.join(', ')}`));
    card.append(pantryElement('p', 'idea-missing', recipe.missing.length ? `Still need: ${recipe.missing.join(', ')}` : 'All key ingredients listed are on hand. Check amounts before cooking.'));
    mealIdeas.append(card);
  });
}

pantryForm.addEventListener('submit', event => {
  event.preventDefault();
  pantryError.textContent = '';
  const items = parsePantryInput(pantryInput.value);
  if (!items.length) { pantryError.textContent = 'Add at least one ingredient name.'; return; }
  if (savePantry([...new Set([...pantry, ...items])])) {
    pantryInput.value = '';
    renderPantry();
  } else pantryError.textContent = 'This browser could not save your pantry.';
});

renderPantry();
