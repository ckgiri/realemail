# Contributing to realemail

`npm install`, then `npm run check` for lint, formatting, types, tests and package checks.

- `src/domains.ts` has the lists of providers and endings. A new provider with many users goes into `POPULAR`.
- A real domain that is wrongly corrected goes into `REAL`.
- `node scripts/compare.mjs` shows the accuracy. Please add its numbers to a pull request that changes the rules.
- `npm run test:browser` tests the form helper in three browsers. Run `npx playwright-core install chromium firefox webkit` once before.
- `npm run demo` serves an example page.

A release needs a new version in `package.json`, a section in `CHANGELOG.md`, and a tag such as `v1.0.1`. The release workflow publishes to npm.
