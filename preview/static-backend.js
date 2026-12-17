/**
 * Browser-side preview backend adapter for hermes-profile-transfer.
 * The static preview does not receive file uploads; use the "inspect path"
 * field to exercise the import flow.
 */

import { defineStaticBackend, PreviewApiError } from '@nemoking/hermes-plugin-preview'

const CATEGORIES = [
  'config',
  'memories',
  'skills',
  'plugins',
  'history',
  'cron',
  'workspace',
  'customization',
  'secrets',
]

function emptyCategories() {
  const result = {}
  for (const category of CATEGORIES) result[category] = { files: 0, bytes: 0 }
  return result
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function scenarioData(ctx) {
  const scenarios = ctx.dataset?.scenarios || {}
  return scenarios[ctx.scenario] || scenarios.demo || {}
}

function makeFreshState(ctx) {
  const data = scenarioData(ctx)
  const profiles = clone(data.profiles || [])
  return {
    profiles,
    archiveProfiles: clone(data.archiveProfiles || []),
    exports: [
      {
        name: 'work-backup.tar.gz',
        path: '/home/demo/.hermes/plugin-data/hermes-profile-transfer/exports/work-backup.tar.gz',
        sizeBytes: 48000,
        modifiedAt: '2026-12-16T10:00:00Z',
      },
    ],
    history: [
      {
        id: 'demo-export',
        action: 'export',
        at: '2026-12-16T10:00:00Z',
        fileName: 'work-backup.tar.gz',
        format: 'tar.gz',
        sizeBytes: 48000,
        profiles: ['work'],
        categories: ['config', 'memories', 'skills'],
        hasSecrets: false,
        managed: true,
      },
    ],
    tokens: {},
  }
}

function healthPayload(_ctx) {
  return {
    ok: true,
    version: '1.0.4',
    pluginId: 'hermes-profile-transfer',
    hermesHome: '/home/demo/.hermes',
    profilesRoot: '/home/demo/.hermes/profiles',
    dataDir: '/home/demo/.hermes/plugin-data/hermes-profile-transfer',
    exportsDir: '/home/demo/.hermes/plugin-data/hermes-profile-transfer/exports',
    formats: ['tar.gz', 'zip'],
    categories: CATEGORIES,
    defaultCategories: ['config', 'memories', 'skills', 'plugins'],
    fullCategories: CATEGORIES.filter((item) => item !== 'secrets'),
    limits: { maxUploadBytes: 536870912, maxExtractedBytes: 2147483648, maxMembers: 200000 },
  }
}

function formatFromName(name) {
  const lower = String(name || '').toLowerCase()
  if (lower.endsWith('.zip')) return 'zip'
  return 'tar.gz'
}

function handleRequest(ctx) {
  const { method, path, body, state } = ctx
  if (method === 'GET' && path === '/health') return healthPayload(ctx)
  if (method === 'GET' && path === '/profiles') {
    return {
      items: state.profiles,
      categories: CATEGORIES,
      defaultCategories: ['config', 'memories', 'skills', 'plugins'],
      fullCategories: CATEGORIES.filter((item) => item !== 'secrets'),
      formats: ['tar.gz', 'zip'],
    }
  }
  if (method === 'POST' && path === '/export') {
    const profiles = Array.isArray(body?.profiles) ? body.profiles : []
    if (!profiles.length) throw ctx.error('export_no_profiles', { status: 400 })
    const categories = Array.isArray(body?.categories) ? body.categories : []
    if (!categories.length) throw ctx.error('export_no_categories', { status: 400 })
    if (categories.includes('secrets') && !body?.confirmSecrets) {
      throw ctx.error('secrets_confirmation_required', { status: 400 })
    }
    const format = body?.format === 'zip' ? 'zip' : 'tar.gz'
    const extension = format === 'zip' ? '.zip' : '.tar.gz'
    const stem = String(body?.fileName || `${profiles[0]}-export`).replace(/\.(tar\.gz|tgz|zip)$/i, '')
    const fileName = `${stem}${extension}`
    const selectedProfiles = state.profiles.filter((item) => profiles.includes(item.name))
    const chosen = selectedProfiles.map((item) => {
      const stats = {}
      let files = 0
      let bytes = 0
      for (const category of categories) {
        const stat = item.categories?.[category] || { files: 0, bytes: 0 }
        stats[category] = stat
        files += stat.files
        bytes += stat.bytes
      }
      return {
        name: item.name,
        displayName: item.displayName,
        description: item.description,
        sectionId: item.sectionId || '',
        sectionName: item.sectionName || '',
        categories,
        files,
        bytes,
        categoryStats: stats,
        hasSecrets: categories.includes('secrets') && (item.categories?.secrets?.files || 0) > 0,
        redacted: !categories.includes('secrets'),
        redactedFiles: 0,
      }
    })
    const sizeBytes = chosen.reduce((sum, item) => sum + item.bytes, 0)
    const archive = `/home/demo/.hermes/plugin-data/hermes-profile-transfer/exports/${fileName}`
    state.exports.unshift({
      name: fileName,
      path: archive,
      sizeBytes,
      modifiedAt: new Date().toISOString().slice(0, 19) + 'Z',
    })
    state.history.unshift({
      id: `export-${Date.now()}`,
      action: 'export',
      at: new Date().toISOString().slice(0, 19) + 'Z',
      fileName,
      format,
      sizeBytes,
      profiles: chosen.map((item) => item.name),
      categories,
      hasSecrets: chosen.some((item) => item.hasSecrets),
      managed: true,
    })
    return {
      ok: true,
      archive,
      fileName,
      format,
      sizeBytes,
      profiles: chosen,
      categories,
      hasSecrets: chosen.some((item) => item.hasSecrets),
      redacted: !categories.includes('secrets'),
      warnings: [],
      durationMs: 12,
    }
  }
  if (method === 'GET' && path === '/exports') return { items: state.exports }
  if (method === 'DELETE' && path.startsWith('/exports/')) {
    const name = decodeURIComponent(path.slice('/exports/'.length))
    const before = state.exports.length
    state.exports = state.exports.filter((item) => item.name !== name)
    if (state.exports.length === before) throw ctx.error('export_not_found', { status: 404 })
    return { ok: true, removed: name }
  }
  if (method === 'POST' && path === '/import/inspect') {
    const archivePath = String(body?.path || '').trim()
    if (!archivePath) throw ctx.error('import_missing_file', { status: 400 })
    const fileName = archivePath.split(/[\\/]/).pop() || 'archive'
    const format = formatFromName(fileName)
    const token = `demo-${Date.now()}`
    const archiveProfiles = clone(state.archiveProfiles)
    state.tokens[token] = archiveProfiles
    const totalFiles = archiveProfiles.reduce((sum, item) => sum + item.files, 0)
    const totalBytes = archiveProfiles.reduce((sum, item) => sum + item.bytes, 0)
    return {
      ok: true,
      token,
      fileName,
      format,
      archiveSizeBytes: Math.max(1024, Math.round(totalBytes / 2)),
      profiles: archiveProfiles,
      totalFiles,
      totalBytes,
      hasSecrets: archiveProfiles.some((item) => item.hasSecrets),
      categories: CATEGORIES,
    }
  }
  if (method === 'POST' && path === '/import/inspect-upload') {
    throw ctx.error('upload_missing', { status: 400 })
  }
  if (method === 'POST' && path === '/import/apply') {
    const token = body?.token
    if (!state.tokens[token]) throw ctx.error('import_token_invalid', { status: 400 })
    const selections = Array.isArray(body?.selections) ? body.selections : []
    if (!selections.length) throw ctx.error('import_no_profiles', { status: 400 })
    const imported = []
    for (const selection of selections) {
      const target = String(selection.target || selection.source).toLowerCase()
      if (state.profiles.some((item) => item.name === target)) {
        throw ctx.error('profile_exists', { status: 409, params: { profile: target } })
      }
      const archiveProfile = state.tokens[token].find((item) => item.sourceName === selection.source)
      if (!archiveProfile) {
        throw ctx.error('import_profile_missing', { status: 404, params: { profile: selection.source } })
      }
      const categories = Array.isArray(selection.categories) ? selection.categories : []
      const files = categories.reduce((sum, cat) => sum + (archiveProfile.categories?.[cat]?.files || 0), 0)
      const bytes = categories.reduce((sum, cat) => sum + (archiveProfile.categories?.[cat]?.bytes || 0), 0)
      const warnings = categories.some((cat) => cat !== 'secrets') ? [] : ['identity_seeded']
      imported.push({
        name: target,
        source: selection.source,
        path: `/home/demo/.hermes/profiles/${target}`,
        files,
        bytes,
        categories,
        warnings,
        seededIdentity: warnings.includes('identity_seeded'),
      })
      state.profiles.push({
        name: target,
        displayName: target,
        description: '',
        sectionId: archiveProfile.sectionId || '',
        sectionName: archiveProfile.sectionName || '',
        isDefault: false,
        path: `/home/demo/.hermes/profiles/${target}`,
        exists: true,
        hasIdentity: true,
        hasSecrets: categories.includes('secrets'),
        totalFiles: files,
        totalBytes: bytes,
        categories: emptyCategories(),
      })
    }
    delete state.tokens[token]
    state.history.unshift({
      id: `import-${Date.now()}`,
      action: 'import',
      at: new Date().toISOString().slice(0, 19) + 'Z',
      fileName: 'archive',
      format: 'tar.gz',
      archiveSizeBytes: 1024,
      profiles: imported.map((item) => item.name),
      categories: Array.from(new Set(imported.flatMap((item) => item.categories))),
      hasSecrets: imported.some((item) => item.categories.includes('secrets')),
    })
    return {
      ok: true,
      imported,
      profiles: imported.map((item) => item.name),
      warnings: Array.from(new Set(imported.flatMap((item) => item.warnings))),
    }
  }
  if (method === 'GET' && path === '/history') return { items: state.history }
  if (method === 'GET' && path === '/diagnostics') {
    return {
      root: '/home/demo/.hermes',
      profilesRoot: '/home/demo/.hermes/profiles',
      dataDir: '/home/demo/.hermes/plugin-data/hermes-profile-transfer',
      exportsDir: '/home/demo/.hermes/plugin-data/hermes-profile-transfer/exports',
      importsDir: '/home/demo/.hermes/plugin-data/hermes-profile-transfer/imports',
      exportCount: state.exports.length,
      historyCount: state.history.length,
    }
  }
  throw new PreviewApiError('not_found', { status: 404 })
}

export default defineStaticBackend({
  version: 1,
  reset(_scenario, ctx) {
    return makeFreshState(ctx)
  },
  handle(ctx) {
    return handleRequest(ctx)
  },
})
