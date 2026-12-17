import { CATEGORIES, RESERVED_PROFILE_NAMES, PROFILE_NAME_RE, SECRET_CATEGORY } from '../const.js'

export function normalizeTargetInput(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
}

export function validateTargetName(value, { existing = [], otherTargets = [] } = {}) {
  const target = normalizeTargetInput(value)
  if (!target || !PROFILE_NAME_RE.test(target)) return { target, error: 'importTargetInvalid' }
  if (RESERVED_PROFILE_NAMES.includes(target)) return { target, error: 'importTargetReserved' }
  if (existing.includes(target)) return { target, error: 'importTargetExists' }
  if (otherTargets.includes(target)) return { target, error: 'importTargetDuplicate' }
  return { target, error: null }
}

export function archiveCategoryStats(profiles = []) {
  const totals = {}
  for (const profile of profiles) {
    for (const [category, stat] of Object.entries(profile.categories || {})) {
      if (!totals[category]) totals[category] = { files: 0, bytes: 0 }
      totals[category].files += stat?.files || 0
      totals[category].bytes += stat?.bytes || 0
    }
  }
  return totals
}

export function defaultImportCategories(profiles = []) {
  const totals = archiveCategoryStats(profiles)
  return Object.keys(totals).filter(
    (category) => category !== SECRET_CATEGORY && (totals[category]?.files || 0) > 0
  )
}

export function defaultProfileCategories(profile) {
  const stats = profile?.categories || {}
  return CATEGORIES.filter((category) => category !== SECRET_CATEGORY && (stats[category]?.files || 0) > 0)
}

function categorySet(value) {
  if (value instanceof Set) return value
  if (Array.isArray(value)) return new Set(value)
  return new Set()
}

function categoriesForProfile(profile, selectedCategories) {
  if (selectedCategories instanceof Set || Array.isArray(selectedCategories)) {
    const global = categorySet(selectedCategories)
    return CATEGORIES.filter((category) => global.has(category))
  }
  const perProfile = categorySet(selectedCategories?.[profile.sourceName])
  return CATEGORIES.filter((category) => perProfile.has(category))
}

export function buildSelections({ profiles, included, targets, selectedCategories }) {
  const selections = []
  for (const profile of profiles) {
    if (!included?.[profile.sourceName]) continue
    let target = normalizeTargetInput(
      targets?.[profile.sourceName] ?? profile.suggestedName ?? profile.sourceName
    )
    if (!target) target = profile.suggestedName || profile.sourceName
    selections.push({
      source: profile.sourceName,
      target,
      categories: categoriesForProfile(profile, selectedCategories),
    })
  }
  return selections
}
