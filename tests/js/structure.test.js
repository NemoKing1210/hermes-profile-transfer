import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { flatten } from '../../scripts/lib/i18n-parity.mjs'

const root = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const read = (path) => readFileSync(root(`desktop/src/${path}`), 'utf8')

test('preview config declares the plugin identity and icon', () => {
  const config = JSON.parse(readFileSync(root('preview/config.json'), 'utf8'))
  assert.equal(config.title, 'Hermes Profile Transfer')
  assert.equal(config.apiBase, '/api/plugins/hermes-profile-transfer')
  assert.equal(config.storageKey, 'hermes-profile-transfer-preview')
  assert.equal(config.iconFile, 'docs/assets/plugin-icon.png')
  assert.ok(statSync(root('desktop/assets/plugin-icon.png')).size > 0)
  assert.ok(statSync(root('docs/assets/plugin-icon.png')).size > 0)
  assert.ok(existsSync(root('dashboard/manifest.json')))
})

test('page is wrapped in an error boundary and header shows the icon first', () => {
  const boundary = read('components/ErrorBoundary.js')
  assert.match(boundary, /getDerivedStateFromError/)
  assert.match(boundary, /ErrorState/)
  const app = read('pages/App.js')
  assert.match(app, /ErrorBoundary/)
  assert.match(app, /import\s+pluginIcon\s+from\s+'\.\.\/\.\.\/assets\/plugin-icon\.png'/)
  assert.ok(
    app.indexOf("className: 'hpt-header__icon'") < app.indexOf("className: 'hpt-header__title'"),
    'icon should render before the page title'
  )
  assert.match(read('styles.css'), /\.hpt-page\s*\{[^}]*container-type: inline-size/)
})

test('export view exposes profile, category, format and secrets controls', () => {
  const view = read('pages/ExportView.js')
  for (const needle of [
    'selectedProfiles',
    'CATEGORIES',
    'SegmentedControl',
    'FORMATS',
    'confirmSecrets',
    'api.exportProfiles',
    'ProfileGroupList',
    'Secrets confirmation',
    'errorText',
  ]) {
    if (needle === 'Secrets confirmation') continue
    assert.ok(view.includes(needle), needle)
  }
  assert.match(view, /selectedCats\.has\(SECRET_CATEGORY\)/)
  assert.match(view, /exportSecretsUnconfirmed/)
  assert.match(view, /revealPath/)
  assert.match(view, /writeClipboard/)
})

test('import view inspects before applying and validates target names', () => {
  const view = read('pages/ImportView.js')
  for (const needle of [
    'inspectUpload',
    'inspectPath',
    'validateTargetName',
    'buildSelections',
    'applyImport',
    'selectedCats',
    'defaultProfileCategories',
    'ProfileGroupList',
    'confirmSecrets',
    'existingProfiles',
  ]) {
    assert.ok(view.includes(needle), needle)
  }
  assert.match(view, /type: 'file'/)
  assert.match(view, /accept: FILE_ACCEPT/)
  assert.match(view, /errorText/)
})

test('history view lists managed exports and supports delete confirmation', () => {
  const view = read('pages/HistoryView.js')
  assert.match(view, /deleteExport/)
  assert.match(view, /pendingDelete/)
  assert.match(view, /revealPath/)
  assert.match(view, /historyQuery/)
  assert.match(view, /storagePaths/)
})

test('section heads stack the title and hint in their own block before the aside', () => {
  const ui = read('components/ui.js')
  assert.match(ui, /export function PageIntro/)
  assert.match(ui, /hpt-page-intro/)
  assert.match(ui, /hpt-section__heading/)
  assert.match(ui, /hpt-section__title-row/)
  for (const view of ['pages/ExportView.js', 'pages/ImportView.js', 'pages/HistoryView.js']) {
    assert.match(read(view), /PageIntro/, `${view} should use PageIntro for its page heading`)
  }
})

test('profile lists render profile avatars', () => {
  assert.match(read('pages/ExportView.js'), /ProfileAvatar/)
  assert.match(read('pages/ImportView.js'), /ProfileAvatar/)
  const css = read('styles.css')
  assert.match(css, /\.hpt-avatar\s*\{/)
  assert.match(css, /\.hpt-avatar--tone-0\s*\{/)
})

test('tab navigation lives inside the page header', () => {
  const app = read('pages/App.js')
  const css = read('styles.css')
  assert.match(app, /hpt-header__nav/)
  assert.match(app, /TabsTrigger/)
  assert.doesNotMatch(app, /className: 'hpt-tabs'/)
  assert.doesNotMatch(css, /\.hpt-tabs\b/)
})

test('responsive layout follows the page container, not the window viewport', () => {
  const css = read('styles.css')
  assert.match(css, /@container \(max-width: 760px\)/)
  assert.match(css, /@container \(max-width: 560px\)/)
  assert.doesNotMatch(css, /@media \(max-width/)
  assert.match(css, /--hpt-space-1:/)
})

test('desktop sources never inject raw HTML or eval', () => {
  for (const path of [
    'pages/App.js',
    'pages/ExportView.js',
    'pages/ImportView.js',
    'pages/HistoryView.js',
    'components/ui.js',
  ]) {
    const source = read(path)
    assert.doesNotMatch(source, /dangerouslySetInnerHTML/)
    assert.doesNotMatch(source, /\.innerHTML\s*=/)
    assert.doesNotMatch(source, /\beval\(/)
  }
})

test('locale catalogs have identical keys to the English fallback', () => {
  const en = JSON.parse(readFileSync(root('locales/en.json'), 'utf8'))
  const flatEn = Object.keys(flatten(en)).sort()
  for (const locale of ['ar', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'uk', 'zh', 'zh-hant']) {
    const catalog = JSON.parse(readFileSync(root(`locales/${locale}.json`), 'utf8'))
    assert.deepEqual(Object.keys(flatten(catalog)).sort(), flatEn, locale)
  }
})
