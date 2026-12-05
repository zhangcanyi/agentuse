# Repository guidance for coding agents

## Product truth
- This is a static, privacy-first demo tool for cross-border sellers, not a live data platform.
- Never label sample prices, trends, FX rates, shipping costs or dashboard values as live/verified data.
- Preserve the Chinese-first interface and make user-visible caveats explicit where a decision could affect money, tax, customs or compliance.
- Do not add platform integrations, analytics, telemetry, cookies, credential collection or remote data uploads without an explicit product decision and privacy documentation.

## Architecture
- Keep the runtime dependency-free unless a concrete need and maintenance plan justify a dependency.
- Keep pure business calculations in `src/domain.mjs`; keep DOM rendering and browser interactions in `app.js`.
- Build output is generated in `dist/`; do not hand-edit generated files.
- `sw.js` may cache only same-origin app assets. Increment its cache version when changing the offline app shell.
- Static app assets must continue to work when hosted from a subpath, not only from `/`.

## Quality bar
- Add or update automated tests for every change to domain calculations.
- Keep inputs validated and calculations deterministic; avoid hidden assumptions about fees or tax.
- Use semantic HTML, visible keyboard focus, accessible names, and responsive layouts.
- Do not commit secrets, real customer/order data, generated release archives, `dist/`, or `node_modules/`.
- Before submitting, run `npm run check`, `npm run build`, and verify `npm run preview` serves the built app.
- Document data provenance, units, limitations, and setup instructions when adding a data source or business rule.
