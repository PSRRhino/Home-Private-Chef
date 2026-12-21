# UI guidelines — Home Private Chef

**Goal:** Keep the existing clean, calm, usable interface while making all future UI changes consistent on desktop and mobile.

**Reference:** [Bootstrap 5.3 documentation](https://getbootstrap.com/docs/5.3/getting-started/introduction/), especially [responsive layout utilities](https://getbootstrap.com/docs/5.3/layout/utilities/), [form layout](https://getbootstrap.com/docs/5.3/forms/layout/), [validation](https://getbootstrap.com/docs/5.3/forms/validation/), and [accessibility](https://getbootstrap.com/docs/5.3/getting-started/accessibility/).

## Decision: guidelines, not framework migration

This repository currently uses `styles.css` and vanilla HTML/JavaScript. Treat Bootstrap conventions as **reference patterns**; do not assume Bootstrap classes work unless a future approved task intentionally adds the framework. Preserve existing visual identity and avoid unnecessary third-party dependencies.

## Conventions for future UI changes

1. **Mobile-first responsive layout.** Design usable narrow-screen forms, cards, and shopping lists first; expand with CSS media queries. Avoid horizontal overflow, clipped dialog contents, and controls too small to tap. Test at narrow/mobile and desktop widths.
2. **Predictable spacing and hierarchy.** Use a consistent small spacing scale, legible headings and labels, clear group boundaries, and restrained color. Favor the existing project tokens/styles over introducing competing utility systems.
3. **Accessible forms and feedback.** Each field needs a visible label or equivalent accessible name. Use appropriate HTML input types, explicit button `type`, `aria-describedby` for contextual errors, and text feedback alongside validation color. Do not rely solely on inaccessible custom validation tooltips; Bootstrap's guidance warns about accessibility limitations of some custom client-side validation patterns.
4. **Keyboard and assistive technology.** Preserve visible focus, semantic headings, logical tab order, descriptive button names, and status/error announcements. Ensure dialogs can be opened, used, and closed with keyboard input.
5. **Explicit inventory states.** Distinguish sufficient, insufficient, and uncertain stock with words and quantities, not color alone. Never show an uncertain shopping amount as a verified deficit.
6. **Async service states.** Show progress, empty results, missing-key and quota errors, and whether recipes are real or synthetic. Keep the primary action understandable when services are unavailable.
7. **No silent behavior changes.** Any UI revision must retain local-only/manual entry and mock workflows. Test pantry entry, recipe search, add-to-plan, and shopping review after meaningful layout or interaction updates.

## Before accepting a UI change

Record Pass / Fail / Not run / Blocked for: responsive widths, keyboard focus/labels, empty/error/loading states, and a representative pantry-to-shopping interaction. For work that only changes documentation, mark interactive testing **Not run**; do not imply a browser check was performed.
