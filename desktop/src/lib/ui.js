import { format } from '../i18n.js'

export const FALLBACK = {
  'meta.name': 'Profile Transfer',
  'meta.subtitle': 'Export and import Hermes profiles safely',
  'nav.profileTransfer': 'Profile Transfer',
  'palette.open': 'Profile Transfer: open page',
  tabExport: 'Export',
  tabImport: 'Import',
  tabHistory: 'Exports & history',
  errorTitle: 'Something went wrong',
  retry: 'Retry',
  cancel: 'Cancel',
  loading: 'Loading…',
  copy: 'Copy path',
  copied: 'Path copied',
  reveal: 'Show in folder',
  exportTitle: 'Export profiles',
  exportHint: 'Pick profiles and what to include. Archives are written to your local disk.',
  profiles: 'Profiles',
  profilesHint: 'Select one or more profiles to export',
  sectionUnassigned: 'Unassigned',
  selectAll: 'Select all',
  selectNone: 'Clear selection',
  profileDefault: 'Default',
  profileSize: '{files} files · {size}',
  profileSecrets: 'Contains credentials',
  profileNoFiles: 'No files in the selected categories',
  categories: 'What to include',
  categoriesHint: 'Categories apply to every selected profile',
  presetEssentials: 'Essentials',
  presetFull: 'Full',
  presetCustom: 'Custom',
  presetHint:
    'Essentials include config, memories, skills and plugins. Full adds history, cron, workspace and customization without secrets.',
  'category.config': 'Config & persona',
  'categoryHint.config': 'config.yaml, SOUL.md, profile.yaml and other root config files',
  'category.memories': 'Memories',
  'categoryHint.memories': 'Curated memory, knowledge and preferences',
  'category.skills': 'Skills',
  'categoryHint.skills': 'Installed and bundled skills',
  'category.plugins': 'Plugins',
  'categoryHint.plugins': 'Profile plugin folders and settings',
  'category.history': 'Sessions & history',
  'categoryHint.history': 'Chat history, state database and projects',
  'category.cron': 'Cron jobs',
  'categoryHint.cron': 'Scheduled jobs stored in the profile',
  'category.workspace': 'Workspace & plans',
  'categoryHint.workspace': 'Workspace files and plans',
  'category.customization': 'Customization & other',
  'categoryHint.customization': 'Skins, scripts, hooks and other profile files',
  'category.secrets': 'Credentials & secrets',
  'categoryHint.secrets': 'API keys, tokens, auth stores and subprocess HOME',
  secretsWarning:
    'This archive will contain credentials and secret values. Store it securely and never share it.',
  secretsConfirm: 'I understand this archive will contain secrets',
  format: 'Archive format',
  formatHint:
    '.tar.gz works with the native Hermes profile import; .zip is convenient on any operating system.',
  formatTarGz: 'TAR.GZ',
  formatZip: 'ZIP',
  fileName: 'File name',
  fileNamePlaceholder: 'Leave empty for an automatic name',
  fileNameHint: 'The extension is added automatically',
  destination: 'Destination folder',
  destinationPlaceholder: 'Managed exports folder',
  destinationHint:
    'Optional absolute folder outside Hermes profiles. Leave empty to use the managed exports folder.',
  exportButton: 'Export archive',
  exporting: 'Exporting…',
  exportSummary: '{profiles} profiles · {files} files · {size}',
  exportEstimate: 'Selected: {profiles} profiles · {size}',
  exportDone: 'Archive created',
  exportResultTitle: 'Export complete',
  savedTo: 'Saved to',
  exportNoProfiles: 'Select at least one profile.',
  exportNoCategories: 'Select at least one category.',
  exportSecretsUnconfirmed: 'Confirm that secrets are included before exporting.',
  importTitle: 'Import archive',
  importHint:
    'Inspect an archive before importing. Every profile is imported as a new profile; nothing existing is overwritten.',
  importChoose: 'Choose archive',
  importChooseHint: 'Upload a .tar.gz, .tgz or .zip file from this device',
  importOrPath: 'Or inspect an archive already on this disk',
  importPathPlaceholder: 'Absolute path to an archive',
  importInspectPath: 'Inspect path',
  importInspecting: 'Inspecting…',
  importPickFile: 'Choose file',
  importNoFile: 'Choose an archive file first.',
  importArchiveSummary: '{format} · {size} · {profiles} profiles · {files} files',
  importHasSecrets: 'Archive contains credentials',
  importProfiles: 'Profiles in this archive',
  importProfilesHint: 'Choose profiles and a new name for each one',
  importSource: 'Archive profile',
  importTarget: 'Import as',
  importTargetPlaceholder: 'New profile name',
  importTargetInvalid: 'Use lowercase letters, numbers, dashes or underscores',
  importTargetReserved: 'That name is reserved',
  importTargetExists: 'A profile with this name already exists',
  importTargetDuplicate: 'Target names must be unique',
  importCategories: 'What to import',
  importCategoriesHint: 'Only selected categories are extracted from the archive',
  importSecretsWarning:
    'The archive contains credential files. They are skipped unless you select Credentials & secrets.',
  importSecretsConfirm: 'I understand credential files will be imported',
  importApply: 'Import selected profiles',
  importApplying: 'Importing…',
  importDone: 'Import complete',
  importResultHint: 'Created profiles',
  importWarnings: 'Notes',
  importNoSelection: 'Select at least one profile.',
  importNoCategories: 'Select at least one category to import.',
  importNoCategoryFiles: 'The selected profiles have no files in these categories.',
  'warnings.profile_empty': '“{profile}” had no files in the selected categories and was skipped.',
  'warnings.identity_seeded': 'A minimal profile.yaml was added so Hermes recognizes the new profile.',
  'warnings.hermes_notify_failed':
    'The profile was imported, but Hermes could not refresh aliases or gateways automatically.',
  historyTitle: 'Exports & history',
  historyHint: 'Archives saved by this plugin and recent transfers',
  managedExports: 'Managed exports',
  managedExportsHint: 'Files in {dir}',
  noExports: 'No exports yet.',
  recentHistory: 'Recent activity',
  noHistory: 'No transfers yet.',
  historyExport: 'Export',
  historyImport: 'Import',
  historyProfiles: 'Profiles: {profiles}',
  historyCategories: 'Categories: {categories}',
  historySecrets: 'Secrets included',
  deleteHint: 'Delete {name}?',
  deleteConfirm: 'Delete',
  deleteCancel: 'Keep',
  deleteDone: 'Export deleted',
  storagePaths: 'Storage locations',
  exportsDir: 'Exports folder',
  dataDir: 'Plugin data',
  profilesRoot: 'Profiles folder',
  hermesHome: 'Hermes home',
  'errors.bad_request': 'The request was invalid.',
  'errors.not_found': 'Not found.',
  'errors.storage_error': 'Could not read or write plugin data.',
  'errors.profile_not_found': 'Profile “{profile}” was not found.',
  'errors.profile_exists': 'A profile named “{profile}” already exists.',
  'errors.profile_invalid_name': 'Invalid profile name. {reason}',
  'errors.profile_reserved': 'The profile name “{reason}” is reserved.',
  'errors.export_no_profiles': 'Select at least one profile to export.',
  'errors.export_no_categories': 'Select at least one content category.',
  'errors.export_empty': 'No files matched the selected profiles and categories.',
  'errors.secrets_confirmation_required': 'Confirm that the archive may contain credentials and secrets.',
  'errors.format_unsupported': 'Unsupported archive format.',
  'errors.destination_invalid': 'Choose a valid destination folder outside profiles.',
  'errors.export_failed': 'Could not create the profile archive.',
  'errors.import_missing_file': 'Choose an archive file to import.',
  'errors.upload_missing': 'No archive was uploaded.',
  'errors.upload_too_large': 'The uploaded archive is too large.',
  'errors.archive_not_found': 'The archive could not be found.',
  'errors.archive_invalid': 'The file is not a valid profile archive.',
  'errors.archive_unsafe': 'The archive contains an unsafe path or link.',
  'errors.archive_too_large': 'The archive is too large to import.',
  'errors.archive_too_many_files': 'The archive contains too many files.',
  'errors.import_token_invalid': 'The inspected archive expired or is unknown. Inspect it again.',
  'errors.import_no_profiles': 'Select at least one profile to import.',
  'errors.import_profile_missing': 'The selected profile is not in the archive.',
  'errors.import_empty': 'The selection contains no files to import.',
  'errors.import_failed': 'Could not import the profile archive.',
  'errors.import_no_categories': 'Select at least one category to import.',
  'errors.export_not_found': 'The export file was not found.',
  'errors.unknown': 'Something went wrong.',
  'fields.profile': 'Profile',
  'fields.path': 'Path',
  'fields.fileName': 'File name',
  'fields.destination': 'Destination',
  'fields.categories': 'Categories',
  'fields.selections': 'Profiles',
}

