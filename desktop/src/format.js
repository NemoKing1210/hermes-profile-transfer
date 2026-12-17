export function formatNumber(value, locale = 'en', options = {}) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  try {
    return new Intl.NumberFormat(locale, options).format(number)
  } catch {
    return String(number)
  }
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

export function formatBytes(bytes, locale = 'en') {
  const number = Number(bytes)
  if (!Number.isFinite(number) || number < 0) return '—'
  let value = number
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const digits = unit === 0 || value >= 100 ? 0 : value >= 10 ? 1 : 2
  return `${formatNumber(value, locale, { maximumFractionDigits: digits })} ${UNITS[unit]}`
}

export function formatDateTime(iso, locale = 'en') {
  if (!iso || typeof iso !== 'string') return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  } catch {
    return iso
  }
}
