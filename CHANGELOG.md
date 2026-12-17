# Changelog

## [1.0.5] - 2026-12-18

### Added

- GitHub Pages workflow that builds the static preview with `npm run preview:build` and deploys
  `dist/preview` on pushes to `main`.
- The CI workflow now builds the static preview, and preview documentation is included in
  `preview/README.md`.

## [1.0.4] - 2026-12-18

### Fixed

- CI: formatted the Python source for `ruff format --check` and added the missing
  `npm run test:coverage` script used by the workflow.

## [1.0.3] - 2026-12-17

### Added

- Profile lists in export and import preview are grouped by Hermes Bots sections read from
  `profile.yaml` (`ui_meta.hermes-bots.sectionId`/`sectionName`), with unassigned profiles last.
- Archive manifests and import inspection carry section membership; native Hermes archives fall
  back to reading each profile's `profile.yaml` for section, display name and description.

## [1.0.2] - 2026-12-17

### Changed

- Import preview now selects content categories separately for each profile in the archive instead
  of applying one shared category set to every selected profile.

## [1.0.1] - 2026-12-17

### Changed

- Refined the desktop page layout: page intro hierarchy, stacked section headings, calmer row
  surfaces, consistent spacing tokens, sticky side columns and container-query breakpoints for
  narrow panes.
- Moved the export/import/history tab navigation into the page header.
- Added theme-toned initials avatars to profile rows in export and import lists.
- Preview dev sandbox now uses the static backend runtime so `npm run preview` runs without a
  Python adapter.

### Fixed

- Import path form keeps its input and button on one row with matching heights.

## [1.0.0] - 2026-12-17

### Added

- Desktop page **Profile Transfer** with export, import and exports/history tabs.
- Selective profile export across 9 content categories with Essentials/Full/Custom presets.
- `.tar.gz` (Hermes-compatible single profile) and `.zip` archive formats with a root manifest.
- Credential exclusion and text secret scrubbing by default; explicit opt-in with confirmation for
  the secrets category.
- Inspect-before-import with profile/category summaries, target-name suggestions and conflict
  checks; imports always create new profiles.
- Multi-profile archives, safe extraction limits, path-traversal and symlink rejection, atomic
  archive writes and rollback on failed imports.
- Managed exports list with reveal/delete confirmation and recent activity history.
- 14 locale catalogs, preview sandbox, CI workflow and documentation.
