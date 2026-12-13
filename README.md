# Home Private Chef

A small browser application for planning home meals, preparing a grocery list, tracking prep jobs, and finding meal ideas from ingredients you have.

## Try it

For text-only use, open `index.html` in a current desktop or mobile browser. Enter comma-separated groceries in **Cook from your kitchen** to see meal ideas, ranked by matching ingredients. Select **Try a sample week** to see a filled plan, or **Add a meal** to create your own. Use the arrows to change weeks. The grocery list below the plan combines ingredients for the selected week. Tick off items as you shop, or select **Print list**. Add prep tasks below the grocery list, optionally tying each task to a planned meal. Data is saved in that browser's local storage.

## Voice and document input

Voice and document input need the local server and an [OpenAI API key](https://developers.openai.com/api/docs/quickstart). API billing is separate from ChatGPT. Set `OPENAI_API_KEY` in your terminal environment without putting the value in a source file, then run `node server.mjs` with Node.js 20 or newer. Open `http://127.0.0.1:8765/`. On this machine, VS Code's bundled Node runtime also worked for a local test:

```powershell
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" .\server.mjs
```

Select **Record voice list**, speak your groceries, then stop. The app transcribes the recording through OpenAI and puts the transcript in the text box for review. Select **Add groceries** to save it. A browser with microphone support and permission is required. Starting the app at `127.0.0.1` creates a different browser storage origin from opening `index.html` directly, so previously saved local data will not appear there.

For a grocery document, choose a PDF, DOCX, TXT, or CSV file under 10 MB and select **Read document**. The app sends it to the [OpenAI Responses API](https://developers.openai.com/api/docs/guides/file-inputs), shows recognized food names in the text box, and waits for your review before saving. Only choose documents you are comfortable sending to that service.

## Current status

- **Real:** text pantry input and local meal idea matching, weekly planning, meal creation and removal, combined grocery list, shopping checkboxes, print view, prep task checklist, sample meals, browser storage. Voice recording and document extraction are implemented but have only been tested with mock service responses.
- **Planned:** photo grocery input.
- **Limits:** data stays in one browser profile and is lost if that profile's site data is cleared. There is no account or sync. Pantry matching uses names, not quantities, and a small set of illustrative meal ideas. Check amounts and full cooking instructions yourself. Grocery ingredients must match after case and surrounding spaces are removed to combine; different units stay separate. A voice recording is sent to OpenAI when you stop; a document is sent when you select **Read document**. No employer or customer data is needed.

## Verified result

See `LEARNINGS.md` for checks run on this branch. The app uses plain HTML, CSS, and JavaScript with no package installation or external service.

## Lesson

Saving ingredient names, quantities, and units with each meal lets the grocery list combine repeated ingredients. A changed quantity makes a new checklist item so an old tick does not falsely mark it as bought.

Prep tasks are user-written, since meal names and ingredients alone do not tell the app what cooking steps are safe or useful to do ahead.

Separating pantry inventory from the grocery list avoids confusing ingredients you own with ingredients you still need to buy.
