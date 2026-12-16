# Learnings

## 2026-12-13 — Meal planning feature

- **Capability:** A browser can hold a weekly meal plan with structured ingredients without a backend.
- **Decision:** Start with a local application and make grocery list generation the next branch. AI assistance can be added after the core planning flow is useful.
- **Surprise:** Node and Python are not on this machine's command path, so the first feature uses no build step.
- **Reusable pattern:** Store a meal's day, slot, servings, and ingredient quantity/unit/name together so shopping features can reuse them.
- **Next experiment:** Combine ingredients from the selected week and let the user tick items off while shopping.

**Checks:** JavaScript syntax compiled successfully in a Node VM. A browser interaction check was attempted with local Edge headless mode, but it did not return a result; the add/save/reload journey remains unverified in a browser.

## 2026-12-13 — Grocery list feature

- **Capability:** Matching ingredient names and units can be combined across the selected week, then checked off or printed.
- **Decision:** Keep unit types separate, since converting household measures automatically could give an inaccurate shopping quantity.
- **Edge case:** Meals with no ingredients are called out beneath the list; invalid or zero quantities are excluded from aggregation.
- **Check:** JavaScript syntax compiled in a Node VM. A fixture with `100 g` and `50 g` spinach produced `150 g`, while `2 pieces` stayed separate. Browser interaction and print layout remain unverified.
- **Next experiment:** Let the user plan one prep session from their selected meals.

## 2026-12-13 — Prep checklist feature

- **Capability:** A weekly prep task can be linked to a planned meal and marked done.
- **Decision:** Keep prep steps user-written. Meal titles and ingredient quantities do not provide enough detail to generate reliable cooking instructions.
- **Reusable pattern:** Store the weekly task and completion state together, while referring to a meal by its ID when relevant.
- **Check:** JavaScript syntax compiled in a Node VM; all referenced HTML IDs exist; malformed saved prep tasks were filtered in a fixture. Browser interaction remains unverified.
- **Next experiment:** Ask the user whether recipe suggestions, repeatable meals, or AI-assisted planning would save them the most time.

## 2026-12-13 — Pantry-based meal ideas

- **Capability:** Text pantry items can be saved separately from the shopping list and matched to a small set of meal ideas.
- **Decision:** Rank by key ingredient coverage and show missing items. The user chose an online AI service with their own API key for later voice, document, and photo recognition.
- **Limit:** Pantry quantities are not known, so a complete ingredient-name match does not prove there is enough food to cook the meal.
- **Next experiment:** Bring recognized items from voice, documents, and photos into the same pantry review flow.

## 2026-12-13 — Voice pantry input

- **Capability:** A local service can accept a recording and transcribe it with a server-side OpenAI key; the browser presents text for review before saving.
- **Decision:** Use Node's built-in HTTP server and browser MediaRecorder. PowerShell script execution is blocked on this machine; VS Code's bundled Node runtime ran the service without changing machine policy.
- **Check:** The local mock server served the app, returned a synthetic transcript for valid audio data, and rejected an image sent to the audio endpoint. A real OpenAI request and microphone interaction were not run.
- **Next experiment:** Extract groceries from a document, then a photo, using the same review step.

## 2026-12-13 — Document pantry input

- **Capability:** A grocery PDF, DOCX, TXT, or CSV can be submitted to the OpenAI Responses API through the local service, with structured food item output placed in the pantry text box for review.
- **Decision:** Limit files to 10 MB and allow only four document formats. Files stay out of browser storage unless the user confirms the extracted names.
- **Check:** The mock endpoint returned synthetic items for a PDF and rejected an unsupported extension with HTTP 400. A real OpenAI request and browser file selection were not run.
- **Next experiment:** Apply the same review flow to a grocery photo.

## 2026-12-13 — Photo pantry input

- **Capability:** A photo can be analyzed for visible food items through the local service, with names reviewed before saving.
- **Decision:** Limit input to JPG, PNG, and WebP under 10 MB. Ask the model to omit unclear items rather than invent them.
- **Check:** The mock endpoint returned synthetic items for a PNG and rejected an unsupported MIME type with HTTP 400. A real OpenAI request and mobile camera interaction were not run.
- **Next experiment:** Generate more varied meal ideas from saved pantry items, while showing the exact ingredients used and still needed.

## 2026-12-13 — AI meal suggestions

- **Capability:** The local service can request structured meal ideas from pantry names and label each key ingredient as on hand or missing by checking the saved pantry list.
- **Decision:** AI ideas remain a separate, optional action. The built-in suggestions continue to work without an API key or paid call.
- **Check:** The mock endpoint returned a meal with `carrot` and `rice` marked on hand and `yogurt` missing; an empty pantry received HTTP 400. A real OpenAI request and browser interaction were not run.
- **Next experiment:** Use real household input after the user configures their own key and confirms API use, then review recognition mistakes and suggestion usefulness.

