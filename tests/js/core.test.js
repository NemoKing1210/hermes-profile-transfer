import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createApi } from '../../desktop/src/api.js'
import { CheckRow, Notice, ProfileAvatar, Section } from '../../desktop/src/components/ui.js'
import { formatBytes, formatDateTime } from '../../desktop/src/format.js'
import {
  archiveCategoryStats,
  buildSelections,
  defaultImportCategories,
  defaultProfileCategories,
  validateTargetName,
} from '../../desktop/src/lib/importPlan.js'
import { groupProfilesBySection } from '../../desktop/src/lib/sections.js'
import { FALLBACK, errorText, makeT, warningText } from '../../desktop/src/lib/ui.js'

test('createApi wires REST paths, methods and upload options', async () => {
  const calls = []
  const api = createApi(async (path, opts) => {
    calls.push({ path, opts })
    return { ok: true }
  })
  await api.health()
  await api.profiles()
  await api.exportProfiles({ profiles: ['work'] })
  await api.listExports()
  await api.deleteExport('a b.zip')
  await api.inspectPath('/tmp/a.zip')
  await api.inspectUpload({
    fileName: 'a.zip',
    contentType: 'application/zip',
    bytes: new ArrayBuffer(1),
  })
  await api.applyImport({ token: 'x' })
  await api.history()
  await api.diagnostics()
  assert.deepEqual(
    calls.map((call) => [call.path, call.opts?.method || 'GET']),
    [
      ['/health', 'GET'],
      ['/profiles', 'GET'],
      ['/export', 'POST'],
      ['/exports', 'GET'],
      ['/exports/a%20b.zip', 'DELETE'],
      ['/import/inspect', 'POST'],
      ['/import/inspect-upload', 'POST'],
      ['/import/apply', 'POST'],
      ['/history', 'GET'],
      ['/diagnostics', 'GET'],
    ]
  )
  const upload = calls[6].opts.upload
  assert.equal(upload.filename, 'a.zip')
  assert.equal(upload.contentType, 'application/zip')
  assert.ok(upload.bytes instanceof ArrayBuffer)
})

test('formatBytes and formatDateTime format values with locale', () => {
  assert.equal(formatBytes(0, 'en'), '0 B')
  assert.match(formatBytes(1024, 'en'), /1(\.0+)? KB/)
  assert.match(formatBytes(5 * 1024 * 1024, 'en'), /5(\.0+)? MB/)
  assert.equal(formatBytes(undefined, 'en'), '—')
  assert.equal(formatDateTime('not-a-date', 'en'), 'not-a-date')
  assert.equal(formatDateTime(undefined, 'en'), '—')
  assert.match(formatDateTime('2026-12-17T12:00:00Z', 'en'), /2026/)
})

test('import planning validates target names and categories', () => {
  assert.deepEqual(validateTargetName(' Work-2 ', { existing: ['work'] }), {
    target: 'work-2',
    error: null,
  })
  assert.equal(validateTargetName('bad name', {}).error, 'importTargetInvalid')
  assert.equal(validateTargetName('default', {}).error, 'importTargetReserved')
  assert.equal(validateTargetName('work', { existing: ['work'] }).error, 'importTargetExists')
  assert.equal(validateTargetName('copy', { otherTargets: ['copy'] }).error, 'importTargetDuplicate')
  const profiles = [
    {
      sourceName: 'a',
      suggestedName: 'a-imported',
      categories: {
        config: { files: 1, bytes: 10 },
        secrets: { files: 2, bytes: 5 },
        memories: { files: 0, bytes: 0 },
      },
    },
  ]
  assert.deepEqual(archiveCategoryStats(profiles).config, { files: 1, bytes: 10 })
  assert.deepEqual(defaultImportCategories(profiles), ['config'])
  assert.deepEqual(defaultProfileCategories(profiles[0]), ['config'])
  const second = {
    sourceName: 'b',
    suggestedName: 'b-imported',
    categories: {
      config: { files: 2, bytes: 20 },
      memories: { files: 1, bytes: 5 },
      secrets: { files: 1, bytes: 1 },
    },
  }
  assert.deepEqual(defaultProfileCategories(second), ['config', 'memories'])
  const perProfile = buildSelections({
    profiles: [profiles[0], second],
    included: { a: true, b: true },
    targets: { a: ' Copy ', b: 'bee' },
    selectedCategories: {
      a: new Set(['config']),
      b: new Set(['memories']),
    },
  })
  assert.deepEqual(perProfile, [
    { source: 'a', target: 'copy', categories: ['config'] },
    { source: 'b', target: 'bee', categories: ['memories'] },
  ])
  assert.deepEqual(
    buildSelections({
      profiles: [profiles[0], second],
      included: { a: true, b: false },
      targets: { b: 'bee' },
      selectedCategories: {
        a: new Set(['config']),
        b: new Set(['memories']),
      },
    }),
    [{ source: 'a', target: 'a-imported', categories: ['config'] }]
  )
  const legacy = buildSelections({
    profiles,
    included: { a: true },
    targets: { a: ' Copy ' },
    selectedCategories: new Set(['config']),
  })
  assert.deepEqual(legacy, [{ source: 'a', target: 'copy', categories: ['config'] }])
})

