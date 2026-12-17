# AGENTS.md

Guidance for AI coding agents working in this repository. Humans will find
[CONTRIBUTING.md](CONTRIBUTING.md) friendlier; the rules are the same.

## What this repository is

A Hermes Agent plugin with two halves in one folder:

- **Python** (`__init__.py`, `dashboard/`) — the FastAPI router mounted at
  `/api/plugins/hermes-profile-transfer/`, backed by the stdlib-only
  `dashboard/hermes_profile_transfer/` package. FastAPI is provided by Hermes and never imported
  from the runtime package.
- **JavaScript** (`desktop/src/`) — the desktop page bundled by esbuild into the committed
  `desktop/plugin.js`.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/API.md](docs/API.md) before changing
routes, archive handling or import safety.

## Non-negotiable rules

1. **Tests first.** Write the failing test, watch it fail for the right reason, then implement.
   `python -m pytest -q` and `npm test` must be green before a commit.
2. **Python runtime is stdlib-only.** Do not import third-party packages from
   `dashboard/hermes_profile_transfer/`. Dev extras live in
   `[project.optional-dependencies]`. Optional Hermes imports (`hermes_constants`, `agent.redact`,
   `hermes_cli.profiles`) must stay inside try/except and only run at call time.
3. **The desktop bundle is committed.** After changing `desktop/src/`, run `npm run build` and
   commit `desktop/plugin.js`. CI fails when it is stale (`npm run build:check`).
4. **The desktop half imports only** `@hermes/plugin-sdk`, `react` and `react/jsx-runtime`. No JSX
   in disk `.js` files — use `jsx()` / `jsxs()`.
5. **No hardcoded account, profile, path or language.** Paths come from `paths.py`; state lives
   under `<Hermes root>/plugin-data/hermes-profile-transfer/`.
6. **Locales stay in lockstep.** New UI strings go into `locales/en.json` and the English fallback
   map in `desktop/src/lib/ui.js`; `npm run i18n:check` and the JS tests must pass. The locale set is
   exactly `en, ru, uk, es, pt, de, fr, it, tr, zh, zh-hant, ja, ko, ar`.
7. **Atomic writes only.** JSON persistence goes through `write_json_atomic`; archives are written
   to a sibling temp file and renamed into place. Reads tolerate missing or corrupt files.
8. **No network at import time.** Everything local; transfers read/write the local filesystem.
9. **Secrets never leave disk by default.** Credential stores are excluded and text files are
   scrubbed unless the user explicitly selects the `secrets` category and confirms. Never log or
   return secret values; the manifest holds metadata only.
10. **Import safety.** Reject absolute/`..` paths, drive letters, symlinks, hardlinks, special
    files, oversized archives and excessive member counts. Never overwrite an existing profile.
11. **UI uses the Hermes kit and theme variables.** No hex or `rgb()`/`hsl()` literals in
    `desktop/src/`; every `var(--…)` must be in the Hermes token allow-list (or `--hpt-*`).
12. **Errors are structured.** The backend raises `PluginError` with a code (`errors.<code>` in the
    catalogs); the frontend translates. Never return a localized sentence from the API.
13. **`docs/superpowers/` and `.superpowers/` are local working artifacts.** They are git-ignored;
    never commit them and never remove them from `.gitignore`.
14. **Every change bumps the version.** No long-lived `[Unreleased]`. Update `plugin.yaml`,
    `package.json`, `package-lock.json`, `pyproject.toml`, `dashboard/hermes_profile_transfer/constants.py`
    (`VERSION`), `CHANGELOG.md`, and rebuild `desktop/plugin.js` in the same change.

## Commands (Windows, no `just`/`make`)

```bash
python -m pytest -q
npm test
npm run build
npm run build:check
npm run lint
npm run format:check
npm run i18n:check
npm run preview             # live preview sandbox
npm run preview:build       # static preview for GitHub Pages
```

The full gate is `just ci`, or all of the above on Windows. A change is not done until it is green.

## Repository conventions

- Author, maintainer, repository and security-contact links use **NemoKing1210**
  (<https://github.com/NemoKing1210>).
- Tests come first; conventional commits; docs updated with route/behavior changes.
- The desktop bundle is generated — never edit `desktop/plugin.js` by hand.
- Do not push tags, shared branches or publish releases unless the maintainer explicitly asks.