export function makeT(t) {
  const translate = typeof t === 'function' ? t : () => ''
  return (key, params = {}) => {
    const value = translate(key)
    const text = value && value !== key ? value : FALLBACK[key] || key
    return format(text, params)
  }
}

function fieldLabel(t, field) {
  if (typeof field !== 'string' || !field) return ''
  const key = `fields.${field}`
  const label = t(key)
  return label && label !== key ? label : field
}

function withReason(text, params) {
  const reason = typeof params?.reason === 'string' ? params.reason.trim() : ''
  if (!reason || text.includes(reason)) return text
  return `${text} (${reason})`
}

export function errorText(t, error) {
  let code = null
  let params = {}
  let detail = ''
  let text = ''
  if (error && typeof error === 'object') {
    if (typeof error.code === 'string') {
      code = error.code
      params = error.params && typeof error.params === 'object' ? { ...error.params } : {}
    }
    if (typeof error.detail === 'string') detail = error.detail
    if (typeof error.message === 'string') text = error.message
    else if (!code && !detail) text = String(error)
  } else if (typeof error === 'string') {
    text = error
  }
  if (!code && text) {
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(text.slice(start, end + 1))
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.code === 'string') {
            code = parsed.code
            params = parsed.params && typeof parsed.params === 'object' ? { ...parsed.params } : {}
          }
          if (!detail && typeof parsed.detail === 'string') detail = parsed.detail
        }
      } catch {
        // not embedded JSON
      }
    }
  }
  if (code) {
    const values = { ...params }
    if (values.field) values.field = fieldLabel(t, values.field)
    const key = `errors.${code}`
    const translated = t(key, values)
    if (translated && translated !== key) return withReason(translated, params)
    if (detail) return withReason(detail, params)
    if (text) return withReason(text, params)
    return withReason(t('errors.unknown'), params)
  }
  if (detail) return detail
  return text || t('errors.unknown')
}

export function warningText(t, warning) {
  const code = warning && typeof warning === 'object' ? warning.code : warning
  if (typeof code !== 'string' || !code) return ''
  const key = `warnings.${code}`
  const params = warning && typeof warning === 'object' ? warning : {}
  const text = t(key, params)
  return text && text !== key ? text : code
}

export function toastError(host, t, err) {
  if (host && typeof host.notify === 'function') {
    host.notify({ kind: 'error', message: errorText(t, err) })
  }
}
