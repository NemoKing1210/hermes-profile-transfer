# Browser preview

The browser preview sandbox for this plugin runs on the shared
[`@nemoking/hermes-plugin-preview`](https://github.com/NemoKing1210/hermes-plugin-preview)
framework ([npm](https://www.npmjs.com/package/@nemoking/hermes-plugin-preview)). The framework provides the
shell, themes, mock `@hermes/plugin-sdk`, Codicon font, dev server, live reload and static build
tooling.

## Commands

```bash
npm run preview        # dev server with live reload (default http://127.0.0.1:4173)
npm run preview:open   # dev server and open the default browser
npm run preview:build  # static build in dist/preview/ for GitHub Pages
```

All commands are wrappers around the `hermes-preview` CLI (`hermes-preview dev`,
`hermes-preview dev --open`, `hermes-preview build`). Dev data lives in git-ignored
`.preview-data/`; the static build lives in git-ignored `dist/preview/` and
`.github/workflows/pages.yml` deploys it to GitHub Pages on pushes to `main`.

The published preview is available at <https://nemoking1210.github.io/hermes-profile-transfer/>.

## Plugin files

| File | Purpose |
| --- | --- |
| `preview/config.json` | Plugin identity: title, subtitle, icon, API base, storage key and static backend runtime |
| `preview/preview.js` | `definePreview` wiring: navigation, locales, scenarios, static backend, SDK host hooks and page view |
| `preview/static-backend.js` | Browser-side static backend adapter (`defineStaticBackend`) for GitHub Pages |
| `preview/scenarios.json` | Seed data for the demo scenario: profiles, archive profiles, exports and history |

The static backend covers every API route the desktop page calls (`/health`, `/profiles`,
`/export`, `/exports`, `/import/inspect`, `/import/apply`, `/history`, `/diagnostics`). Uploads are
unavailable in the static preview; use the archive path field on the import tab to exercise the
import flow.

See the [framework README](https://github.com/NemoKing1210/hermes-plugin-preview#readme) and
[CLI reference](https://github.com/NemoKing1210/hermes-plugin-preview/blob/main/docs/cli.md) for
the shell controls, keyboard shortcuts, static-build behavior and how to reuse the framework in
other Hermes plugins.
