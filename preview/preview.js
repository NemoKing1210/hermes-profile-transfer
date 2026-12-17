import { jsx } from 'react/jsx-runtime'
import { definePreview, icons } from '@nemoking/hermes-plugin-preview'
import { setRest } from '../desktop/src/api.js'
import { ID } from '../desktop/src/const.js'
import { BUNDLES } from '../desktop/src/i18n.js'
import { App } from '../desktop/src/pages/App.js'
import pluginStyles from '../desktop/src/styles.css'
import scenariosData from './scenarios.json'
import staticBackend from './static-backend.js'

const LOCALES = [
  ['en', 'English'],
  ['ru', 'Русский'],
  ['uk', 'Українська'],
  ['es', 'Español'],
  ['pt', 'Português'],
  ['de', 'Deutsch'],
  ['fr', 'Français'],
  ['it', 'Italiano'],
  ['tr', 'Türkçe'],
  ['zh', '中文'],
  ['zh-hant', '繁體中文'],
  ['ja', '日本語'],
  ['ko', '한국어'],
  ['ar', 'العربية'],
]

const SCENARIOS = Object.entries(scenariosData.scenarios).map(([id, scenario]) => ({
  id,
  label: scenario.label || id,
  description: scenario.description || '',
}))

let activeHost = null

function makeCtx(services) {
  return {
    rest: services.rest,
    os: {
      openExternal: services.os.openExternal,
      revealPath: (path) => {
        activeHost?.notify({ kind: 'info', message: `Preview: reveal ${path}` })
        return Promise.resolve(false)
      },
      writeClipboard: services.os.writeClipboard,
    },
  }
}

export default definePreview({
  navigation: [
    {
      id: 'views',
      label: 'Views',
      items: [{ id: 'page', label: 'Profile Transfer', view: 'page', icon: icons.Archive }],
    },
  ],
  scenarios: SCENARIOS,
  locales: LOCALES,
  i18n: BUNDLES,
  styles: [pluginStyles],
  staticBackend,
  setup(services) {
    activeHost = services.host
    setRest(services.rest)
  },
  render({ services }) {
    return jsx(App, { ctx: makeCtx(services) }, `${ID}-preview`)
  },
})
