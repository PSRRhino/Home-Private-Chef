# Project brief

**User:** A home cook planning meals and shopping for their household.

**Problem:** Deciding what to cook and remembering every ingredient for the shop takes repeated effort.

**Outcome:** Maintain available grocery quantities, discover high protein meal prep recipes from those groceries, then prepare a grocery list for the meals chosen for the week.

**First slice:** A local weekly meal planner with meals, servings, and structured ingredients on `feature/meal-planning`.

**Acceptance criteria:**

1. Add a meal to a chosen day with servings and optional ingredients.
2. View meals across weeks, remove a meal, and retain changes after reloading the browser.
3. Reject an incomplete ingredient row instead of saving unusable grocery data.

**Data and permissions:** Household meal information is entered by the user and stored only in their browser. The sample plan is synthetic. External services and AI model calls are outside this first feature.

**Second slice:** On `feature/grocery-list`, generate and check off a grocery list by combining ingredients from the selected week. Keep separate units separate and show meals that lack ingredients.

**Third slice:** On `feature/prep-checklist`, let the user write, associate, and check off prep tasks for the selected week.

**Fourth slice:** On `feature/pantry-suggestions`, accept text inventory and rank transparent meal ideas by matching ingredient names. Show missing key ingredients; never imply known quantities.

**User choice for later input features:** Use an online AI service with their own API key for voice, document, and photo recognition. Keep the key server-side; never commit or store it in browser storage. No paid calls during development without separate authorization.

**Fifth slice:** On `feature/voice-pantry-input`, record a grocery list, send it through a local service for transcription, and require review before adding it to the pantry. Use mock responses for development tests.

**Sixth slice:** On `feature/document-pantry-input`, accept a grocery PDF, DOCX, TXT, or CSV; extract food names through the same local service; and require review before adding them to the pantry.

**Seventh slice:** On `feature/photo-pantry-input`, accept a grocery JPG, PNG, or WebP; identify visible food through the same local service; and require review before adding it to the pantry.

**Eighth slice:** On `feature/ai-meal-suggestions`, request three fresh ideas from saved pantry names. Compute which suggested ingredients are on hand in the local service, show missing items, and never save an idea automatically.

**Revised direction (2026-12-13):** Use a quantity-aware pantry and online Spoonacular recipes with ingredients, steps, and per-serving nutrition. Prefer Indian, Asian, and fusion; avoid fish, beef, and pork. Support both directions: pantry to recipes and chosen meal prep recipes to shopping deficits. Pause OCR work. See the approved design under `docs/superpowers/specs/` for the branch sequence.

## Current governance classification — L2 connected application

This current scope is broader than the first local-only slice described above. It uses a local Node HTTP service to access Spoonacular and optional OpenAI API endpoints, handles user-entered household meal and pantry information, and uses browser localStorage. Treat it as **L2** under the [AI-native-toolkit governance policy](https://github.com/PSRRhino/AI-native-toolkit/blob/main/governance/GOVERNANCE.md); this is a project risk classification, not a production security certification.

- **Purpose / acceptance:** Users should be able to manage stock, select suitable recipes and calculate shopping requirements. The ongoing acceptance checks are defined in [EVALUATION.md](EVALUATION.md).
- **Data:** Use synthetic examples in development. Pantry/meal/preference data remain in browser storage, while API requests transmit only the data disclosed to the user. Do not use employer/customer information or commit personal receipts, secrets or API keys.
- **Tools and permissions:** Browser and localhost Node server; Spoonacular for recipe search/details and optional OpenAI for voice/document/image/suggestion features. Store both service keys only in the server process environment and grant minimum necessary access.
- **External effects:** API calls can consume quotas or incur charges. Use `--mock` and local fixtures for development; obtain approval before real/paid calls, changes to remote repositories, publication or deployment.
- **Verification / recovery:** Validate with mock and error-path tests; mark live calls and browser journeys Not run until actually checked. Preserve existing local data during modifications. Export/import backup is planned but **not yet implemented**, so browser storage must not be treated as durable recovery.

## UI design conventions

Follow [UI_GUIDELINES.md](UI_GUIDELINES.md): Bootstrap-inspired mobile-first grid, spacing, form controls and accessibility, implemented with existing lightweight CSS until a separate Bootstrap framework adoption is explicitly approved. This sets design rules but does not assert that Bootstrap has been installed.
