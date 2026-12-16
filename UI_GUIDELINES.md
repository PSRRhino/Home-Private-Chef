# Home Private Chef — Bootstrap-aligned UI guidelines

**Scope:** Guidance for future UI changes in this repository. **Bootstrap 5.3 design conventions, not a Bootstrap framework installation.** The app currently uses custom `index.html`, `styles.css`, and vanilla JavaScript. Preserve its visual identity and existing interactions. Only introduce framework CSS, JavaScript, or dependencies in a separately approved implementation task.

## Responsive layout

- Design mobile-first. Build a readable single-column flow at narrow widths, then expand pantry, recipe cards and planner grids as space permits.
- Use predictable container widths and consistent gutters. Use Bootstrap's standard breakpoint vocabulary as a *reference*: `sm ≥576px`, `md ≥768px`, `lg ≥992px`, `xl ≥1200px`, `xxl ≥1400px`. Do not add media queries for every tier when the existing design needs fewer.
- Avoid horizontal overflow at 320px and 375px. Recipes, long ingredient names, plan cards and forms should wrap; no information should disappear on mobile.
- Check representative mobile, tablet and desktop widths and avoid fixed heights for dynamic results.

## Spacing and hierarchy

- Favor one spacing scale based on `rem` (roughly 0.25rem steps), consistent section rhythm, and a single direction for stacked vertical margins.
- Use the existing typography, colors and card treatment. Keep semantic heading hierarchy; use one page `h1` followed by meaningful section headings.
- Distinguish primary actions (e.g. finding recipes, saving a meal), secondary actions and destructive actions consistently. Preserve sufficient touch-target sizing.
- Prefer native layout features (CSS Grid/Flexbox) instead of introducing a JS-based layout dependency.

## Forms and feedback

- Give every input an explicit label. Group related stock quantity, unit, food state, servings and filters visually and semantically. Use the appropriate input type and validation attributes.
- Use explicit `type=\"button\"` for non-submit controls inside forms; validate in JavaScript/server code as needed rather than relying solely on HTML attributes.
- Put actionable error messages near the relevant field. Associate hints and errors using `aria-describedby` where appropriate. Report dynamic successes/errors through suitable live regions without excessive announcements.
- Preserve entered values if a request fails. Show loading, empty, successful and error states for recipe searches, uploads and shopping calculation. Disable actions only while appropriate, with visible reason.

## Accessibility and safety

- Keep native buttons/links instead of clickable generic containers. Ensure all controls can be reached and operated by keyboard with a visible focus indicator.
- Provide meaningful accessible names for icon-only actions, and do not rely on color alone for pantry status `enough`, `buy`, or `check`.
- Avoid misleading exact grocery numbers when quantities, units or preparation states are uncertain. Display **Check** and clarify what to verify.
- Do not silently drop local data or trigger a provider call simply because a component renders. Confirm before actions that publish, send or incur charges.

## UI acceptance checklist (use only when UI changes)

- [ ] Existing visual identity retained; no unapproved framework dependency.
- [ ] No overflow or clipped essential content at 320px/375px, tablet and desktop widths.
- [ ] Add/edit pantry, search, plan, grocery list and error/empty states remain usable.
- [ ] Keyboard tab order, focus visibility, labels and meaningful status messages verified.
- [ ] Touch controls, text contrast and scalable text checked.
- [ ] Evidence recorded in `EVALUATION.md` as Pass/Fail/Not run/Blocked; avoid claims for tests not performed.

## References

- [Bootstrap 5.3 breakpoints](https://getbootstrap.com/docs/5.3/layout/breakpoints/)
- [Bootstrap 5.3 form layouts](https://getbootstrap.com/docs/5.3/forms/layout/)
- [Bootstrap 5.3 Reboot conventions](https://getbootstrap.com/docs/5.3/content/reboot/)

This is a design reference, **not** a dependency manifest or evidence that Bootstrap classes are currently used.
