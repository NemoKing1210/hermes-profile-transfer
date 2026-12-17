import { Badge, Button, Input, host } from '@hermes/plugin-sdk'
import { useMemo, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { CheckRow, Notice, PageIntro, ProfileAvatar, ProfileGroupList, Section } from '../components/ui.js'
import { CATEGORIES, FILE_ACCEPT, SECRET_CATEGORY } from '../const.js'
import { formatBytes } from '../format.js'
import {
  buildSelections,
  defaultProfileCategories,
  normalizeTargetInput,
  validateTargetName,
} from '../lib/importPlan.js'
import { errorText, warningText } from '../lib/ui.js'

export function ImportView({ t, locale, existingProfiles = [], refreshAll }) {
  const api = getApi()
  const fileRef = useRef(null)
  const [pathInput, setPathInput] = useState('')
  const [inspected, setInspected] = useState(null)
  const [included, setIncluded] = useState({})
  const [targets, setTargets] = useState({})
  const [selectedCats, setSelectedCats] = useState({})
  const [confirmSecrets, setConfirmSecrets] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const profiles = inspected?.profiles || []

  const setupInspection = (data) => {
    setInspected(data)
    setResult(null)
    setError('')
    const nextIncluded = {}
    const nextTargets = {}
    const nextCategories = {}
    for (const profile of data.profiles || []) {
      nextIncluded[profile.sourceName] = true
      nextTargets[profile.sourceName] = profile.suggestedName || profile.sourceName
      nextCategories[profile.sourceName] = new Set(defaultProfileCategories(profile))
    }
    setIncluded(nextIncluded)
    setTargets(nextTargets)
    setSelectedCats(nextCategories)
    setConfirmSecrets(false)
  }

  const runInspect = async (work, key) => {
    setError('')
    setBusy(key)
    try {
      const data = await work()
      setupInspection(data)
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const onFile = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) {
      setError(t('importNoFile'))
      return
    }
    await runInspect(async () => {
      const bytes = await file.arrayBuffer()
      return api.inspectUpload({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        bytes,
      })
    }, 'inspect')
  }

  const onPath = async (event) => {
    event?.preventDefault?.()
    if (!pathInput.trim()) {
      setError(t('importNoFile'))
      return
    }
    await runInspect(() => api.inspectPath(pathInput.trim()), 'inspect')
  }

  const selectedCategoriesFor = (profile) => selectedCats[profile.sourceName] || new Set()

  const toggleCategory = (sourceName, category, checked) => {
    setSelectedCats((current) => {
      const next = new Set(current[sourceName] || [])
      if (checked) next.add(category)
      else next.delete(category)
      return { ...current, [sourceName]: next }
    })
    if (!checked && category === SECRET_CATEGORY) {
      const otherHasSecrets = profiles.some(
        (profile) =>
          profile.sourceName !== sourceName &&
          included[profile.sourceName] &&
          selectedCategoriesFor(profile).has(SECRET_CATEGORY)
      )
      if (!otherHasSecrets) setConfirmSecrets(false)
    }
  }

  const targetCheck = (profile) => {
    const raw = targets[profile.sourceName] ?? ''
    const otherTargets = profiles
      .filter((item) => item.sourceName !== profile.sourceName && included[item.sourceName])
      .map((item) => normalizeTargetInput(targets[item.sourceName]))
    return validateTargetName(raw, { existing: existingProfiles, otherTargets })
  }

  const activeProfiles = profiles.filter((profile) => included[profile.sourceName])
  const hasInvalidTarget = activeProfiles.some((profile) => targetCheck(profile).error)
  const hasProfileWithoutCategories = activeProfiles.some(
    (profile) => selectedCategoriesFor(profile).size === 0
  )
  const activeSecretsSelected = activeProfiles.some((profile) =>
    selectedCategoriesFor(profile).has(SECRET_CATEGORY)
  )
  const selectedFileCount = useMemo(() => {
    let files = 0
    for (const profile of activeProfiles) {
      for (const category of selectedCats[profile.sourceName] || []) {
        files += profile.categories?.[category]?.files || 0
      }
    }
    return files
  }, [inspected, included, selectedCats])

  const onApply = async () => {
    setError('')
    if (!activeProfiles.length) {
      setError(t('importNoSelection'))
      return
    }
    if (hasProfileWithoutCategories) {
      setError(t('importNoCategories'))
      return
    }
    if (activeSecretsSelected && !confirmSecrets) {
      setError(t('importSecretsConfirm'))
      return
    }
    if (hasInvalidTarget) {
      setError(t('importTargetInvalid'))
      return
    }
    if (selectedFileCount === 0) {
      setError(t('importNoCategoryFiles'))
      return
    }
    setBusy('apply')
    try {
      const selections = buildSelections({
        profiles,
        included,
        targets,
        selectedCategories: selectedCats,
      })
      const response = await api.applyImport({
        token: inspected.token,
        selections,
        confirmSecrets,
      })
      setResult(response)
      setInspected(null)
      host.notify({ kind: 'info', message: t('importDone') })
      await refreshAll?.()
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const renderProfileRow = (profile) => {
    const check = targetCheck(profile)
    const selected = selectedCategoriesFor(profile)
    const presentCategories = CATEGORIES.filter(
      (category) => (profile.categories?.[category]?.files || 0) > 0
    )
    const isIncluded = Boolean(included[profile.sourceName])
    return jsxs(
      'div',
      {
        className: `hpt-import-row${isIncluded ? ' hpt-import-row--selected' : ''}`,
        children: [
          jsx('input', {
            checked: isIncluded,
            className: 'hpt-checkbox',
            'aria-label': profile.sourceName,
            onChange: (event) =>
              setIncluded((current) => ({
                ...current,
                [profile.sourceName]: event.target.checked,
              })),
            type: 'checkbox',
          }),
          jsx(ProfileAvatar, {
            name: profile.sourceName,
            displayName: profile.displayName,
          }),
          jsxs('div', {
            className: 'hpt-import-row__body',
            children: [
              jsxs(
                'div',
                {
                  className: 'hpt-profile__title',
                  children: [
                    jsx(
                      'span',
                      {
                        children: profile.displayName || profile.sourceName,
                      },
                      'display'
                    ),
                    jsx(
                      Badge,
                      {
                        variant: 'muted',
                        size: 'xs',
                        children: profile.sourceName,
                      },
                      'id'
                    ),
                    profile.hasSecrets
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
                },
                'title'
              ),
              jsxs(
                'label',
                {
                  className: 'hpt-field hpt-field--compact',
                  children: [
                    jsx('span', {
                      className: 'hpt-field__label',
                      children: t('importTarget'),
                    }),
                    jsx(Input, {
                      'aria-label': `${t('importTarget')} ${profile.sourceName}`,
                      disabled: !isIncluded,
                      onChange: (event) =>
                        setTargets((current) => ({
                          ...current,
                          [profile.sourceName]: event.target.value,
                        })),
                      placeholder: t('importTargetPlaceholder'),
                      value: targets[profile.sourceName] ?? '',
                    }),
                  ],
                },
                'target'
              ),
              check.error
                ? jsx(
                    'span',
                    {
                      className: 'hpt-field__error',
                      role: 'alert',
                      children: t(check.error),
                    },
                    'target-error'
                  )
                : null,
              jsx(
                'span',
                {
                  className: 'hpt-profile__meta',
                  children: t('profileSize', {
                    files: profile.files,
                    size: formatBytes(profile.bytes, locale),
                  }),
                },
                'meta'
              ),
              isIncluded
                ? jsxs(
                    'div',
                    {
                      className: 'hpt-import-cats',
                      children: [
                        jsx(
                          'span',
                          {
                            className: 'hpt-field__label',
                            children: t('importCategories'),
                          },
                          'label'
                        ),
                        jsx(
                          'div',
                          {
                            className: 'hpt-import-cats__grid',
                            children: presentCategories.map((category) => {
                              const stat = profile.categories[category]
                              return jsx(
                                CheckRow,
                                {
                                  checked: selected.has(category),
                                  label: t(`category.${category}`),
                                  meta: t('profileSize', {
                                    files: stat.files,
                                    size: formatBytes(stat.bytes, locale),
                                  }),
                                  name: `import-category-${profile.sourceName}-${category}`,
                                  onChange: (checked) =>
                                    toggleCategory(profile.sourceName, category, checked),
                                  tone: category === SECRET_CATEGORY ? 'danger' : undefined,
                                },
                                category
                              )
                            }),
                          },
                          'grid'
                        ),
                        selected.size === 0
                          ? jsx(
                              'span',
                              {
                                className: 'hpt-field__error',
                                role: 'alert',
                                children: t('importNoCategories'),
                              },
                              'empty'
                            )
                          : null,
                      ].filter(Boolean),
                    },
                    'categories'
                  )
                : null,
            ].filter(Boolean),
          }),
        ],
      },
      profile.sourceName
    )
  }

  return jsxs('div', {
    className: 'hpt-stack',
    children: [
      jsx(PageIntro, { title: t('importTitle'), hint: t('importHint') }),
      jsxs('div', {
        className: 'hpt-stack',
        children: [
          jsx('input', {
            accept: FILE_ACCEPT,
            'aria-hidden': 'true',
            onChange: (event) => void onFile(event),
            ref: fileRef,
            style: { display: 'none' },
            tabIndex: -1,
            type: 'file',
          }),
          jsxs('div', {
            className: 'hpt-inspect-grid',
            children: [
              jsxs('div', {
                className: 'hpt-panel',
                children: [
                  jsx('div', { className: 'hpt-panel__title', children: t('importChoose') }),
                  jsx('div', {
                    className: 'hpt-panel__hint',
                    children: t('importChooseHint'),
                  }),
                  jsx(Button, {
                    disabled: busy === 'inspect',
                    loading: busy === 'inspect',
                    onClick: () => fileRef.current?.click(),
                    size: 'sm',
                    variant: 'secondary',
                    children: busy === 'inspect' ? t('importInspecting') : t('importPickFile'),
                  }),
                ],
              }),
              jsxs('form', {
                className: 'hpt-panel',
                onSubmit: (event) => void onPath(event),
                children: [
                  jsx('div', { className: 'hpt-panel__title', children: t('importOrPath') }),
                  jsxs('div', {
                    className: 'hpt-path-form',
                    children: [
                      jsx(Input, {
                        'aria-label': t('importPathPlaceholder'),
                        onChange: (event) => setPathInput(event.target.value),
                        placeholder: t('importPathPlaceholder'),
                        value: pathInput,
                      }),
                      jsx(Button, {
                        disabled: busy === 'inspect',
                        size: 'sm',
                        type: 'submit',
                        variant: 'secondary',
                        children: t('importInspectPath'),
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          error ? jsx('p', { className: 'hpt-error', role: 'alert', children: error }) : null,
        ],
      }),
      inspected
        ? jsxs('div', {
            className: 'hpt-stack',
            children: [
              jsxs(Section, {
                title: inspected.fileName,
                hint: t('importArchiveSummary', {
                  format: inspected.format,
                  size: formatBytes(inspected.archiveSizeBytes, locale),
                  profiles: profiles.length,
                  files: inspected.totalFiles,
                }),
                aside: inspected.hasSecrets
                  ? jsx(Badge, { variant: 'warn', size: 'xs', children: t('importHasSecrets') })
                  : null,
                children: [
                  jsx(Section, {
                    title: t('importProfiles'),
                    hint: `${t('importProfilesHint')} ${t('importCategoriesHint')}`,
                    children: jsx(ProfileGroupList, {
                      items: profiles,
                      renderItem: renderProfileRow,
                      unassignedLabel: t('sectionUnassigned'),
                    }),
                  }),
                  inspected.hasSecrets
                    ? jsx(Notice, {
                        tone: 'warn',
                        children: t('importSecretsWarning'),
                      })
                    : null,
                  activeSecretsSelected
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
                            label: t('importSecretsConfirm'),
                            name: 'import-confirm-secrets',
                            onChange: setConfirmSecrets,
                            tone: 'danger',
                          }),
                        ],
                      })
                    : null,
                  jsxs('div', {
                    className: 'hpt-actions',
                    children: [
                      jsx(Button, {
                        disabled:
                          busy === 'apply' ||
                          !activeProfiles.length ||
                          hasProfileWithoutCategories ||
                          selectedFileCount === 0 ||
                          hasInvalidTarget ||
                          (activeSecretsSelected && !confirmSecrets),
                        loading: busy === 'apply',
                        onClick: () => void onApply(),
                        children: busy === 'apply' ? t('importApplying') : t('importApply'),
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        : null,
      result
        ? jsx(Section, {
            title: t('importResultHint'),
            hint: t('importDone'),
            children: jsxs('div', {
              className: 'hpt-stack hpt-stack--sm',
              children: [
                jsx('div', {
                  className: 'hpt-list',
                  children: (result.imported || []).map((item) =>
                    jsxs(
                      'div',
                      {
                        className: 'hpt-result',
                        children: [
                          jsx(Badge, { variant: 'success', size: 'xs', children: item.name }),
                          jsx('code', { className: 'hpt-code', children: item.path }),
                          jsx('span', {
                            className: 'hpt-profile__meta',
                            children: t('profileSize', {
                              files: item.files,
                              size: formatBytes(item.bytes, locale),
                            }),
                          }),
                        ],
                      },
                      item.name
                    )
                  ),
                }),
                (result.warnings || []).length
                  ? jsxs('div', {
                      className: 'hpt-stack hpt-stack--sm',
                      children: [
                        jsx('span', { className: 'hpt-field__label', children: t('importWarnings') }),
                        ...(result.warnings || []).map((warning, index) =>
                          jsx(
                            Notice,
                            { tone: 'warn', children: warningText(t, warning) },
                            `${warning}-${index}`
                          )
                        ),
                      ],
                    })
                  : null,
              ],
            }),
          })
        : null,
    ],
  })
}
