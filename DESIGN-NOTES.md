# Portfolio design preview

A redesign of the published static portfolio; HTML, CSS and JavaScript are separate, with project data in `projects.js`. No bundler or install required. Open `index.html` in a browser, or use VS Code Live Server.

## Design choices

- **Hierarchy:** editorial headline, clear primary action, and a featured real project.
- **White space:** measured section padding, compact toolbar, no repetitive rounded cards.
- **Independent identity:** warm paper, deep ink, blue accents, DM Sans with medium-weight (500) headings and regular body text, plus the original burgundy lily beside the wordmark; original project screenshots.
- **Microinteractions:** restrained hover/focus feedback, navigation disclosure and native project dialog.
- **UI states:** category/search combinations, count, empty state and reset; contact sending, success and failure states.
- **Design system:** shared CSS variables, type, button and color rules.
- **Accessibility & performance:** semantic landmarks, skip link, focus styles, labels, keyboard dialog, reduced motion, lazy non-featured images and local fonts. SEO metadata and no-script project links.
- **Conversion:** clear work and contact actions, services, concise project details, demo/source links.

TechStore v2 uses the current React storefront repository, live demo and a fresh screenshot of the published espresso/copper storefront. No changes were made to the original project repositories or existing contact endpoint. Other project screenshots are inherited from the live portfolio. The existing Formspree endpoint is retained; no test inquiry is sent automatically.

## Testing

Run `node --test tests/portfolio.test.cjs` with Node.js. Then open the site on a phone and desktop and test the search, category filters, project dialog (including Escape), navigation and keyboard focus. To test contact delivery, send a deliberate test inquiry and confirm receipt yourself. Preview is separate from the live main branch.
