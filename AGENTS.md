# Project guidance

- Read `PROJECT_BRIEF.md` and `README.md` before changing the app.
- Build one user-visible feature per `feature/...` branch. Keep each change small and independently demonstrable.
- Use plain browser technology unless a dependency clearly solves a needed problem.
- Use only user-authorized or synthetic data. Never commit secrets, credentials, or employer/customer information.
- Keep `OPENAI_API_KEY` in the server process environment. Use `server.mjs --mock` for development checks unless the user authorizes a paid API call.
- Ask before pushing, publishing, sending messages, spending money, changing access, or deleting important data.
- Run available checks and report what passed, failed, or could not be run. Update the README and `LEARNINGS.md` when behavior changes.

## AI-native-toolkit and skill selection

- Follow the applicable global Codex `AGENTS.md` and **discover installed skills** for each task. The canonical source is [AI-native-toolkit](https://github.com/PSRRhino/AI-native-toolkit); this project's instructions add context, they do not automatically install the toolkit.
- Prefer `idea-to-outcome` for framing, `project-bootstrap` for repository conventions, and `outcome-evaluation` for acceptance checks. Use Superpowers planning, TDD, debugging, and verification skills only when relevant. Load the smallest relevant subset, not every skill.
- If a skill or global instruction is not accessible, state that explicitly and continue with the local project guidance; do not claim to have executed a missing skill.
- For changes affecting an external API, household data, or automation, use the L2 connected-application review in `PROJECT_BRIEF.md`. Mock test cases do not constitute evidence of live API behavior.

## UI conventions

- Follow [UI_GUIDELINES.md](UI_GUIDELINES.md) for all new or changed screens, using **Bootstrap 5.3 design principles** (mobile-first layouts, consistent spacing, accessible forms, semantic feedback).
- The current app uses custom HTML/CSS and JavaScript. **Do not import Bootstrap CSS/JS, install packages, or replace existing components solely to follow the guidelines.** Propose such a migration separately if it has a demonstrated benefit.
- Preserve the existing visual identity and test relevant mobile, keyboard, error, and empty states. Avoid unrelated redesigns.
