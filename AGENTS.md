# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express application. `server.js` mounts the API and serves the browser app; `config.js` contains shop, tax, inventory, and coupon settings. Keep HTTP handlers in `routes/` and reusable business logic in `lib/` (pricing, tax, inventory, orders, ledger, reporting, and invoice rendering). Browser assets belong in `public/`, persistent sample/application data is in `data/db.json`, and architecture documentation is in `docs/`. There is no test directory or build output currently.

## Build, Test, and Development Commands

- `npm start` starts the Express server using `node server.js` (default port 3000; `PORT` can override it).
- `npm test` is a placeholder that exits with an error because no test suite is configured.
- There is no build, lint, or formatting command configured. Do not describe a change as tested unless you actually exercised the relevant behavior.

## Coding Style & Naming Conventions

Match the existing CommonJS style: `require()` imports, `module.exports`/`exports`, two-space indentation, semicolons, and single-quoted strings. Use lowercase filenames such as `lib/pricing.js`; use descriptive camelCase for functions and variables. Keep route-specific request/response handling in `routes/` and share calculations or persistence behavior through `lib/`. There is no formatter or linter configuration, so keep diffs focused and consistent with nearby code.

## Testing Guidelines

No framework, test files, or coverage target is present. For changes to calculations, add focused tests if introducing a test framework is in scope; cover rounding, coupon limits, GST slab selection, and boundary quantities. For route changes, verify valid and invalid requests and resulting database changes. Do not rely on `npm test` as validation until its placeholder is replaced.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so no repository-specific commit convention could be confirmed. Use a concise imperative summary, for example `Fix invoice GST slab calculation`. Pull requests should explain the user-visible behavior, identify affected routes/modules, describe validation performed, and include UI screenshots for browser-facing changes.

## Security & Data Handling

Do not commit real credentials or customer data. `data/db.json` is mutable application data; avoid replacing or resetting it during development. Treat values from requests as untrusted and validate them at the route boundary. Keep coupon, tax, and inventory rules consistent across checkout and invoice calculations.
