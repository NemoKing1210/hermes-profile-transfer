import { PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA, host } from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'
import { setRest } from './api.js'
import { ID, PAGE_PATH } from './const.js'
import { BUNDLES } from './i18n.js'
import { injectStyles } from './lib/styles.js'
import { App } from './pages/App.js'
import styles from './styles.css'

function translate(ctx) {
  return (key, fallback) => {
    const value = ctx.i18n?.t?.(key)
    return value && value !== key ? value : fallback
  }
}

function contributions(ctx) {
  const pick = translate(ctx)
  return [
    {
      id: 'page',
      area: ROUTES_AREA,
      data: { path: PAGE_PATH },
      render: () => jsx(App, { ctx }),
    },
    {
      id: 'nav',
      area: SIDEBAR_NAV_AREA,
      order: 62,
      data: {
        path: PAGE_PATH,
        label: pick('nav.profileTransfer', 'Profile Transfer'),
        codicon: 'arrow-swap',
      },
    },
    {
      id: 'open',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-profile-transfer.open',
        label: pick('palette.open', 'Profile Transfer: open page'),
        keywords: ['profile', 'transfer', 'export', 'import', 'backup'],
        run: () => host.navigate(PAGE_PATH),
      },
    },
  ]
}

export default {
  id: ID,
  name: 'Profile Transfer',
  defaultEnabled: false,
  register(ctx) {
    setRest(ctx.rest)
    ctx.i18n?.register?.(BUNDLES)

    const disposeStyles = injectStyles(typeof document === 'undefined' ? null : document, styles)
    let disposeContributions = null

    const contribute = () => {
      disposeContributions?.()
      disposeContributions = ctx.registerMany(contributions(ctx))
    }

    contribute()
    const disposeLocale = ctx.i18n?.onLocaleChange?.(contribute)
    ctx.onDispose?.(() => {
      disposeLocale?.()
      disposeContributions?.()
      disposeStyles?.()
    })
  },
}
