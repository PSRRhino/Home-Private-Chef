const pantryRecipes = [
  { title: 'Tomato pasta', ingredients: ['pasta', 'tomato', 'garlic', 'onion'], idea: 'A quick tomato sauce tossed through pasta.' },
  { title: 'Carrot and lentil soup', ingredients: ['carrot', 'lentil', 'onion', 'vegetable stock'], idea: 'A warming batch of soup for more than one meal.' },
  { title: 'Chickpea and spinach curry', ingredients: ['chickpea', 'spinach', 'tomato', 'coconut milk'], idea: 'A simple curry to serve with rice or bread.' },
  { title: 'Vegetable fried rice', ingredients: ['rice', 'egg', 'carrot', 'peas'], idea: 'Use cooked rice with vegetables and egg.' },
  { title: 'Spinach and cheese omelette', ingredients: ['egg', 'spinach', 'cheese'], idea: 'A fast meal with a salad or toast on the side.' },
  { title: 'Bean and cheese jacket potatoes', ingredients: ['potato', 'beans', 'cheese'], idea: 'Bake potatoes and add a warm bean topping.' },
  { title: 'Overnight oats', ingredients: ['oats', 'milk', 'yogurt', 'banana'], idea: 'Mix ahead for an easy breakfast.' }
];
const pantryForm = document.querySelector('#pantry-form');
const pantryInput = document.querySelector('#pantry-input');
const pantryQuantity = document.querySelector('#pantry-quantity');
const pantryUnit = document.querySelector('#pantry-unit');
const pantryPreparation = document.querySelector('#pantry-preparation');
const pantryItems = document.querySelector('#pantry-items');
const mealIdeas = document.querySelector('#meal-ideas');
const pantryError = document.querySelector('#pantry-error');
const ideaCount = document.querySelector('#idea-count');
const askChef = document.querySelector('#ask-chef');
const aiStatus = document.querySelector('#ai-status');
const aiIdeas = document.querySelector('#ai-ideas');
const setupNote = document.querySelector('#ai-setup-note');
const setupMessage = document.querySelector('#ai-setup-message');
const setupHelp = document.querySelector('#ai-setup-help');
let aiMode = 'checking';
let pantry = PantryModel.load(localStorage);

function listedPantryNames() {
  return [...new Set(pantry.filter(item => item.quantity === null || item.quantity > 0).map(item => item.name))];
}