test('profile sections group named sections alphabetically with unassigned last', () => {
  const items = [
    { name: 'anime', sectionId: 'fun', sectionName: 'Entertainment' },
    { name: 'work', sectionId: 'clients', sectionName: 'Clients' },
    { name: 'loose' },
    { name: 'botsmith', sectionId: 'workshop', sectionName: 'Workshop' },
    { name: 'calendar', sectionId: 'clients', sectionName: 'Clients' },
    { name: 'nameless', sectionId: 'helpers' },
  ]
  assert.deepEqual(groupProfilesBySection(items), [
    { id: 'clients', key: 'section:clients', name: 'Clients', items: [items[1], items[4]] },
    { id: 'fun', key: 'section:fun', name: 'Entertainment', items: [items[0]] },
    { id: 'helpers', key: 'section:helpers', name: 'helpers', items: [items[5]] },
    { id: 'workshop', key: 'section:workshop', name: 'Workshop', items: [items[3]] },
    { id: null, key: 'section:unassigned', name: '', items: [items[2]] },
  ])
  assert.deepEqual(groupProfilesBySection([{ name: 'a' }, { name: 'b' }]), [
    { id: null, key: 'section:unassigned', name: '', items: [{ name: 'a' }, { name: 'b' }] },
  ])
  assert.deepEqual(groupProfilesBySection([]), [])
  const byName = groupProfilesBySection([{ name: 'a', sectionName: 'Teams' }])
  assert.equal(byName[0].id, 'name:Teams')
  assert.equal(byName[0].name, 'Teams')
})

test('UI primitives render content with theme classes', () => {
  const html = renderToStaticMarkup(
    createElement(
      Section,
      { title: 'Profiles', hint: '2 selected', meta: '3 total' },
      createElement(Notice, { tone: 'warn', children: 'Careful' }),
      createElement(CheckRow, {
        checked: true,
        label: 'Config',
        description: 'Root files',
        meta: '2 files',
        name: 'config',
        onChange: () => {},
      })
    )
  )
  assert.match(html, /class="hpt-section"/)
  assert.match(html, /Profiles/)
  assert.match(html, /2 selected/)
  assert.match(html, /hpt-notice--warn/)
  assert.match(html, /Careful/)
  assert.match(html, /name="config"/)
  assert.match(html, /checked=""/)
  assert.doesNotMatch(html, /dangerouslySetInnerHTML/)
})

test('profile avatars render deterministic initials from the profile identity', () => {
  const twoWords = renderToStaticMarkup(
    createElement(ProfileAvatar, { name: 'work', displayName: 'Work Profile' })
  )
  assert.match(twoWords, /class="hpt-avatar[^"]*"/)
  assert.match(twoWords, />WP</)
  assert.match(twoWords, /aria-hidden="true"/)
  const hyphenated = renderToStaticMarkup(createElement(ProfileAvatar, { name: 'work-imported' }))
  assert.match(hyphenated, />WI</)
  const single = renderToStaticMarkup(createElement(ProfileAvatar, { name: 'default', displayName: 'Main' }))
  assert.match(single, />M</)
  const tone = ProfileAvatar({ name: 'work', displayName: 'Work Profile' }).props.className
  assert.match(tone, /hpt-avatar--tone-\d/)
  assert.equal(tone, ProfileAvatar({ name: 'work', displayName: 'Work Profile' }).props.className)
})

test('fallback translation map covers the English catalog with equal placeholders', () => {
  const t = makeT((key) => (key === 'meta.name' ? 'Localized' : key))
  assert.equal(t('meta.name'), 'Localized')
  assert.equal(t('meta.subtitle'), FALLBACK['meta.subtitle'])
  assert.equal(t('exportSummary', { profiles: 2, files: 5, size: '1 KB' }), '2 profiles · 5 files · 1 KB')
  const error = { code: 'profile_exists', params: { profile: 'work' } }
  assert.match(errorText(t, error), /work/)
  assert.equal(warningText(t, { code: 'identity_seeded' }), FALLBACK['warnings.identity_seeded'])
  assert.equal(warningText(t, 'made_up'), 'made_up')
})

test('fallback keys match the English locale catalog', async () => {
  const { readFileSync } = await import('node:fs')
  const en = JSON.parse(readFileSync(new URL('../../locales/en.json', import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(FALLBACK).sort(), Object.keys(en).sort())
})
