# hermes-profile-transfer

**English** · [Русский](README.ru.md)

[![CI](https://github.com/NemoKing1210/hermes-profile-transfer/actions/workflows/ci.yml/badge.svg)](https://github.com/NemoKing1210/hermes-profile-transfer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](pyproject.toml)
[![Hermes plugin](https://img.shields.io/badge/Hermes-plugin-7c5cff.svg)](https://github.com/NemoKing1210/hermes-profile-transfer)

A Hermes Agent plugin that makes moving profiles between installations safe and predictable.
It adds a desktop page under **Profile Transfer** with a Python backend mounted at
`/api/plugins/hermes-profile-transfer/`.

## Features

- **Pick profiles visually.** See every live profile (including `default`) with its display name,
  description, size and category breakdown. Profiles are grouped into their Hermes Bots sections
  (`ui_meta.hermes-bots` in `profile.yaml`), and the same grouping is shown for archive profiles
  during import.
- **Choose what travels.** Nine content categories: config & persona, memories, skills, plugins,
  sessions & history, cron, workspace & plans, customization & other files, and credentials.
  Presets: **Essentials** (config, memories, skills, plugins), **Full** (adds history, cron,
  workspace and customization without credentials) and **Custom**.
- **Two archive formats.** `.tar.gz` for Hermes-compatible single-profile archives and `.zip` for
  convenient cross-platform transfer. A manifest at the archive root records what was exported.
- **Safe by default.**
  - Credential stores (`.env`, `auth.json`, OAuth tokens, vault, MCP tokens, SSH/GH stores, etc.)
    are excluded unless you explicitly opt in.
  - Text files in credential-free exports are scrubbed for secret-shaped values.
  - Runtime state, caches, logs, lock files and symlinks are never exported.
  - Archives are written atomically with owner-only permissions.
- **Inspect before import.** Upload an archive or inspect a local path. The page lists the
  profiles, files, byte sizes and categories inside, suggests a free target name when a profile
  with that name already exists, and lets you pick profiles and categories per profile to import.
- **Non-destructive imports.** Imports always create new profiles; existing profiles are never
  overwritten. Path traversal, symlinks, oversized archives and too many members are rejected, and
  a failed import leaves no partial profile behind.
- **Multi-profile archives.** Export several profiles into one archive and import any subset of
  them later. Single-profile `.tar.gz` archives also work with the native `hermes profile import`.
- **Exports & history.** Browse managed exports, reveal them in the file manager, delete them with
  confirmation, and review recent export/import activity.
- **14 languages.** English, Russian, Ukrainian, Spanish, Portuguese, German, French, Italian,
  Turkish, Simplified and Traditional Chinese, Japanese, Korean and Arabic.

## Installation

### From GitHub

```bash
hermes plugins install NemoKing1210/hermes-profile-transfer
```

Then open **Settings → Plugins**, enable **Profile Transfer**, and open it from the sidebar or the
command palette (`Profile Transfer: open page`).

The plugin has no Python runtime dependencies; its backend uses only the standard library and
FastAPI, which Hermes provides.

### Browser preview

A static preview of the desktop page is published to GitHub Pages:
<https://nemoking1210.github.io/hermes-profile-transfer/>. It is rebuilt on every push to `main` by
`.github/workflows/pages.yml`; see [preview/README.md](preview/README.md) for local preview commands.

## How it works

The desktop page calls the plugin backend through `ctx.rest`. The backend scans
`$HERMES_HOME` and `$HERMES_HOME/profiles/`, classifies profile files into categories, stages the
selected files in a temporary folder, and writes a `.tar.gz` or `.zip` archive atomically. Imports
stream uploaded archives to a tokenised staging area, inspect them, extract only the selected
profiles/categories into a hidden staging directory beside the profiles folder, then rename each
finished profile into place.

Exports and history live under
`<Hermes root>/plugin-data/hermes-profile-transfer/`:

| Path | Purpose |
| --- | --- |
| `exports/` | Archives saved with the default destination |
| `imports/` | Uploaded archives and inspect tokens (cleaned up after import or expiry) |
| `history.json` | Recent export/import operations (newest 100) |

The archive manifest is `hermes-profile-transfer.json` at the archive root. Hermes ignores that
file when it imports a single-profile `.tar.gz` natively.

### Categories

| Category | Contents |
| --- | --- |
| `config` | `config.yaml`, `profile.yaml`, `SOUL.md`, `desktop.json`, `mcp.json` and other root config files |
| `memories` | `memories/`, `knowledge/`, `preferences/` |
| `skills` | `skills/` |
| `plugins` | `plugins/` |
| `history` | `sessions/`, `state.db*`, `projects.db*` |
| `cron` | `cron/` |
| `workspace` | `workspace/`, `plans/` |
| `customization` | `skins/`, `tui-widgets/`, `desktop/`, `hooks/`, `assets/`, `scripts/`, `state/` and other non-runtime entries |
| `secrets` | Credential stores and credential directories (opt-in) |

Runtime folders (`cache/`, `logs/`, `runtime/`, `sandboxes/`, `hermes-agent/`, `node_modules/`,
`profiles/`, `plugin-data/`, etc.) and junk (`*.lock`, `*.tmp`, `*.pyc`, symlinks) are always
excluded. The default profile only exports known Hermes surfaces, never arbitrary files in the
Hermes root.

## Development

```bash
python -m pytest -q
npm test
npm run build
npm run build:check
npm run lint
npm run format:check
npm run i18n:check
npm run preview         # live preview sandbox (http://127.0.0.1:4173)
npm run preview:build   # static preview into dist/preview for GitHub Pages
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md) and
[AGENTS.md](AGENTS.md).

## License

MIT © [NemoKing1210](https://github.com/NemoKing1210)
