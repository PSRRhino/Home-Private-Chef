# Project guidance

Read `PROJECT_BRIEF.md`, `README.md`, and `docs/UI_GUIDELINES.md` before making changes to this project. For acceptance work, also read `EVALUATION.md`.

## AI-native-toolkit and skill selection

- The canonical reusable toolkit is [PSRRhino/AI-native-toolkit](https://github.com/PSRRhino/AI-native-toolkit). Its globally installed skills and global `AGENTS.md` complement these project-specific instructions; the GitHub repository does **not** automatically install or activate them.
- Discover skills available **in the active agent runtime**, then load the smallest relevant set. Typical matches: `idea-to-outcome` (outcome framing), `project-bootstrap` (repository structure), `outcome-evaluation` (acceptance checks); select Superpowers planning/testing/review skills for nontrivial engineering. Token skills are optional and used only when requested/relevant.
- If a skill or governance document cannot be accessed, disclose the gap instead of claiming it was applied. Do not fetch, install, or execute third-party skills without review and permission.

## Scope, UI and engineering

- Build one independently demonstrable feature per `feature/...` branch. Preserve existing behavior and unrelated files; favor plain HTML, CSS and JavaScript.
- Use Bootstrap 5.3 **UI design guidelines** in [docs/UI_GUIDELINES.md](docs/UI_GUIDELINES.md) for responsive layout, spacing, form labels, validation and accessibility. Bootstrap is **not currently an installed project dependency**. Do not add a CDN, CSS/JS package, or rewrite existing styles without an explicit decision.
- For nontrivial changes define acceptance checks first, run existing synthetic/model tests, then verify the key browser journey when supported. Report Pass / Fail / Not run / Blocked honestly.

## Privacy and approval

- Apply the L2 connected-application inventory and approval boundaries in `PROJECT_BRIEF.md`. Use only authorized/synthetic data; never commit secrets, API keys, or employer/customer material.
- Keep `OPENAI_API_KEY` and `SPOONACULAR_API_KEY` server-side. Use `server.mjs --mock` for service checks; no paid or live API calls without approval.
- Ask before pushing, publishing, sending messages, spending, changing access, installing dependencies, or deleting important data. Keep `README.md`, `LEARNINGS.md`, and `EVALUATION.md` aligned with observed changes.
