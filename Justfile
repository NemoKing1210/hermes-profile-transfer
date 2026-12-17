ci:
    python -m pytest -q
    npm test
    npm run build:check
    npm run lint
    npm run format:check
    npm run i18n:check
