# Architecture

`hermes-profile-transfer` is one Hermes plugin folder with two halves that communicate only over
HTTP.

```
Hermes process
├── Python half
│   ├── __init__.py                       → no-op register() (no chat command or tools)
│   └── dashboard/
│       ├── manifest.json                 → {name, api}
│       ├── plugin_api.py                 → FastAPI router at /api/plugins/hermes-profile-transfer/
│       └── hermes_profile_transfer/      → stdlib-only domain package
│           ├── constants.py              → version, formats, categories, limits
│           ├── errors.py                 → PluginError + structured codes
│           ├── paths.py                  → Hermes root/profile/plugin-data locations
│           ├── profiles.py               → profile discovery, validation, name suggestions
│           ├── categories.py             → classification, credential detection, walker
│           ├── redact.py                 → credential-free text scrubbing
│           ├── archive.py                → safe .tar.gz/.zip reader/writer + manifest
│           ├── exporter.py               → selective staged export
│           ├── importer.py               → archive inspection + staged import
│           ├── storage.py                → atomic JSON + locks (history)
│           └── service.py                → facade, upload tokens, history
└── Desktop renderer
    └── desktop/plugin.js                 committed bundle of desktop/src/
        ├── index.js                      → route, sidebar nav, palette command
        ├── api.js                        → thin client over ctx.rest (incl. upload)
        ├── const.js                      → id, categories, formats, tabs
        ├── i18n.js                       → 14 locale bundles + format()
        ├── format.js                     → byte/date formatting
        ├── lib/                          → UI fallback map, error text, import planning, styles
        ├── pages/                        → App + ExportView/ImportView/HistoryView
        ├── components/                   → ErrorBoundary, ErrorView, PageHeader, UI primitives
        └── styles.css                    → .hpt-* themed styles
```

## Backend flow

1. `GET /profiles` walks each live profile with `categories.walk_profile`, returning per-category
   file counts and byte sizes. The default profile uses a strict allow-list of known Hermes surfaces.
2. `POST /export` validates profiles, categories, format, secret confirmation and destination,
   stages selected files (redacting text when `secrets` is not selected), writes a manifest and
   produces the archive atomically via a sibling temp file and `os.replace`.
3. `POST /import/inspect-upload` streams a multipart upload (bounded by `MAX_UPLOAD_BYTES`) to
   `imports/<token>.tar.gz|.zip`; `POST /import/inspect` inspects a local path. Both validate the
   archive structure and return a token plus profile/category summary.
4. `POST /import/apply` re-reads the archive, validates every target name and conflict, extracts
   selected members into a hidden staging directory inside `profiles/`, seeds a minimal
   `profile.yaml` when no identity marker is present, then renames each finished directory into
   place. A failure removes everything created by the call.

## Archive layout

Single profile:

```
hermes-profile-transfer.json   manifest (ignored by Hermes native import)
<profile-name>/
  config.yaml
  memories/...
```

Multiple profiles use the same shape with several top-level profile directories. The manifest is
never trusted for paths — only for display metadata; every member is normalised and validated
independently.

## Desktop flow

`desktop/src/index.js` registers the page at `/profile-transfer`, a sidebar entry and a palette
command, plus the locale bundles and injected styles. Every data read/write goes through
`desktop/src/api.js` → `ctx.rest`. Long-running work runs in `asyncio.to_thread` so the Hermes
event loop stays responsive.

## Deliberate constraints

- Stdlib-only runtime package; FastAPI is provided by Hermes.
- No network access at import time or during transfers.
- No secrets in logs, manifests or API responses; credential files only leave disk when the user
  explicitly selects the secrets category and confirms.
- All UI colours/strokes come from the Hermes theme tokens; `.hpt-*` is the only class prefix.
- All user-facing strings live in the 14 locale catalogs and the English fallback map.
