preview:
    npm run preview

preview-build:
    npm run preview:build

ci:
    python -m pytest -q
    npm test
    npm run build:check
    npm run preview:build
    npm run lint
    npm run format:check
    npm run i18n:check
