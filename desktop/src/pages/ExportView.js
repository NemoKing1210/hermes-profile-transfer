import { Badge, Button, Input, SegmentedControl, host } from '@hermes/plugin-sdk'
import { useMemo, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { CheckRow, Notice, PageIntro, ProfileAvatar, ProfileGroupList, Section } from '../components/ui.js'
import { CATEGORIES, DEFAULT_CATEGORIES, FORMATS, FULL_CATEGORIES, SECRET_CATEGORY } from '../const.js'
import { formatBytes } from '../format.js'
import { errorText, warningText } from '../lib/ui.js'

function sameSet(list, set) {
  if (list.length !== set.size) return false
  return list.every((item) => set.has(item))
}

function presetOf(selected) {
  if (sameSet(DEFAULT_CATEGORIES, selected)) return 'essentials'
  if (sameSet(FULL_CATEGORIES, selected)) return 'full'
  return 'custom'
}

export function ExportView({ t, locale, health, profilesQuery, refreshAll, ctx }) {
  const api = getApi()
  const items = profilesQuery?.data?.items || []
  const [unselected, setUnselected] = useState({})
  const [selectedCats, setSelectedCats] = useState(() => new Set(DEFAULT_CATEGORIES))
  const [format, setFormat] = useState('tar.gz')
  const [fileName, setFileName] = useState('')
  const [destination, setDestination] = useState('')
  const [confirmSecrets, setConfirmSecrets] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const selectedProfiles = items.filter((item) => !unselected[item.name])
  const selectedNames = selectedProfiles.map((item) => item.name)
  const preset = presetOf(selectedCats)

  const aggregate = useMemo(() => {
    const totals = {}
    for (const category of CATEGORIES) totals[category] = { files: 0, bytes: 0 }
    for (const item of selectedProfiles) {
      for (const category of CATEGORIES) {
        const stat = item.categories?.[category]
        if (!stat) continue
        totals[category].files += stat.files || 0
        totals[category].bytes += stat.bytes || 0
      }
    }
    return totals
  }, [items, unselected])

  const selectedStats = useMemo(() => {
    let files = 0
    let bytes = 0
    for (const category of selectedCats) {
      files += aggregate[category]?.files || 0
      bytes += aggregate[category]?.bytes || 0
    }
    return { files, bytes }
  }, [aggregate, selectedCats])

  const selectPreset = (value) => {
    if (value === 'essentials') {
      setSelectedCats(new Set(DEFAULT_CATEGORIES))
      setConfirmSecrets(false)
    } else if (value === 'full') {
      setSelectedCats(new Set(FULL_CATEGORIES))
      setConfirmSecrets(false)
    }
  }

  const toggleCategory = (category, checked) => {
    setSelectedCats((current) => {
      const next = new Set(current)
      if (checked) next.add(category)
      else next.delete(category)
      return next
    })
    if (!checked && category === SECRET_CATEGORY) setConfirmSecrets(false)
  }

  const toggleAll = (selected) => {
    if (selected) setUnselected({})
    else {
      const next = {}
      for (const item of items) next[item.name] = true
      setUnselected(next)
    }
  }

  const onExport = async () => {
    setError('')
    if (!selectedNames.length) {
      setError(t('exportNoProfiles'))
      return
    }
    if (!selectedCats.size) {
      setError(t('exportNoCategories'))
      return
    }
    if (selectedCats.has(SECRET_CATEGORY) && !confirmSecrets) {
      setError(t('exportSecretsUnconfirmed'))
      return
    }
    setBusy(true)
    try {
      const response = await api.exportProfiles({
        profiles: selectedNames,
        categories: Array.from(selectedCats),
        format,
        fileName: fileName.trim(),
        destination: destination.trim(),
        confirmSecrets,
      })
      setResult(response)
      host.notify({ kind: 'info', message: t('exportDone') })
      await refreshAll?.()
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy(false)
    }
  }

  const reveal = (path) => {
    if (ctx?.os?.revealPath) ctx.os.revealPath(path)
  }

  const copyPath = async (path) => {
    if (!ctx?.os?.writeClipboard) return
    const ok = await ctx.os.writeClipboard(path)
    if (ok) host.notify({ kind: 'info', message: t('copied') })
  }

  const allSelected = items.length > 0 && selectedProfiles.length === items.length

  const renderProfileRow = (item) => {
    const checked = !unselected[item.name]
    return jsxs(
      'label',
      {
        className: `hpt-profile${checked ? ' hpt-profile--selected' : ''}`,
        children: [
          jsx('input', {
            checked,
            className: 'hpt-checkbox',
            onChange: (event) =>
              setUnselected((current) => {
                const next = { ...current }
                if (event.target.checked) delete next[item.name]
                else next[item.name] = true
                return next
              }),
            type: 'checkbox',
            'aria-label': item.displayName || item.name,
          }),
          jsx(ProfileAvatar, {
            name: item.name,
            displayName: item.displayName,
          }),
          jsxs('span', {
            className: 'hpt-profile__body',
            children: [
              jsxs('span', {
                className: 'hpt-profile__title',
                children: [
                  jsx(
                    'span',
                    {
                      children: item.displayName || item.name,
                    },
                    'display'
                  ),
                  jsx(
                    Badge,
                    {
                      variant: 'muted',
                      size: 'xs',
                      children: item.name,
                    },
                    'id'
                  ),
                  item.isDefault
                    ? jsx(
                        Badge,
                        {
                          variant: 'outline',
                          size: 'xs',
                          children: t('profileDefault'),
                        },
                        'default'
                      )
                    : null,
                  item.hasSecrets
                    ? jsx(
                        Badge,
                        {
                          variant: 'warn',
                          size: 'xs',
                          children: t('profileSecrets'),
                        },
                        'secrets'
                      )
                    : null,
                ].filter(Boolean),
              }),
              item.description
                ? jsx('span', {
                    className: 'hpt-profile__desc',
                    children: item.description,
                  })
                : null,
              jsx('span', {
                className: 'hpt-profile__meta',
                children: t('profileSize', {
                  files: item.totalFiles ?? 0,
                  size: formatBytes(item.totalBytes ?? 0, locale),
                }),
              }),
            ],
          }),
        ],
      },
      item.name
    )
  }

  return jsxs('div', {
    className: 'hpt-stack',
    children: [
      jsx(PageIntro, { title: t('exportTitle'), hint: t('exportHint') }),
      jsxs('div', {
        className: 'hpt-columns',
        children: [
          jsxs('div', {
            className: 'hpt-stack hpt-columns__side',
            children: [
              jsx(Section, {
                title: t('profiles'),
                hint: t('profilesHint'),
                aside: jsxs('div', {
                  className: 'hpt-actions',
                  children: [
                    jsx(Button, {
                      onClick: () => toggleAll(true),
                      size: 'xs',
                      variant: 'ghost',
                      disabled: allSelected,
                      children: t('selectAll'),
                    }),
                    jsx(Button, {
                      onClick: () => toggleAll(false),
                      size: 'xs',
                      variant: 'ghost',
                      disabled: selectedProfiles.length === 0,
                      children: t('selectNone'),
                    }),
                  ],
                }),
                children:
                  profilesQuery?.isPending && !profilesQuery?.data
                    ? jsx(Notice, { children: t('loading') })
                    : items.length === 0
                      ? jsx(Notice, { children: t('profileNoFiles') })
                      : jsx(ProfileGroupList, {
                          items,
                          renderItem: renderProfileRow,
                          unassignedLabel: t('sectionUnassigned'),
                        }),
              }),
            ],
          }),
          jsxs('div', {
            className: 'hpt-stack',
            children: [
              jsx(Section, {
                title: t('categories'),
                hint: t('categoriesHint'),
                aside: jsx(SegmentedControl, {
                  onChange: selectPreset,
                  options: [
                    { id: 'essentials', label: t('presetEssentials') },
                    { id: 'full', label: t('presetFull') },
                    { id: 'custom', label: t('presetCustom') },
                  ],
                  value: preset,
                }),
                children: jsxs('div', {
                  className: 'hpt-stack hpt-stack--sm',
                  children: [
                    jsx(Notice, { children: t('presetHint') }),
                    jsx('div', {
                      className: 'hpt-list',
                      children: CATEGORIES.map((category) => {
                        const stat = aggregate[category] || { files: 0, bytes: 0 }
                        return jsx(
                          CheckRow,
                          {
                            checked: selectedCats.has(category),
                            description: t(`categoryHint.${category}`),
                            label: t(`category.${category}`),
                            meta:
                              stat.files > 0
                                ? t('profileSize', {
                                    files: stat.files,
                                    size: formatBytes(stat.bytes, locale),
                                  })
                                : '—',
                            name: `category-${category}`,
                            onChange: (checked) => toggleCategory(category, checked),
                            tone: category === SECRET_CATEGORY ? 'danger' : undefined,
                          },
                          category
                        )
                      }),
                    }),
                  ],
                }),
              }),
              selectedCats.has(SECRET_CATEGORY)
                ? jsxs('div', {
                    className: 'hpt-stack hpt-stack--sm',
                    children: [
                      jsx(Notice, {
                        role: 'alert',
                        tone: 'danger',
                        children: t('secretsWarning'),
                      }),
                      jsx(CheckRow, {
                        checked: confirmSecrets,
                        label: t('secretsConfirm'),
                        name: 'confirm-secrets',
                        onChange: setConfirmSecrets,
                        tone: 'danger',
                      }),
                    ],
                  })
                : null,
              jsx(Section, {
                title: t('format'),
                hint: t('formatHint'),
                children: jsx(SegmentedControl, {
                  onChange: setFormat,
                  options: FORMATS.map((item) => ({ id: item.id, label: t(item.labelKey) })),
                  value: format,
                }),
              }),
              jsx('div', {
                className: 'hpt-field-grid',
                children: [
                  jsxs('label', {
                    className: 'hpt-field',
                    children: [
                      jsx('span', { className: 'hpt-field__label', children: t('fileName') }),
                      jsx(Input, {
                        'aria-label': t('fileName'),
                        onChange: (event) => setFileName(event.target.value),
                        placeholder: t('fileNamePlaceholder'),
                        value: fileName,
                      }),
                      jsx('span', { className: 'hpt-field__hint', children: t('fileNameHint') }),
                    ],
                  }),
                  jsxs('label', {
                    className: 'hpt-field',
                    children: [
                      jsx('span', { className: 'hpt-field__label', children: t('destination') }),
                      jsx(Input, {
                        'aria-label': t('destination'),
                        onChange: (event) => setDestination(event.target.value),
                        placeholder: health?.exportsDir || t('destinationPlaceholder'),
                        value: destination,
                      }),
                      jsx('span', { className: 'hpt-field__hint', children: t('destinationHint') }),
                    ],
                  }),
                ],
              }),
              jsx(Notice, {
                children: t('exportEstimate', {
                  profiles: selectedProfiles.length,
                  size: formatBytes(selectedStats.bytes, locale),
                }),
              }),
              error ? jsx('p', { className: 'hpt-error', role: 'alert', children: error }) : null,
              jsxs('div', {
                className: 'hpt-actions',
                children: [
                  jsx(Button, {
                    disabled:
                      busy ||
                      !selectedNames.length ||
                      !selectedCats.size ||
                      (selectedCats.has(SECRET_CATEGORY) && !confirmSecrets),
                    loading: busy,
                    onClick: () => void onExport(),
                    children: busy ? t('exporting') : t('exportButton'),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      result
        ? jsxs(Section, {
            title: t('exportResultTitle'),
            hint: result.fileName,
            children: jsxs('div', {
              className: 'hpt-stack hpt-stack--sm',
              children: [
                jsx(Notice, {
                  children: t('exportSummary', {
                    profiles: result.profiles?.length ?? 0,
                    files: (result.profiles || []).reduce((sum, item) => sum + (item.files || 0), 0),
                    size: formatBytes(result.sizeBytes, locale),
                  }),
                }),
                jsxs('div', {
                  className: 'hpt-result',
                  children: [
                    jsx('span', { className: 'hpt-result__label', children: t('savedTo') }),
                    jsx('code', { className: 'hpt-code', children: result.archive }),
                  ],
                }),
                jsxs('div', {
                  className: 'hpt-actions',
                  children: [
                    jsx(Button, {
                      onClick: () => reveal(result.archive),
                      size: 'sm',
                      variant: 'secondary',
                      children: t('reveal'),
                    }),
                    jsx(Button, {
                      onClick: () => void copyPath(result.archive),
                      size: 'sm',
                      variant: 'ghost',
                      children: t('copy'),
                    }),
                  ],
                }),
                (result.warnings || []).length
                  ? jsxs('div', {
                      className: 'hpt-stack hpt-stack--sm',
                      children: (result.warnings || []).map((warning, index) =>
                        jsx(
                          Notice,
                          { tone: 'warn', children: warningText(t, warning) },
                          `${warning.code || 'warning'}-${index}`
                        )
                      ),
                    })
                  : null,
              ],
            }),
          })
        : null,
    ],
  })
}
