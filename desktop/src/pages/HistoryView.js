import { Badge, Button, host } from '@hermes/plugin-sdk'
import { useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { Notice, PageIntro, Section } from '../components/ui.js'
import { formatBytes, formatDateTime } from '../format.js'
import { errorText } from '../lib/ui.js'

export function HistoryView({ t, locale, exportsQuery, historyQuery, refreshAll, ctx, health }) {
  const api = getApi()
  const [pendingDelete, setPendingDelete] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const exports = exportsQuery?.data?.items || []
  const history = historyQuery?.data?.items || []

  const reveal = (path) => {
    if (ctx?.os?.revealPath) ctx.os.revealPath(path)
  }

  const deleteExport = async (name) => {
    setBusy(name)
    setError('')
    try {
      await api.deleteExport(name)
      setPendingDelete('')
      host.notify({ kind: 'info', message: t('deleteDone') })
      await refreshAll?.()
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  return jsxs('div', {
    className: 'hpt-stack',
    children: [
      jsx(PageIntro, { title: t('historyTitle'), hint: t('historyHint') }),
      jsxs(Section, {
        title: t('managedExports'),
        hint: t('managedExportsHint', { dir: health?.exportsDir || '—' }),
        children: exports.length
          ? jsx('div', {
              className: 'hpt-list',
              children: exports.map((item) =>
                jsxs(
                  'div',
                  {
                    className: 'hpt-history-row',
                    children: [
                      jsxs('div', {
                        className: 'hpt-history-row__body',
                        children: [
                          jsx('span', { className: 'hpt-row__name', children: item.name }),
                          jsx('span', {
                            className: 'hpt-profile__meta',
                            children: `${formatBytes(item.sizeBytes, locale)} · ${formatDateTime(item.modifiedAt, locale)}`,
                          }),
                        ],
                      }),
                      jsxs('div', {
                        className: 'hpt-actions',
                        children: [
                          jsx(Button, {
                            onClick: () => reveal(item.path),
                            size: 'xs',
                            variant: 'ghost',
                            children: t('reveal'),
                          }),
                          pendingDelete === item.name
                            ? jsxs('div', {
                                className: 'hpt-actions',
                                children: [
                                  jsx('span', {
                                    className: 'hpt-note',
                                    children: t('deleteHint', { name: item.name }),
                                  }),
                                  jsx(Button, {
                                    disabled: busy === item.name,
                                    onClick: () => void deleteExport(item.name),
                                    size: 'xs',
                                    variant: 'secondary',
                                    children: t('deleteConfirm'),
                                  }),
                                  jsx(Button, {
                                    onClick: () => setPendingDelete(''),
                                    size: 'xs',
                                    variant: 'ghost',
                                    children: t('deleteCancel'),
                                  }),
                                ],
                              })
                            : jsx(Button, {
                                onClick: () => setPendingDelete(item.name),
                                size: 'xs',
                                variant: 'ghost',
                                children: t('deleteConfirm'),
                              }),
                        ],
                      }),
                    ],
                  },
                  item.name
                )
              ),
            })
          : jsx(Notice, { children: t('noExports') }),
      }),
      error ? jsx('p', { className: 'hpt-error', role: 'alert', children: error }) : null,
      jsx(Section, {
        title: t('recentHistory'),
        children: history.length
          ? jsx('div', {
              className: 'hpt-list',
              children: history.map((item) => {
                const action = item.action === 'import' ? 'import' : 'export'
                const profiles = Array.isArray(item.profiles) ? item.profiles.join(', ') : ''
                const categories = Array.isArray(item.categories) ? item.categories.join(', ') : ''
                const size = item.sizeBytes ?? item.archiveSizeBytes ?? 0
                return jsxs(
                  'div',
                  {
                    className: 'hpt-history-row',
                    children: [
                      jsxs('div', {
                        className: 'hpt-history-row__body',
                        children: [
                          jsxs('div', {
                            className: 'hpt-profile__title',
                            children: [
                              jsx(Badge, {
                                variant: action === 'import' ? 'success' : 'muted',
                                size: 'xs',
                                children: t(action === 'import' ? 'historyImport' : 'historyExport'),
                              }),
                              jsx('span', {
                                className: 'hpt-row__name',
                                children: item.fileName || item.archive || '—',
                              }),
                              item.hasSecrets
                                ? jsx(Badge, {
                                    variant: 'warn',
                                    size: 'xs',
                                    children: t('historySecrets'),
                                  })
                                : null,
                            ].filter(Boolean),
                          }),
                          jsx('span', {
                            className: 'hpt-profile__meta',
                            children: `${formatDateTime(item.at, locale)} · ${formatBytes(size, locale)}`,
                          }),
                          profiles
                            ? jsx('span', {
                                className: 'hpt-profile__meta',
                                children: t('historyProfiles', { profiles }),
                              })
                            : null,
                          categories
                            ? jsx('span', {
                                className: 'hpt-profile__meta',
                                children: t('historyCategories', { categories }),
                              })
                            : null,
                        ],
                      }),
                      item.action === 'export' && item.managed && item.archive
                        ? jsx(Button, {
                            onClick: () => reveal(item.archive),
                            size: 'xs',
                            variant: 'ghost',
                            children: t('reveal'),
                          })
                        : null,
                    ],
                  },
                  item.id || `${item.at}-${item.fileName}`
                )
              }),
            })
          : jsx(Notice, { children: t('noHistory') }),
      }),
      jsx(Section, {
        title: t('storagePaths'),
        children: jsxs('dl', {
          className: 'hpt-paths',
          children: [
            ['hermesHome', health?.hermesHome],
            ['profilesRoot', health?.profilesRoot],
            ['exportsDir', health?.exportsDir],
            ['dataDir', health?.dataDir],
          ].map(([label, value]) =>
            jsxs(
              'div',
              {
                className: 'hpt-paths__row',
                children: [
                  jsx('dt', { children: t(label) }),
                  jsx('dd', { className: 'hpt-code', children: value || '—' }),
                ],
              },
              label
            )
          ),
        }),
      }),
    ],
  })
}
