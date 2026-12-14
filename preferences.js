const preferencesForm = document.querySelector('#preferences-form');
const preferencesStatus = document.querySelector('#preferences-status');

function showPreferences() {
  const saved = PreferencesModel.load(localStorage);
  preferencesForm.elements.cuisines.value = saved.cuisines.join(', ');
  preferencesForm.elements.excluded.value = saved.excluded.join(', ');
  preferencesForm.elements.minProtein.value = String(saved.minProtein);
  preferencesForm.elements.servings.value = String(saved.servings);
  preferencesForm.elements.officeLunches.checked = saved.officeLunches;
}

preferencesForm.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const next = PreferencesModel.validate({
      cuisines: preferencesForm.elements.cuisines.value,
      excluded: preferencesForm.elements.excluded.value,
      minProtein: preferencesForm.elements.minProtein.value,
      servings: preferencesForm.elements.servings.value,
      officeLunches: preferencesForm.elements.officeLunches.checked
    });
    if (!PreferencesModel.save(localStorage, next)) throw new Error('This browser could not save your preferences.');
    preferencesStatus.textContent = 'Preferences saved. Online recipes will use them when connected. The basic ideas below still match names only.';
    document.dispatchEvent(new Event('preferences-changed'));
  } catch (error) { preferencesStatus.textContent = error.message; }
});

showPreferences();
