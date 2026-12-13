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
