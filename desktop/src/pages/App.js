import {
  Tabs,
  TabsList,
  TabsTrigger,
  queryClient,
  useI18n,
  usePluginI18n,
  useQuery,
} from '@hermes/plugin-sdk'
import { useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import pluginIcon from '../../assets/plugin-icon.png'
import { getApi } from '../api.js'
import { ErrorBoundary } from '../components/ErrorBoundary.js'
import { ErrorView } from '../components/ErrorView.js'
import { PageHeader } from '../components/PageHeader.js'
import { ID, TABS } from '../const.js'
import { isRtlLocale } from '../i18n.js'
import { makeT } from '../lib/ui.js'
import { ExportView } from './ExportView.js'
import { HistoryView } from './HistoryView.js'
import { ImportView } from './ImportView.js'

export function App({ ctx }) {
  const t = makeT(usePluginI18n(ID))
  const { locale } = useI18n()
  const api = getApi()
  const [tab, setTab] = useState('export')

  const healthQuery = useQuery({
    queryKey: [ID, 'health'],
    queryFn: () => api.health(),
    staleTime: 60_000,
  })
  const profilesQuery = useQuery({
    queryKey: [ID, 'profiles'],
    queryFn: () => api.profiles(),
    staleTime: 15_000,
  })
  const exportsQuery = useQuery({
    queryKey: [ID, 'exports'],
    queryFn: () => api.listExports(),
    staleTime: 10_000,
  })
  const historyQuery = useQuery({
    queryKey: [ID, 'history'],
    queryFn: () => api.history(),
    staleTime: 10_000,
  })

  const refreshAll = async () => {
    await queryClient.invalidateQueries?.({ queryKey: [ID] })
  }

  const existingProfiles = (profilesQuery.data?.items || []).map((item) => item.name)

  const header = jsx(
    PageHeader,
    {
      children: jsxs('div', {
        className: 'hpt-header',
        children: [
          jsx(
            'img',
            {
              'aria-hidden': 'true',
              alt: '',
              className: 'hpt-header__icon',
              src: pluginIcon,
            },
            'icon'
          ),
          jsx('span', { className: 'hpt-header__title', children: t('meta.name') }, 'title'),
          jsx('span', { className: 'hpt-header__subtitle', children: t('meta.subtitle') }, 'subtitle'),
          jsx(
            'div',
            {
              className: 'hpt-header__nav',
              children: jsx(Tabs, {
                onValueChange: setTab,
                value: tab,
                children: jsx(TabsList, {
                  children: TABS.map((item) =>
                    jsx(
                      TabsTrigger,
                      {
                        value: item.id,
                        children: t(item.labelKey),
                      },
                      item.id
                    )
                  ),
                }),
              }),
            },
            'nav'
          ),
        ],
      }),
    },
    'header'
  )

  const view = () => {
    if (tab === 'import') {
      return jsx(ImportView, {
        existingProfiles,
        locale,
        refreshAll,
        t,
      })
    }
    if (tab === 'history') {
      return jsx(HistoryView, {
        ctx,
        exportsQuery,
        health: healthQuery.data,
        historyQuery,
        locale,
        refreshAll,
        t,
      })
    }
    if (profilesQuery.error && !profilesQuery.data) {
      return jsx(ErrorView, {
        error: profilesQuery.error,
        onRetry: () => profilesQuery.refetch?.(),
        t,
      })
    }
    return jsx(ExportView, {
      ctx,
      health: healthQuery.data,
      locale,
      profilesQuery,
      refreshAll,
      t,
    })
  }

  return jsx(ErrorBoundary, {
    t,
    children: jsxs('div', {
      className: 'hpt-page',
      dir: isRtlLocale(locale) ? 'rtl' : 'ltr',
      children: [
        header,
        jsx(
          'div',
          {
            className: 'hpt-body',
            children: view(),
          },
          'body'
        ),
      ],
    }),
  })
}