function savePantry(next) {
  if (PantryModel.save(localStorage, next)) {
    pantry = next;
    if (typeof Event !== 'undefined') document.dispatchEvent(new Event('pantry-changed'));
    return true;
  }
  return false;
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
  const names = listedPantryNames();
  aiIdeas.replaceChildren();
  aiStatus.textContent = '';
  askChef.disabled = !names.length || !['ready', 'mock'].includes(aiMode);
  pantryItems.replaceChildren();
  if (!pantry.length) pantryItems.append(pantryElement('p', 'pantry-empty', 'Your pantry is empty. Add a few ingredients to get ideas.'));
  pantry.forEach(item => {
    const chip = pantryElement('span', 'pantry-chip');
    chip.append(pantryElement('span', '', item.name));
    chip.append(pantryElement('span', 'pantry-amount', `${item.quantity === null ? 'amount unknown' : `${item.quantity} ${item.unit}`} · ${item.preparation === 'unprepared' ? 'as bought' : item.preparation === 'cooked' ? 'cooked/prepared' : 'state unknown'}`));
    const edit = pantryElement('button', 'pantry-edit-button', 'Edit');
    edit.type = 'button';
    edit.setAttribute('aria-label', `Edit ${item.name}, ${item.preparation}`);
    const editor = pantryElement('span', 'pantry-edit');
    editor.hidden = true;
    const amountInput = pantryElement('input');
    amountInput.type = 'number';
    amountInput.min = '0';
    amountInput.step = 'any';
    amountInput.placeholder = 'Amount';
    amountInput.setAttribute('aria-label', `Available amount of ${item.name}`);
    amountInput.value = item.quantity === null ? '' : String(item.quantity);
    const unitInput = pantryElement('select');
    unitInput.setAttribute('aria-label', `Unit for ${item.name}`);
    [['', 'unit'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'l'], ['pieces', 'pieces']].forEach(([value, label]) => {
      const option = pantryElement('option', '', label);
      option.value = value;
      unitInput.append(option);
    });
    unitInput.value = item.unit;
    const preparationInput = pantryElement('select');
    preparationInput.setAttribute('aria-label', `Preparation state for ${item.name}`);
    [['unknown', 'Not sure'], ['unprepared', 'As bought'], ['cooked', 'Cooked/prepared']].forEach(([value, label]) => {
      const option = pantryElement('option', '', label);
      option.value = value;
      preparationInput.append(option);
    });
    preparationInput.value = item.preparation;
    const save = pantryElement('button', '', 'Save');
    save.type = 'button';
    save.addEventListener('click', () => {
      pantryError.textContent = '';
      try {
        const quantity = PantryModel.validQuantity(amountInput.value, unitInput.value);
        const next = PantryModel.setAmount(pantry, item.name, item.preparation, quantity, quantity === null ? '' : unitInput.value);
        if (savePantry(PantryModel.setPreparation(next, item.name, item.preparation, preparationInput.value))) renderPantry();
        else pantryError.textContent = 'This browser could not save your pantry.';
      } catch (error) { pantryError.textContent = error.message; }
    });
    const cancel = pantryElement('button', '', 'Cancel');
    cancel.type = 'button';
    cancel.addEventListener('click', () => { editor.hidden = true; });
    editor.append(amountInput, unitInput, preparationInput, save, cancel);
    edit.addEventListener('click', () => { editor.hidden = !editor.hidden; if (!editor.hidden) amountInput.focus(); });
    chip.append(edit, editor);
    const remove = pantryElement('button', '', '×');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${item.name}, ${item.preparation}, from pantry`);
    remove.addEventListener('click', () => {
      if (savePantry(pantry.filter(value => value.name !== item.name || value.preparation !== item.preparation))) renderPantry();
      else pantryError.textContent = 'This browser could not save your pantry.';
    });
    chip.append(remove);
    pantryItems.append(chip);
  });

  const ideas = rankedIdeas(names).slice(0, 6);
  ideaCount.textContent = ideas.length ? `${ideas.length} ideas` : '';
  mealIdeas.replaceChildren();
  if (!ideas.length) mealIdeas.append(pantryElement('p', 'pantry-empty', names.length ? 'No close matches yet. Add another ingredient to see more ideas.' : pantry.length ? 'All saved amounts are zero. Update a quantity to see meal ideas.' : 'Your ideas will appear here.'));
  ideas.forEach(recipe => {
    const card = pantryElement('article', 'idea-card');
    const count = pantryElement('p', 'idea-count', `${recipe.matched.length} of ${recipe.ingredients.length} key ingredients listed in pantry`);
    card.append(count, pantryElement('h4', '', recipe.title), pantryElement('p', 'idea-description', recipe.idea));
    card.append(pantryElement('p', 'idea-have', `Listed: ${recipe.matched.join(', ')}`));
    card.append(pantryElement('p', 'idea-missing', recipe.missing.length ? `Still need: ${recipe.missing.join(', ')}` : 'All key ingredient names are listed. Check amounts before cooking.'));
    mealIdeas.append(card);
  });
}

pantryForm.addEventListener('submit', event => {
  event.preventDefault();
  pantryError.textContent = '';
  const items = PantryModel.parseNames(pantryInput.value);
  if (!items.length) { pantryError.textContent = 'Add at least one ingredient name.'; return; }
  if (items.length > 1 && (pantryQuantity.value.trim() || pantryUnit.value)) { pantryError.textContent = 'Enter one grocery to set its quantity, or leave quantity blank and edit items after adding.'; return; }
  let quantity;
  try { quantity = PantryModel.validQuantity(pantryQuantity.value, pantryUnit.value); }
  catch (error) { pantryError.textContent = error.message; return; }
  if (savePantry(PantryModel.addNames(pantry, items, quantity, quantity === null ? '' : pantryUnit.value, pantryPreparation.value))) {
    pantryInput.value = '';
    pantryQuantity.value = '';
    pantryUnit.value = '';
    pantryPreparation.value = 'unprepared';
    renderPantry();
  } else pantryError.textContent = 'This browser could not save your pantry.';
});

renderPantry();

askChef.addEventListener('click', async () => {
  const names = listedPantryNames();
  if (!names.length) { aiStatus.textContent = 'Add groceries with an unknown or positive amount first.'; return; }
  askChef.disabled = true;
  aiStatus.textContent = 'Finding more meals for your pantry…';
  aiIdeas.replaceChildren();
  try {
    const response = await fetch('/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: names }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not suggest meals.');
    aiStatus.textContent = result.source === 'mock' ? 'Demo ideas from the mock service:' : 'AI ideas based on your saved pantry. Check ingredients and amounts before cooking:';
    if (!result.meals?.length) { aiStatus.textContent = 'No useful matches came back. Try adding more pantry items.'; return; }
    result.meals.forEach(meal => {
      const card = pantryElement('article', 'idea-card ai-idea');
      card.append(pantryElement('p', 'idea-count', `${meal.matched.length} of ${meal.total} key ingredient names listed in pantry`));
      card.append(pantryElement('h4', '', meal.title), pantryElement('p', 'idea-description', meal.summary));
      card.append(pantryElement('p', 'idea-have', `Listed: ${meal.matched.join(', ')}`));
      card.append(pantryElement('p', 'idea-missing', meal.missing.length ? `Still need: ${meal.missing.join(', ')}` : 'All key ingredient names are listed. Check amounts before cooking.'));
      aiIdeas.append(card);
    });
  } catch (error) {
    aiStatus.textContent = error.message || 'Could not suggest meals.';
  } finally {
    askChef.disabled = !listedPantryNames().length || !['ready', 'mock'].includes(aiMode);
  }
});

const voiceButton = document.querySelector('#record-voice');
const voiceStatus = document.querySelector('#voice-status');
let recorder = null;
let voiceStream = null;

function fileDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the recording.'));
    reader.readAsDataURL(blob);
  });
}

async function sendRecording(blob) {
  voiceStatus.textContent = 'Transcribing your grocery list…';
  voiceButton.disabled = true;
  try {
    const dataUrl = await fileDataUrl(blob);
    const response = await fetch('/api/transcribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mimeType: blob.type.split(';')[0], data: dataUrl.split(',')[1] }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Transcription failed.');
    pantryInput.value = [pantryInput.value.trim(), result.text].filter(Boolean).join(', ');
    pantryQuantity.value = '';
    pantryUnit.value = '';
    pantryPreparation.value = 'unknown';
    pantryInput.focus();
    voiceStatus.textContent = `${result.source === 'mock' ? 'Demo transcript' : 'Transcript'} added to the text box. Review and select Add groceries.`;
  } catch (error) {
    voiceStatus.textContent = error.message || 'Could not transcribe the recording.';
  } finally {
    voiceButton.disabled = false;
    voiceButton.textContent = '◉ Record voice list';
  }
}

voiceButton.addEventListener('click', async () => {
  if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
  try {
    voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const preferred = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type));
    recorder = preferred ? new MediaRecorder(voiceStream, { mimeType: preferred }) : new MediaRecorder(voiceStream);
    const chunks = [];
    recorder.addEventListener('dataavailable', event => { if (event.data.size) chunks.push(event.data); });
    recorder.addEventListener('stop', () => {
      voiceStream.getTracks().forEach(track => track.stop());
      voiceStream = null;
      const blob = new Blob(chunks, { type: recorder.mimeType });
      if (blob.size) sendRecording(blob);
      else voiceStatus.textContent = 'No audio was recorded. Try again.';
      recorder = null;
    }, { once: true });
    recorder.start();
    voiceButton.textContent = '■ Stop recording';
    voiceStatus.textContent = 'Recording… Stop when you finish listing your groceries.';
  } catch (error) {
    if (voiceStream) voiceStream.getTracks().forEach(track => track.stop());
    voiceStream = null;
    voiceStatus.textContent = 'Microphone access was not available. Check browser permission and try again.';
  }
});

const documentInput = document.querySelector('#pantry-document');
const documentButton = document.querySelector('#analyze-document');
const documentStatus = document.querySelector('#document-status');

documentButton.addEventListener('click', async () => {
  const file = documentInput.files?.[0];
  if (!file) { documentStatus.textContent = 'Choose a grocery document first.'; return; }
  if (file.size > 10_000_000) { documentStatus.textContent = 'Choose a file smaller than 10 MB.'; return; }
  documentButton.disabled = true;
  documentStatus.textContent = 'Reading grocery items from your document…';
  try {
    const dataUrl = await fileDataUrl(file);
    const response = await fetch('/api/extract-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: file.name, data: dataUrl.split(',')[1] }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not read the document.');
    if (!result.items?.length) { documentStatus.textContent = 'No grocery items were found. Try a clearer document or type the items.'; return; }
    pantryInput.value = [pantryInput.value.trim(), result.items.join(', ')].filter(Boolean).join(', ');
    pantryQuantity.value = '';
    pantryUnit.value = '';
    pantryPreparation.value = 'unknown';
    pantryInput.focus();
    documentStatus.textContent = `${result.source === 'mock' ? 'Demo items' : 'Recognized items'} added to the text box. Review and select Add groceries.`;
  } catch (error) {
    documentStatus.textContent = error.message || 'Could not read the document.';
  } finally {
    documentButton.disabled = false;
  }
});

const photoInput = document.querySelector('#pantry-photo');
const photoButton = document.querySelector('#analyze-photo');
const photoStatus = document.querySelector('#photo-status');
const localReceiptButton = document.querySelector('#read-receipt-local');
const receiptStatus = document.querySelector('#receipt-status');
const receiptRaw = document.querySelector('#receipt-raw');
const receiptRawText = document.querySelector('#receipt-raw-text');

function loadReceiptOcr() {
  if (window.Tesseract) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not download receipt reading software. Check your internet connection.'));
    document.head.append(script);
  });
}

localReceiptButton.addEventListener('click', async () => {
  const file = photoInput.files?.[0];
  if (!file) { receiptStatus.textContent = 'Choose a JPG, PNG, or WebP receipt in the photo picker above.'; return; }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { receiptStatus.textContent = 'Choose a JPG, PNG, or WebP receipt.'; return; }
  if (file.size > 10_000_000) { receiptStatus.textContent = 'Choose a photo smaller than 10 MB.'; return; }
  localReceiptButton.disabled = true;
  receiptStatus.textContent = 'Loading receipt reader…';
  let worker;
  try {
    await loadReceiptOcr();
    worker = await Tesseract.createWorker('deu', 1, {
      logger: update => {
        if (update.status === 'recognizing text') receiptStatus.textContent = `Reading receipt… ${Math.round(update.progress * 100)}%`;
      }
    });
    const result = await worker.recognize(file);
    const raw = result.data.text.trim();
    receiptRawText.textContent = raw;
    receiptRaw.hidden = !raw;
    const items = receiptItems(raw);
    if (!items.length) { receiptStatus.textContent = 'No known food items found. Open the recognized text below and enter any foods manually.'; return; }
    pantryInput.value = [pantryInput.value.trim(), items.join(', ')].filter(Boolean).join(', ');
    pantryQuantity.value = '';
    pantryUnit.value = '';
    pantryPreparation.value = 'unknown';
    pantryInput.focus();
    receiptStatus.textContent = `${items.length} food items added to the text box. Check them against the receipt, then select Add groceries. Unrecognized foods may be in the text below.`;
  } catch (error) {
    receiptStatus.textContent = error.message || 'Could not read the receipt locally.';
  } finally {
    if (worker) {
      try { await worker.terminate(); } catch { /* The reading result is already available. */ }
    }
    localReceiptButton.disabled = false;
  }
});

photoButton.addEventListener('click', async () => {
  const file = photoInput.files?.[0];
  if (!file) { photoStatus.textContent = 'Choose a grocery photo first.'; return; }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { photoStatus.textContent = 'Choose a JPG, PNG, or WebP photo.'; return; }
  if (file.size > 10_000_000) { photoStatus.textContent = 'Choose a photo smaller than 10 MB.'; return; }
  photoButton.disabled = true;
  photoStatus.textContent = 'Finding groceries in your photo…';
  try {
    const dataUrl = await fileDataUrl(file);
    const response = await fetch('/api/extract-image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mimeType: file.type, data: dataUrl.split(',')[1] }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not read the photo.');
    if (!result.items?.length) { photoStatus.textContent = 'No clear groceries were found. For a bill, try a straight, well-lit photo with readable product lines, or type the items.'; return; }
    pantryInput.value = [pantryInput.value.trim(), result.items.join(', ')].filter(Boolean).join(', ');
    pantryQuantity.value = '';
    pantryUnit.value = '';
    pantryPreparation.value = 'unknown';
    pantryInput.focus();
    photoStatus.textContent = `${result.source === 'mock' ? 'Demo items' : 'Recognized items'} added to the text box. Review and select Add groceries.`;
  } catch (error) {
    photoStatus.textContent = error.message || 'Could not read the photo.';
  } finally {
    photoButton.disabled = false;
  }
});

async function checkAiAvailability() {
  let mode = 'file';
  if (location.protocol === 'http:') {
    try {
      const response = await fetch('/api/status', { cache: 'no-store' });
      if (!response.ok) throw new Error('Status unavailable.');
      mode = (await response.json()).mode;
    } catch { mode = 'unavailable'; }
  }
  aiMode = mode;
  const canUseAi = mode === 'ready' || mode === 'mock';
  const canUseVoice = canUseAi && Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  voiceButton.disabled = !canUseVoice;
  documentInput.disabled = !canUseAi;
  documentButton.disabled = !canUseAi;
  photoInput.disabled = false;
  photoButton.disabled = !canUseAi;
  askChef.disabled = !canUseAi || !listedPantryNames().length;
  setupNote.hidden = mode === 'ready';
  setupHelp.hidden = mode === 'mock';
  if (mode === 'file') setupMessage.textContent = 'You opened index.html directly. Local receipt reading works here; AI features need the local server and an API key.';
  else if (mode === 'key-missing') setupMessage.textContent = 'The local server is running, but no OpenAI API key is configured.';
  else if (mode === 'mock') setupMessage.textContent = 'Demo mode is on. Recognized items are synthetic and will not come from your bill.';
  else if (mode === 'unavailable') setupMessage.textContent = 'The local server did not report its AI status. Restart it from this project folder.';
  if (!canUseVoice) voiceStatus.textContent = canUseAi ? 'Microphone support is unavailable in this browser.' : 'Voice input is available after AI setup.';
  if (!canUseAi) {
    documentStatus.textContent = 'Document reading is available after AI setup.';
    photoStatus.textContent = 'AI photo reading is available after AI setup. Use Read selected receipt locally below for JPG bills without a key.';
  }
}

checkAiAvailability();
