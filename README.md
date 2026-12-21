# Home Private Chef

A browser application for tracking grocery quantities, finding online high protein recipes from pantry stock, planning home meals, and preparing a grocery list. The next feature branch will calculate shopping needs from selected online meal prep recipes.

## Development conventions

This project uses the reusable [AI-native-toolkit](https://github.com/PSRRhino/AI-native-toolkit) as an optional source of global skills and governance (installed skills are independent of GitHub hosting). Read [AGENTS.md](AGENTS.md) for project-specific instructions, [Bootstrap-aligned UI guidelines](docs/UI_GUIDELINES.md) for responsive/accessibility conventions, and [EVALUATION.md](EVALUATION.md) for current acceptance status. **Bootstrap is a design reference, not a loaded CSS framework.**

## Try it

Open `index.html` in a current desktop or mobile browser. Enter one grocery name, its available amount, a unit, and whether it is **as bought** or **cooked/prepared** under **Cook from your kitchen**, then select **Add groceries**. The same food can have separate raw and cooked amounts. Use **Edit** beside a saved item to change its amount or state, including zero. If you enter several comma-separated names at once, they are saved with **amount unknown** until you edit them. Existing pantry entries retain their amounts but show **state unknown** until you review them. A zero amount is excluded from current meal idea matching. Select **Try a sample week** to see a filled plan, or **Add a meal** to create your own. Use the arrows to change weeks. The grocery list below the plan combines ingredients for the selected week. Tick off items as you shop, or select **Print list**. Add prep tasks below the grocery list, optionally tying each task to a planned meal. Data is saved in that browser's local storage.

Under **Your meal preferences**, edit preferred cuisines, foods to avoid, minimum protein per serving, default servings, and office-lunch preference. These settings are saved in this browser. Online recipe search uses the cuisine, exclusion, protein, and serving settings; the older basic meal ideas do not.

## Online recipes from your pantry

Online recipe search uses a separate [Spoonacular API key](https://spoonacular.com/food-api/console), not an OpenAI key. Store it only in the local server process environment. In a PowerShell terminal from this project folder:

```powershell
$env:SPOONACULAR_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Spoonacular API key' -AsSecureString)).Password
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" .\server.mjs
```

Open `http://127.0.0.1:8765/` and select **Find online recipes**. The app searches by pantry names and your cuisine, exclusion, and protein settings; it then checks recipe amounts against available stock. Each result shows ingredient needs, steps, estimated per-serving nutrition, and a link to the original source. Amount or preparation matches that cannot be verified are labeled for review. The office-lunch preference is saved but does not yet filter online results. Spoonacular's [free plan](https://spoonacular.com/food-api/pricing) has a daily quota. A missing key or exhausted quota is shown in the app. No recipe detail is saved in browser storage.

Choose a date, meal slot, and servings on a recipe card, then select **Add to plan**. In the grocery section, select **Calculate what to buy**. The app fetches the planned online recipes' ingredient amounts at that moment, combines them with manually entered meals, and subtracts matching pantry quantities once. Unknown amounts, incompatible units, and different food states are marked **Check**. The calculated list is temporary; recalculate after changing the plan or pantry. Only an online recipe's ID, title, and image URL plus your plan choices are saved. The older manual ingredient checklist remains available separately.

To inspect the flow without a key, run the server with `--mock`. The app labels its synthetic results as a demo; they are not internet recipes.

## Voice, document, and photo input

AI voice, document, and photo input need the local server and an [OpenAI API key](https://developers.openai.com/api/docs/quickstart). Local receipt OCR above does not. API billing is separate from ChatGPT. Open the project in VS Code, then run these commands in its PowerShell terminal. The key prompt hides what you type and does not put the key in a source file:

```powershell
$env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'OpenAI API key' -AsSecureString)).Password
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" .\server.mjs
```

Then open `http://127.0.0.1:8765/` in your browser. Node.js 20 or newer can also run the service with `node server.mjs`. Opening `index.html` directly supports text entry and local receipt OCR but disables voice, document, and AI requests. Starting the app at `127.0.0.1` creates a different browser storage origin from opening `index.html` directly, so previously saved local data will not appear there.

If API sign-in shows `enterprise_sso_login_unavailable`, key creation is blocked by account access, not by this app. [OpenAI's SSO troubleshooting guide](https://help.openai.com/en/articles/10489721-troubleshooting-sso-workspace-access-and-domain-verification) says to confirm the intended tenant and API organization and use only a sign-in method already linked to the account and permitted for that product. Ask the relevant API organization administrator to check access; if there is no permitted sign-in path, [contact OpenAI Support](https://help.openai.com/en/articles/6614161-how-can-i-contact-support) and include the error screen's **Copy diagnostics** details privately. Do not send passwords, one-time codes, or API keys. Local receipt OCR remains available without the key; `--mock` uses synthetic AI results and cannot read a real bill through the AI button.

Select **Record voice list**, speak your groceries, then stop. The app transcribes the recording through OpenAI and puts the transcript in the text box for review. Select **Add groceries** to save it. A browser with microphone support and permission is required.

For a grocery document, choose a PDF, DOCX, TXT, or CSV file under 10 MB and select **Read document**. The app sends it to the [OpenAI Responses API](https://developers.openai.com/api/docs/guides/file-inputs), shows recognized food names in the text box, and waits for your review before saving. Only choose documents you are comfortable sending to that service.

For groceries or a shopping bill, choose a JPG, PNG, or WebP under 10 MB and select **Read photo**. On a phone, the file picker can offer the camera. The app uses the [OpenAI vision input](https://developers.openai.com/api/docs/guides/images-vision) to read receipt product lines or identify visible foods, then shows names for review before saving. For bills, take a straight, well-lit photo with readable text and crop out loyalty or payment details you do not need to send. Uncertain items may be missed.

Select **Ask chef for more ideas** to request three new meal ideas from saved pantry names. The local service sends those names to OpenAI and compares every suggested ingredient back to the saved pantry before labeling it “on hand.” The ideas are not full recipes and are not saved to the meal plan automatically.

To try recognition and suggestions without an API key or paid calls, start the server with `node server.mjs --mock`. Mock results are synthetic and labeled in the app.

## Current status

- **Real:** saved meal preferences; quantity-aware pantry input with separate unprepared and cooked stock; local meal idea matching; weekly planning, meal creation and removal, pantry-adjusted grocery calculation, combined manual grocery checklist, print view, prep task checklist, sample meals, and browser storage. Online Spoonacular recipe search and recipe-to-plan grocery calculation are implemented with mock and provider-response tests, but have not been exercised with a real key. Existing OCR controls remain in the app, but OCR is paused in the new build sequence. Voice recording, document extraction, AI photo extraction, and AI meal suggestions have only been tested with mock service responses.
- **Limits:** The older basic meal ideas still match ingredient names only. Online ingredient names and units may differ from your pantry; the app marks uncertain comparisons for review. Nutrition values come from the provider and are estimates. Recipe exclusion screening is a preference aid, not an allergy guarantee. The office-lunch preference is not yet applied. Receipt OCR recognizes text and matches a conservative food vocabulary; unfamiliar products may be missed, and photo quality affects results. Its OCR code and language data come from third-party CDNs, so internet access is needed on first use, but the photo stays in the browser. Data stays in one browser profile and is lost if that profile's site data is cleared. There is no account or sync. A voice recording is sent to OpenAI when you stop; a document or AI photo is sent only after you select its **Read** button; pantry names are sent only when you select **Ask chef for more ideas**. No employer or customer data is needed.

## Verified result

See `LEARNINGS.md` for checks run on this branch. The app uses plain HTML, CSS, and JavaScript plus a local Node service for OpenAI requests. No package installation is needed when using VS Code's bundled runtime on this computer.

## Lesson

Saving ingredient names, quantities, and units with each meal lets the grocery list combine repeated ingredients. A changed quantity makes a new checklist item so an old tick does not falsely mark it as bought.

Prep tasks are user-written, since meal names and ingredients alone do not tell the app what cooking steps are safe or useful to do ahead.

Separating pantry inventory from the grocery list avoids confusing ingredients you own with ingredients you still need to buy.
