export const ID = 'hermes-profile-transfer'
export const PAGE_PATH = '/profile-transfer'
export const API_BASE = '/api/plugins/hermes-profile-transfer'

export const CATEGORIES = [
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
export const DEFAULT_CATEGORIES = ['config', 'memories', 'skills', 'plugins']
export const FULL_CATEGORIES = [
  'config',
  'memories',
  'skills',
  'plugins',
  'history',
  'cron',
  'workspace',
  'customization',
]
export const SECRET_CATEGORY = 'secrets'

export const FORMATS = [
  { id: 'tar.gz', labelKey: 'formatTarGz' },
  { id: 'zip', labelKey: 'formatZip' },
]
export const FORMAT_IDS = FORMATS.map((format) => format.id)

export const TABS = [
  { id: 'export', labelKey: 'tabExport' },
  { id: 'import', labelKey: 'tabImport' },
  { id: 'history', labelKey: 'tabHistory' },
]
export const TAB_IDS = TABS.map((tab) => tab.id)

export const FILE_ACCEPT = '.tar.gz,.tgz,.zip,application/gzip,application/zip'
export const PROFILE_NAME_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/
export const RESERVED_PROFILE_NAMES = ['hermes', 'default', 'test', 'tmp', 'root', 'sudo']
