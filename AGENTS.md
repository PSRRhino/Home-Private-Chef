# Project guidance

- Read `PROJECT_BRIEF.md` and `README.md` before changing the app.
- Build one user-visible feature per `feature/...` branch. Keep each change small and independently demonstrable.
- Use plain browser technology unless a dependency clearly solves a needed problem.
- Use only user-authorized or synthetic data. Never commit secrets, credentials, or employer/customer information.
- Keep `OPENAI_API_KEY` in the server process environment. Use `server.mjs --mock` for development checks unless the user authorizes a paid API call.
- Ask before pushing, publishing, sending messages, spending money, changing access, or deleting important data.
- Run available checks and report what passed, failed, or could not be run. Update the README and `LEARNINGS.md` when behavior changes.
