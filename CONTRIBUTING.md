# Contributing

Thanks for helping improve `hermes-profile-transfer`.

## Setup

1. Clone the repository.
2. Install Node dependencies: `npm install`.
3. Install Python dev extras: `python -m pip install -e ".[dev]"` (or install `pytest`, `ruff`,
   `pyyaml`, `fastapi`, `httpx` and `python-multipart`).
4. Run the checks:

```bash
python -m pytest -q
npm test
npm run build:check
npm run lint
npm run format:check
npm run i18n:check
```

## Guidelines

- Follow [AGENTS.md](AGENTS.md) — especially tests first, stdlib-only Python runtime, the committed
  desktop bundle, locale lockstep and version bumps.
- Keep UI colours on the Hermes theme tokens; no colour literals in `desktop/src/`.
- Add new archive/import safety behavior with a failing test first.
- Update documentation when routes, options or behavior change.

## Versioning

This project follows SemVer. Every completed change bumps the version in `plugin.yaml`,
`package.json`, `package-lock.json`, `pyproject.toml`, `VERSION` in
`dashboard/hermes_profile_transfer/constants.py`, adds a `CHANGELOG.md` entry, and rebuilds
`desktop/plugin.js`.
