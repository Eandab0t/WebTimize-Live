# Contributing

Keep changes small, reversible and evidence-backed.

## Before opening a change

- Run `npm test`.
- Run `npm run lint:profiles` when profiles or profile tooling change.
- Run `npm run build` when extension packaging or manifests change.
- Keep browser profiles, captures, raw reports and experiments under ignored `__development/`.
- Do not commit credentials, local paths, generated build trees or raw private evidence.

## Extension safety

Keep host permissions and profile selectors narrow. Add tests for settings migration, restoration,
message boundaries and any permission or network-rule change. Browser evidence is validation for the
tested pages, not a claim that every third-party page is safe.

## Releases

Do not create tags, submit to a browser store or publish an archive without maintainer approval.
Release archives must contain only shipped extension files, `manifest.json` and `LICENSE`.
