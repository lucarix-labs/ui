# Contributing

Use Node.js 24 and npm 11. From the repo root, run `npm ci` and `npm run verify`.

- Keep token definitions in `packages/tokens` and use the platform theme provider in each consumer.
- Exercise real behavior, disabled and loading states, RTL, and reduced motion when changing components.
- Add a focused test and update the relevant foundation guide for public API changes.
- Keep shared field behavior in `packages/hooks`. Exercise both platform adapters and update the examples in `apps/docs/app/web-examples.tsx` and `apps/native-demo/ReferenceExamples.tsx`.
- For motion changes, check the web and native entry points with reduced motion enabled and with interrupted transitions.
- Review planned release changes with the maintainer before publishing.
