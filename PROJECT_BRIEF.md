# Project brief

**User:** A home cook planning meals and shopping for their household.

**Problem:** Deciding what to cook and remembering every ingredient for the shop takes repeated effort.

**Outcome:** Plan a week of meals, then prepare a combined grocery list from that plan.

**First slice:** A local weekly meal planner with meals, servings, and structured ingredients on `feature/meal-planning`.

**Acceptance criteria:**

1. Add a meal to a chosen day with servings and optional ingredients.
2. View meals across weeks, remove a meal, and retain changes after reloading the browser.
3. Reject an incomplete ingredient row instead of saving unusable grocery data.

**Data and permissions:** Household meal information is entered by the user and stored only in their browser. The sample plan is synthetic. External services and AI model calls are outside this first feature.

**Second slice:** On `feature/grocery-list`, generate and check off a grocery list by combining ingredients from the selected week. Keep separate units separate and show meals that lack ingredients.

**Third slice:** On `feature/prep-checklist`, let the user write, associate, and check off prep tasks for the selected week.

**Possible later feature:** Suggest recipes or prep jobs with AI, with clear source information and user review before saving anything.