## 2026-12-13 — Shopping bill upload diagnosis

- **Root cause observed:** The user opened `index.html` directly and had no API key configured. In that mode the existing app disabled **Read photo**, even though its JPG file picker remained usable.
- **Change:** The app now disables the file picker too and explains the local server and key setup. A `/api/status` endpoint distinguishes real, mock, and missing-key modes. The image prompt now handles printed shopping bill lines as well as visible groceries.
- **Check:** The browser setup function disabled bill upload and showed the expected message in simulated file and missing-key modes. The local service accepted a JPG in mock mode, reported `mock` and `key-missing` correctly, and returned HTTP 503 for a real-mode JPG request without a key. Real bill recognition remains unverified until a key and an authorized bill are available.

## 2026-12-13 — API account access

- **Blocker:** API sign-in showed `enterprise_sso_login_unavailable` before key creation. This is an account and product SSO issue outside the app.
- **Decision:** Link the official SSO and support instructions in setup guidance. Keep text pantry entry available while real recognition is blocked.
- **Next experiment:** Once an approved API sign-in path is available, test one redacted bill and review the extracted items before adding them to the pantry.

## 2026-12-13 — Local receipt OCR

- **Capability:** A JPG receipt can be read in the browser without an OpenAI API key. The app extracts food names into the pantry review box and shows raw OCR text for corrections.
- **Decision:** Use Tesseract.js with German language data, loaded when needed. The photo stays in the browser; OCR assets require an internet connection on first use.
- **Limit:** The food matcher is conservative and may omit unfamiliar items or misread blurred lines. The user must review before saving.
- **Checks:** A receipt-style parser fixture recognized 29 foods, including abbreviated German items, and excluded non-food product lines. JavaScript syntax checks passed. The CDN script URL returned HTTP 200. A browser run against the uploaded JPG was blocked by automatic approval review, so actual OCR accuracy and the click-through remain unverified.

## 2026-12-13 — Quantity pantry

- **Capability:** Save and edit available amounts with g, kg, ml, l, or pieces; migrate earlier name-only pantry entries to unknown amount without deleting the old data.
- **Decision:** Preserve multi-name text input for existing import flows. A quantity applies only when one grocery is entered; lists can be edited item by item. Zero means no available stock and does not feed current meal idea matching.
- **Next experiment:** Add export/import backup on its own branch, then store meal preferences and connect online recipes.
- **Checks:** Pantry model tests passed for v1 migration, unknown/zero amounts, input validation, incompatible units, save failure, and reload. A DOM fixture passed for adding, editing, zero stock, multi-name entry, and rejecting a negative amount. JavaScript syntax checks passed. A reviewer found that a single imported item could inherit an unfinished amount; import handlers now clear those fields. Live browser interaction remains unverified. Automatic approval review blocked a local server smoke test that would start and stop a test process.

## 2026-12-13 — Pantry preparation state

- **Capability:** The same food can be recorded separately as unprepared or cooked/prepared, so a correction like “that chicken is already cooked” does not overwrite raw stock.
- **Decision:** Existing quantity records migrate to state unknown. Import flows also use unknown state until reviewed.
- **Check:** Model tests cover migration, separate stock records, and collision prevention. The pantry UI fixture covers add/edit with the new state field.

## 2026-12-14 — Meal preferences

- **Capability:** Save cuisines, avoided foods, minimum protein per serving, servings, and office-lunch preference locally.
- **Decision:** Default to Indian, Asian, and fusion; avoid fish, beef, pork, and lemongrass. Settings remain editable and are explicitly marked as not yet applied to old basic ideas.
- **Check:** Model and form fixture tests passed for defaults, validation, and persistence. Live browser interaction remains unverified.

## 2026-12-14 — Online recipe suggestions

- **Capability:** Search Spoonacular from pantry names and saved preferences, then show steps, ingredients, source, estimated nutrition, and stock status without saving provider recipe details.
- **Decision:** Keep the API key in the local server environment and use the `x-api-key` header. Reject recipes without steps, full macro values, or the desired protein minimum; screen excluded foods in ingredients and flag uncertain pantry comparisons.
- **Checks:** Mock HTTP search returned a synthetic labeled recipe; the new static script returned HTTP 200. Model and provider-response tests passed, including excluded food, missing key, and quota handling. No real Spoonacular call or browser click-through was run.

## 2026-12-14 — Recipe-to-plan grocery calculation

- Tested the synthetic recipe detail route and a simulated Spoonacular detail response with a server-side key header. No real Spoonacular request was made because a key is not configured.
- The calculation test covers repeated planned servings, combining manual and online recipe ingredients, g/kg conversion, pantry deduction, and a cooked-versus-unprepared review case.
- Recipe details and calculated shopping amounts are kept in memory only. Saved plans contain the provider recipe ID, title, image URL, and the user's date, meal slot, and servings.
